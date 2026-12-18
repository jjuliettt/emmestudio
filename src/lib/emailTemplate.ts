import { EMAIL, ENTERPRISE_NO, INSTAGRAM, SITE_URL } from "@/lib/contacts";

// Email in HTML con lo stile del sito: testata con il nome e la linea,
// una foto grande, il titolo in corsivo (un'immagine in Tangerine, perché i
// programmi di posta non caricano i font del sito), il testo, i pacchetti
// nei riquadri come nella pagina prezzi, un pulsante, la firma, la fascia
// beige con i contatti e il fondo espresso come il footer.
//
// Le immagini sono in public/images/email/ e partono dentro l'email
// (cid:…, vedi la route): si vedono anche in Outlook, che spesso blocca le
// immagini da internet. Hanno il fondo crema pieno, non trasparente: se il
// programma di posta scurisce lo sfondo, si leggono lo stesso.
//
// Le tabelle e gli stili in linea sono voluti: è l'unico modo che funziona
// in tutti i programmi di posta (Gmail, Outlook, Apple Mail).
const ESPRESSO = "#3b2a22";
const CREAM = "#faf4f0";
const BEIGE = "#f7eee7";
// il bordo sottile dentro i riquadri e sopra la fascia beige
const LINE = "#d5c6b8";
const SERIF = "Spectral, Georgia, 'Times New Roman', serif";

// le tre immagini di ogni email: il nome è anche il cid
export type EmailImage = "photo" | "title" | "signature";

// i dati arrivano dal modulo o dai nostri testi: mai nell'HTML così come sono
const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export type EmailCard = {
  name: string;
  // es. ["1 hour", "10 edited photos"]: in maiuscoletto, separati da ·
  meta: string[];
  text: string;
  featured?: boolean;
};

export type EmailProps = {
  firstName: string;
  // il testo nascosto che i programmi di posta mostrano accanto all'oggetto
  preheader: string;
  // larghezza del titolo in px (metà dell'immagine, che è al doppio)
  titleWidth: number;
  titleAlt: string;
  // la riga in maiuscoletto sotto il titolo
  kicker: string;
  photoAlt: string;
  // dove porta la foto e il pulsante
  link: { label: string; href: string };
  intro: string[];
  cardsLabel: string;
  cards: EmailCard[];
  cardsNote?: string;
  outro: string[];
  closing: string;
  // l'indirizzo di ogni immagine: cid:… nell'email, /images/email/… nell'anteprima
  image: (name: EmailImage) => string;
};

const paragraph = (text: string) =>
  `<p style="margin:0 0 24px;font-family:${SERIF};font-size:17px;line-height:1.65;color:${ESPRESSO};">${escapeHtml(text)}</p>`;

// un riquadro come nella pagina prezzi: fondo beige (espresso per il più
// scelto) e una cornice sottile all'interno
function card({ name, meta, text, featured }: EmailCard) {
  const bg = featured ? ESPRESSO : BEIGE;
  const ink = featured ? CREAM : ESPRESSO;
  const frame = featured ? "#8a776c" : LINE;
  const tag = featured
    ? `<p style="margin:0 0 6px;font-family:${SERIF};font-style:italic;font-size:15px;line-height:1.2;color:${ink};">most chosen</p>`
    : "";
  return `<tr><td bgcolor="${bg}" style="background:${bg};padding:6px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${frame};">
      <tr><td align="center" style="padding:18px 16px 20px;">
        ${tag}
        <p style="margin:0 0 8px;font-family:${SERIF};font-size:17px;line-height:1.3;letter-spacing:0.2em;text-transform:uppercase;color:${ink};">${escapeHtml(name)}</p>
        <p style="margin:0 0 10px;font-family:${SERIF};font-size:11px;line-height:1.5;letter-spacing:0.16em;text-transform:uppercase;color:${ink};">${meta.map((m) => `<span style="white-space:nowrap;">${escapeHtml(m)}</span>`).join(" &nbsp;·&nbsp; ")}</p>
        <p style="margin:0;font-family:${SERIF};font-size:15px;line-height:1.55;color:${ink};">${escapeHtml(text)}</p>
      </td></tr>
    </table>
  </td></tr>
  <tr><td style="height:12px;line-height:12px;font-size:0;">&nbsp;</td></tr>`;
}

export function clientEmailHtml(props: EmailProps) {
  const { image, link } = props;
  const year = new Date().getFullYear();
  const instagram = INSTAGRAM
    ? ` &nbsp;·&nbsp; <a href="${INSTAGRAM}" style="color:${ESPRESSO};">Instagram</a>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${escapeHtml(props.titleAlt)} · ${escapeHtml(props.kicker)}</title>
<style>
  :root { color-scheme: light only; supported-color-schemes: light only; }
  body { margin: 0; padding: 0; -webkit-text-size-adjust: 100%; }
  a { color: ${ESPRESSO}; }
</style>
</head>
<body style="margin:0;padding:0;background:${CREAM};word-break:normal;-webkit-hyphens:none;hyphens:none;">
<!-- il testo d'anteprima nella lista delle email, nascosto nell'email -->
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(props.preheader)}${"&nbsp;&zwnj;".repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${CREAM}" style="background:${CREAM};">
  <tr><td align="center" style="padding:32px 12px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">

      <!-- testata: il nome e la linea, come l'header del sito -->
      <tr><td align="center" style="padding:0 0 24px;border-bottom:1px solid ${ESPRESSO};">
        <a href="${SITE_URL}" style="text-decoration:none;font-family:${SERIF};font-size:13px;letter-spacing:0.3em;text-transform:uppercase;color:${ESPRESSO};">Elisa Massetti Photo</a>
      </td></tr>

      <!-- la foto, dalla categoria scelta nel modulo -->
      <tr><td style="padding:24px 0 0;">
        <a href="${link.href}"><img src="${image("photo")}" width="600" alt="${escapeHtml(props.photoAlt)}" style="display:block;width:100%;max-width:600px;height:auto;border:0;"></a>
      </td></tr>

      <!-- il titolo in corsivo e la riga sotto, come nella pagina prezzi -->
      <tr><td align="center" style="padding:48px 24px 0;">
        <img src="${image("title")}" width="${props.titleWidth}" alt="${escapeHtml(props.titleAlt)}" style="display:block;width:${props.titleWidth}px;max-width:100%;height:auto;border:0;">
      </td></tr>
      <tr><td align="center" style="padding:12px 24px 0;font-family:${SERIF};font-size:12px;line-height:1.5;letter-spacing:0.24em;text-transform:uppercase;color:${ESPRESSO};">
        ${escapeHtml(props.kicker)}
      </td></tr>

      <!-- saluto e testo -->
      <tr><td style="padding:48px 28px 0;">
        <p style="margin:0 0 24px;font-family:${SERIF};font-style:italic;font-size:32px;line-height:1.15;color:${ESPRESSO};">Hi ${escapeHtml(props.firstName)},</p>
        ${props.intro.map(paragraph).join("\n        ")}
      </td></tr>

      <!-- i pacchetti in breve -->
      <tr><td style="padding:24px 28px 0;">
        <p style="margin:0 0 24px;text-align:center;font-family:${SERIF};font-size:12px;line-height:1.5;letter-spacing:0.24em;text-transform:uppercase;color:${ESPRESSO};">${escapeHtml(props.cardsLabel)}</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${props.cards.map(card).join("\n")}
        </table>
        ${
          props.cardsNote
            ? `<p style="margin:12px 0 0;text-align:center;font-family:${SERIF};font-size:15px;line-height:1.55;color:${ESPRESSO};">${escapeHtml(props.cardsNote)}</p>`
            : ""
        }
      </td></tr>

      <!-- il passo successivo e il pulsante -->
      <tr><td style="padding:48px 28px 0;">
        ${props.outro.map(paragraph).join("\n        ")}
      </td></tr>
      <tr><td align="center" style="padding:0 28px;">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td bgcolor="${ESPRESSO}" style="background:${ESPRESSO};">
            <a href="${link.href}" style="display:inline-block;padding:16px 32px;font-family:${SERIF};font-size:12px;line-height:1.2;letter-spacing:0.24em;text-transform:uppercase;text-decoration:none;color:${CREAM};">${escapeHtml(link.label)}</a>
          </td>
        </tr></table>
      </td></tr>

      <!-- saluti e firma -->
      <tr><td style="padding:48px 28px 48px;">
        <p style="margin:0 0 4px;font-family:${SERIF};font-size:17px;line-height:1.65;color:${ESPRESSO};">${escapeHtml(props.closing)}</p>
        <img src="${image("signature")}" width="228" alt="Elisa Massetti" style="display:block;width:228px;max-width:100%;height:auto;border:0;">
      </td></tr>

      <!-- fascia beige con i contatti, come le fasce del sito -->
      <tr><td align="center" bgcolor="${BEIGE}" style="background:${BEIGE};padding:24px 24px;border-top:1px solid ${LINE};">
        <p style="margin:0 0 8px;font-family:${SERIF};font-size:12px;letter-spacing:0.24em;text-transform:uppercase;color:${ESPRESSO};">Elisa Massetti</p>
        <p style="margin:0 0 8px;font-family:${SERIF};font-style:italic;font-size:15px;line-height:1.5;color:${ESPRESSO};">Photographer based in Belgium</p>
        <p style="margin:0;font-family:${SERIF};font-size:15px;line-height:1.8;color:${ESPRESSO};">
          <a href="${SITE_URL}" style="color:${ESPRESSO};">www.elisamassetti.com</a><br>
          <a href="mailto:${EMAIL}" style="color:${ESPRESSO};">${EMAIL}</a>${instagram}
        </p>
      </td></tr>

      <!-- fondo espresso, come il footer del sito -->
      <tr><td align="center" bgcolor="${ESPRESSO}" style="background:${ESPRESSO};padding:18px 24px;font-family:${SERIF};font-size:11px;line-height:1.7;color:${CREAM};">
        You're receiving this email because you asked for my price guide on elisamassetti.com.<br>
        <span style="white-space:nowrap;">© ${year} Elisa Massetti</span> &nbsp;·&nbsp; <span style="white-space:nowrap;">Enterprise number ${ENTERPRISE_NO}</span> &nbsp;·&nbsp; <a href="${SITE_URL}/privacy-policy" style="color:${CREAM};white-space:nowrap;">Privacy &amp; Legal</a>
      </td></tr>

    </table>
  </td></tr>
  <tr><td style="height:32px;line-height:32px;font-size:0;">&nbsp;</td></tr>
</table>
</body>
</html>`;
}
