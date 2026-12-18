import { ENTERPRISE_NO, SITE_URL } from "@/lib/contacts";

// Email in HTML con lo stile del sito: testata con il nome, le icone di
// Instagram e del sito a destra e la linea; il titolo in corsivo
// (un'immagine in Tangerine, perché i programmi di posta non caricano i font
// del sito), il testo, i pacchetti con i prezzi nei riquadri come nella
// pagina prezzi ("most chosen" sulla linea della cornice), la firma e il
// fondo espresso come il footer.
//
// Le immagini sono in public/images/email/ e partono dentro l'email
// (cid:…, vedi la route): si vedono anche in Outlook, che spesso blocca le
// immagini da internet. Hanno il fondo pieno, non trasparente: se il
// programma di posta scurisce lo sfondo, si leggono lo stesso.
//
// Le tabelle e gli stili in linea sono voluti: è l'unico modo che funziona
// in tutti i programmi di posta (Gmail, Outlook, Apple Mail).
const ESPRESSO = "#3b2a22";
const CREAM = "#faf4f0";
const BEIGE = "#f7eee7";
const SERIF = "Spectral, Georgia, 'Times New Roman', serif";
// le maiuscole spaziate come nel sito (--tracking-caps)
const CAPS = "text-transform:uppercase;letter-spacing:0.15em;";

// le immagini di ogni email: il nome è anche il cid
export type EmailImage =
  | "title"
  | "signature"
  | "most-chosen"
  | "icon-website"
  | "icon-instagram";

// i dati arrivano dal modulo o dai nostri testi: mai nell'HTML così come sono
const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export type EmailCard = {
  name: string;
  // il prezzo, grande sotto il nome (facoltativo)
  price?: string;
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
  intro: string[];
  cardsLabel: string;
  cards: EmailCard[];
  cardsNote?: string;
  outro: string[];
  closing: string;
  // null = niente icona di Instagram (finché manca il link)
  instagram: string | null;
  // l'indirizzo di ogni immagine: cid:… nell'email, /images/email/… nell'anteprima
  image: (name: EmailImage) => string;
};

const paragraph = (text: string) =>
  `<p style="margin:0 0 24px;font-family:${SERIF};font-size:17px;line-height:1.65;color:${ESPRESSO};">${escapeHtml(text)}</p>`;

// lo spazio vuoto di una cella (altezza esatta anche in Outlook)
const spacer = (height: number, style = "", width = "") =>
  `<td${width ? ` width="${width}"` : ""} height="${height}" style="height:${height}px;font-size:0;line-height:0;${style}">&nbsp;</td>`;

// il contenuto di un riquadro: nome, prezzo, durata e foto, frase
function cardContent({ name, price, meta, text, featured }: EmailCard) {
  const ink = featured ? CREAM : ESPRESSO;
  const priceLine = price
    ? `<p style="margin:10px 0 0;font-family:${SERIF};font-size:28px;line-height:1.2;color:${ink};">${escapeHtml(price)}</p>`
    : "";
  return `<p style="margin:0;font-family:${SERIF};font-size:18px;line-height:1.3;${CAPS}color:${ink};">${escapeHtml(name)}</p>
        ${priceLine}
        <p style="margin:10px 0 0;font-family:${SERIF};font-size:11px;line-height:1.6;${CAPS}color:${ink};">${meta
          .map((m) => `<span style="white-space:nowrap;">${escapeHtml(m)}</span>`)
          .join(" &nbsp;·&nbsp; ")}</p>
        <p style="margin:12px 0 0;font-family:${SERIF};font-size:15px;line-height:1.55;color:${ink};">${escapeHtml(text)}</p>`;
}

// un riquadro come nella pagina prezzi: fondo beige, cornice sottile
// rientrata di 12 px. Il più scelto: fondo espresso, cornice crema e
// "most chosen" sulla linea in alto, che si interrompe intorno alla scritta
function card(item: EmailCard, image: EmailProps["image"]) {
  if (!item.featured) {
    return `<tr><td bgcolor="${BEIGE}" style="background:${BEIGE};padding:12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${ESPRESSO};">
      <tr><td align="center" style="padding:20px 16px 22px;">
        ${cardContent(item)}
      </td></tr>
    </table>
  </td></tr>`;
  }
  const line = `1px solid ${CREAM}`;
  return `<tr><td bgcolor="${ESPRESSO}" style="background:${ESPRESSO};padding:0 12px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        ${spacer(16, "", "50%")}
        <td rowspan="2" valign="middle" style="padding:0 10px;white-space:nowrap;"><img src="${image("most-chosen")}" width="80" height="32" alt="most chosen" style="display:block;width:80px;height:32px;border:0;"></td>
        ${spacer(16, "", "50%")}
      </tr>
      <tr>
        ${spacer(16, `border-top:${line};border-left:${line};`)}
        ${spacer(16, `border-top:${line};border-right:${line};`)}
      </tr>
      <tr><td colspan="3" align="center" style="padding:8px 16px 22px;border-left:${line};border-right:${line};border-bottom:${line};">
        ${cardContent(item)}
      </td></tr>
    </table>
  </td></tr>`;
}

// le icone a destra nella testata, 18 px
function icon(href: string, src: string, alt: string) {
  return `<td valign="middle"><a href="${href}" style="text-decoration:none;"><img src="${src}" width="18" height="18" alt="${alt}" style="display:block;width:18px;height:18px;border:0;"></a></td>`;
}

export function clientEmailHtml(props: EmailProps) {
  const { image } = props;
  const year = new Date().getFullYear();
  const icons = [
    props.instagram ? icon(props.instagram, image("icon-instagram"), "Instagram") : "",
    icon(SITE_URL, image("icon-website"), "Website"),
  ]
    .filter(Boolean)
    .join(`<td width="10" style="width:10px;font-size:0;">&nbsp;</td>`);
  const gap = `<tr><td style="height:24px;line-height:24px;font-size:0;">&nbsp;</td></tr>`;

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

      <!-- testata: il nome al centro, le icone a destra, sopra la linea -->
      <tr><td style="padding:0 0 20px;border-bottom:1px solid ${ESPRESSO};">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td width="46" style="width:46px;font-size:0;">&nbsp;</td>
          <td align="center" valign="middle">
            <a href="${SITE_URL}" style="text-decoration:none;font-family:${SERIF};font-size:12px;line-height:18px;letter-spacing:0.26em;text-transform:uppercase;color:${ESPRESSO};">Elisa Massetti Photo</a>
          </td>
          <td width="46" align="right" valign="middle" style="width:46px;">
            <table role="presentation" cellpadding="0" cellspacing="0" align="right"><tr>${icons}</tr></table>
          </td>
        </tr></table>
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

      <!-- i pacchetti con i prezzi: meno margine ai lati che il testo, così
           sul telefono le righe dei riquadri non vanno a capo -->
      <tr><td style="padding:24px 12px 0;">
        <p style="margin:0 0 24px;text-align:center;font-family:${SERIF};font-size:12px;line-height:1.5;letter-spacing:0.24em;text-transform:uppercase;color:${ESPRESSO};">${escapeHtml(props.cardsLabel)}</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:400px;margin:0 auto;">
          ${props.cards.map((c) => card(c, image)).join(`\n          ${gap}\n          `)}
        </table>
        ${
          props.cardsNote
            ? `<p style="margin:24px 0 0;text-align:center;font-family:${SERIF};font-size:15px;line-height:1.55;color:${ESPRESSO};">${escapeHtml(props.cardsNote)}</p>`
            : ""
        }
      </td></tr>

      <!-- il passo successivo, saluti e firma -->
      <tr><td style="padding:48px 28px 48px;">
        ${props.outro.map(paragraph).join("\n        ")}
        <p style="margin:0 0 8px;font-family:${SERIF};font-size:17px;line-height:1.65;color:${ESPRESSO};">${escapeHtml(props.closing)}</p>
        <img src="${image("signature")}" width="150" alt="Elisa Massetti" style="display:block;width:150px;max-width:100%;height:auto;border:0;">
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
