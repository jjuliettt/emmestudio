import fs from "node:fs/promises";
import path from "node:path";
import { INSTAGRAM } from "@/lib/contacts";
import {
  GUIDE_CATEGORIES,
  QUOTE_CATEGORY,
  QUOTE_FIELDS,
  isValidEmail,
  type GuideCategory,
} from "@/lib/forms";
import { emailImageFiles, priceGuideEmail } from "@/lib/priceGuideEmail";
import { field, properName, resendConfig, sendEmail, type Attachment } from "@/lib/resend";

// Modulo guida prezzi, con Resend. Due email:
// 1. a chi la chiede: l'email con i prezzi e la grafica del sito (testi in
//    lib/priceGuideEmail.ts, grafica in lib/emailTemplate.ts; nessun PDF).
// 2. a Elisa (CONTACT_TO_EMAIL): i dati compilati nel modulo
// Companies & Events è una richiesta di preventivo: il modulo ha i campi
// dell'evento, prima partono quelli a Elisa (se falliscono, errore), poi a
// chi ha scritto un'email di conferma con la stessa grafica; il preventivo
// lo manda Elisa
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
  // sempre con la maiuscola, nell'email e nell'avviso (Elisa, dicembre 2026)
  const firstName = properName(field(body.firstName, 200));
  const email = field(body.email, 320);
  const category = GUIDE_CATEGORIES.find((c) => c.value === body.category);
  const followUp = body.followUp === true;
  if (!firstName || !isValidEmail(email) || !category || body.consent !== true) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const quote = category.value === QUOTE_CATEGORY;
  const details = QUOTE_FIELDS.map((f) => ({
    label: f.label,
    value: field(body[f.key], f.key === "message" ? 5000 : 300),
    required: f.required,
  }));
  if (quote && details.some((d) => d.required && !d.value)) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  if (quote) {
    const toOwner = await sendEmail(config, {
      to: config.owner,
      replyTo: email,
      subject: `EM Photo | Nuova richiesta di preventivo da ${details[0].value}`,
      text: [
        "Richiesta di preventivo (Companies & Events)",
        "",
        `Nome: ${firstName}`,
        `Email: ${email}`,
        ...details.map((d) => `${d.label}: ${d.value || "-"}`),
        "",
        `Consenso a ricevere il preventivo: sì`,
        `Consenso ad altre email: ${followUp ? "sì" : "no"}`,
      ].join("\n"),
    });
    if (!toOwner) return Response.json({ error: "send-failed" }, { status: 502 });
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
  // per il preventivo la richiesta è già arrivata a Elisa: la conferma non blocca
  if (quote) return Response.json({ ok: true });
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
