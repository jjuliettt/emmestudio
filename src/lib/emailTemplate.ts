import { BRAND, EMAIL, SITE_URL } from "@/lib/contacts";

// Email in HTML con i colori del sito. La firma è un'immagine allegata
// dentro l'email (cid:signature, vedi la route): non dipende dal sito
// online. È in crema, quasi bianca: si legge sul tema scuro del programma
// di posta, ma sul tema chiaro (sfondo crema) quasi sparisce.
const ESPRESSO = "#3b2a22";
const CREAM = "#faf4f0";
const BEIGE = "#f7eee7";
const LINE = "#d5c6b8";
const SERIF = "Georgia, 'Times New Roman', serif";
export const SIGNATURE_CID = "signature";

// il nome arriva dal modulo: mai nell'HTML così com'è
const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

type Props = {
  firstName: string;
  // frase sotto il saluto (testo semplice)
  paragraphs: string[];
};

// Le tabelle e gli stili in linea sono voluti: è l'unico modo che funziona
// in tutti i programmi di posta (Gmail, Outlook, Apple Mail).
export function clientEmailHtml({ firstName, paragraphs }: Props) {
  const body = paragraphs
    .map(
      (text) =>
        `<p style="margin:0 0 18px;font-family:${SERIF};font-size:17px;line-height:1.65;color:${ESPRESSO};">${escapeHtml(text)}</p>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:${CREAM};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">

      <!-- testata: il nome, come nell'header del sito -->
      <tr><td align="center" style="padding:8px 0 28px;border-bottom:1px solid ${ESPRESSO};">
        <a href="${SITE_URL}" style="text-decoration:none;font-family:${SERIF};font-size:13px;letter-spacing:0.22em;text-transform:uppercase;color:${ESPRESSO};">${BRAND}</a>
      </td></tr>

      <!-- saluto e testo -->
      <tr><td style="padding:40px 8px 12px;">
        <p style="margin:0 0 22px;font-family:${SERIF};font-style:italic;font-size:34px;line-height:1.15;color:${ESPRESSO};">Hi ${escapeHtml(firstName)},</p>
        ${body}
      </td></tr>

      <!-- firma, sullo sfondo della pagina -->
      <tr><td style="padding:4px 8px 28px;">
        <img src="cid:${SIGNATURE_CID}" width="300" alt="Elisa Massetti" style="display:block;width:300px;max-width:100%;height:auto;border:0;">
      </td></tr>

      <!-- fascia con i contatti, in beige come le fasce del sito -->
      <tr><td align="center" bgcolor="${BEIGE}" style="background:${BEIGE};padding:26px 24px;border-top:1px solid ${LINE};">
        <p style="margin:0 0 10px;font-family:${SERIF};font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:${ESPRESSO};">Elisa Massetti · Photographer</p>
        <p style="margin:0;font-family:${SERIF};font-size:15px;line-height:1.8;color:${ESPRESSO};">
          <a href="mailto:${EMAIL}" style="color:${ESPRESSO};">${EMAIL}</a><br>
          <a href="${SITE_URL}" style="color:${ESPRESSO};">www.elisamassetti.com</a>
        </p>
      </td></tr>

      <!-- sotto la fascia: una riga in più, la linea espresso del footer -->
      <tr><td style="height:6px;background:${ESPRESSO};line-height:6px;font-size:0;">&nbsp;</td></tr>

    </table>
  </td></tr>
</table>
</body>
</html>`;
}
