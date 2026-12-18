import fs from "node:fs/promises";
import path from "node:path";
import { INSTAGRAM } from "@/lib/contacts";
import { GUIDE_CATEGORIES, isValidEmail, type GuideCategory } from "@/lib/forms";
import { emailImageFiles, priceGuideEmail } from "@/lib/priceGuideEmail";
import { field, resendConfig, sendEmail, type Attachment } from "@/lib/resend";

// Modulo guida prezzi, con Resend. Due email:
// 1. a chi la chiede: l'email con i prezzi e la grafica del sito (testi in
//    lib/priceGuideEmail.ts, grafica in lib/emailTemplate.ts; nessun PDF).
//    Companies & Events: in sospeso, Elisa cambierà il modulo e risponderà
//    lei con un preventivo; per ora ricevono un'email breve
// 2. a Elisa (CONTACT_TO_EMAIL): i dati compilati nel modulo
// Variabili: vedi lib/resend.ts

// le immagini della categoria, dentro l'email (cid:title, cid:signature,
// le icone…). Sono incluse nella funzione online da next.config.mjs
async function imageAttachments(category: GuideCategory) {
  const files = Object.entries(emailImageFiles(category, Boolean(INSTAGRAM)));
  const attachments: Attachment[] = [];
  for (const [cid, file] of files) {
    if (!file) continue;
    try {
      const content = await fs.readFile(
        path.join(process.cwd(), "public/images/email", file)
      );
      attachments.push({ filename: file, content: content.toString("base64"), contentId: cid });
    } catch {
      // senza un'immagine l'email parte lo stesso (resta il testo alternativo)
      console.error("Price guide: immagine dell'email mancante", file);
    }
  }
  return attachments;
}

export async function POST(request: Request) {
  const config = resendConfig();
  if (!config) {
    console.error("Price guide: RESEND_API_KEY o CONTACT_TO_EMAIL mancanti");
    return Response.json({ error: "not-configured" }, { status: 500 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  // stessi controlli del modulo: dal browser si possono aggirare
  const firstName = field(body.firstName, 200);
  const email = field(body.email, 320);
  const category = GUIDE_CATEGORIES.find((c) => c.value === body.category);
  const followUp = body.followUp === true;
  if (!firstName || !isValidEmail(email) || !category || body.consent !== true) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const message = priceGuideEmail({
    firstName,
    category: category.value,
    instagram: INSTAGRAM,
    image: (name) => `cid:${name}`,
  });
  const toRequester = await sendEmail(config, {
    to: email,
    replyTo: config.owner,
    subject: message.subject,
    text: message.text,
    html: message.html,
    attachments: await imageAttachments(category.value),
  });
  if (!toRequester) return Response.json({ error: "send-failed" }, { status: 502 });

  // l'avviso a Elisa non blocca: chi ha chiesto la guida l'ha già ricevuta
  await sendEmail(config, {
    to: config.owner,
    replyTo: email,
    subject: `EM Photo | Nuova richiesta di Pricing da ${email}`,
    text: [
      `Nome: ${firstName}`,
      `Email: ${email}`,
      `Interessata/o a: ${category.label}`,
      `Consenso a ricevere la guida: sì`,
      `Consenso ad altre email: ${followUp ? "sì" : "no"}`,
    ].join("\n"),
  });

  return Response.json({ ok: true });
}
