import { ENTERPRISE_NO, SITE_URL } from "@/lib/contacts";

// Email in HTML con lo stile del sito: testata con il nome, le icone di
// Instagram e del sito a destra e la linea; il titolo in corsivo
// (un'immagine in Tangerine, perché i programmi di posta non caricano i font
// del sito), il testo, poi le sezioni del listino (i pacchetti nei riquadri
// come nella pagina prezzi, con "most chosen" sulla linea della cornice, e
// i listini a righe per extra, viaggio…), la firma e il fondo espresso come
// il footer.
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
// la linea sottile tra le righe dei listini
const LINE = "#d5c6b8";
const SERIF = "Spectral, Georgia, 'Times New Roman', serif";
// le maiuscole spaziate come nel sito (--tracking-caps)
const CAPS = "text-transform:uppercase;letter-spacing:0.15em;";
// una sola larghezza per tutto il contenuto (testo, riquadri, listini,
// note), Elisa dicembre 2026; sul telefono è lo schermo meno 16 px per lato.
// Il fondo espresso è largo come il testo; solo la testata con la linea è
// più larga (600)
const COLUMN = 400;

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
  // il nome del pacchetto
  name: string;
  // il prezzo, grande sotto il nome (facoltativo)
  price?: string;
  // es. ["1 hour", "10 edited photos"]: in maiuscoletto, separati da ·
  meta: string[];
  text: string;
  featured?: boolean;
  // fondo espresso e cornice crema intera, senza "most chosen": il riquadro
  // del preventivo (quoteEmail.ts)
  dark?: boolean;
};

// una riga di listino: la voce a sinistra (con un dettaglio piccolo sotto)
// e il prezzo a destra
export type EmailRow = { item: string; detail?: string; price: string };

// una sezione del listino: titoletto in maiuscoletto, una frase, i riquadri
// e/o le righe, una nota sotto. Tutto facoltativo
export type EmailSection = {
  label?: string;
  lead?: string;
  cards?: EmailCard[];
  rows?: EmailRow[];
  note?: string;
  // lo spazio sopra la sezione (48 se manca)
  gapAbove?: number;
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
  sections: EmailSection[];
  // la nota finale del listino (prezzi finali, IVA)
  pricesNote?: string;
  outro: string[];
  closing: string;
  // il motivo nel fondo: "my price guide" se manca (per il preventivo "a quote")
  reason?: string;
  // null = niente icona di Instagram (finché manca il link)
  instagram: string | null;
  // l'indirizzo di ogni immagine: cid:… nell'email, /images/email/… nell'anteprima
  image: (name: EmailImage) => string;
};

// niente parola da sola sull'ultima riga, in nessun programma di posta: le
// ultime parole restano unite (finché fanno almeno 14 lettere, al massimo
// tre), es. "for Full Day." o "quoted separately." Nel testo giustificato
// bastano due ("fits you."): con tre, la riga prima resta con troppo spazio
function tidy(text: string, most = 3) {
  const words = text.split(" ");
  let tail = 1;
  while (tail < Math.min(most, words.length - 1) && words.slice(-tail).join(" ").length < 14) tail++;
  const head = words.slice(0, -tail).join(" ");
  const end = words.slice(-tail).map(escapeHtml).join("&nbsp;");
  return head ? `${escapeHtml(head)} ${end}` : end;
}

// righe di lunghezza simile dove il programma lo sa fare (Apple Mail, i
// browser); negli altri almeno niente parola da sola, con tidy()
const BALANCE = "text-wrap:balance;";

// il testo principale, allineato sui due lati (mai parole spezzate; sui
// telefoni sotto i 380 px un punto più piccolo, così gli spazi tra le parole
// restano stretti, vedi <style>)
const paragraph = (text: string) =>
  `<p class="main-text" style="margin:0 0 24px;text-align:justify;font-family:${SERIF};font-size:17px;line-height:1.65;color:${ESPRESSO};">${tidy(text, 2)}</p>`;

// la colonna del contenuto, larga COLUMN al centro (in Outlook, che ignora
// max-width, una tabella larga esattamente COLUMN)
const column = (content: string, padding: string) =>
  `<tr><td style="padding:${padding};">
        <!--[if mso]><table role="presentation" width="${COLUMN}" align="center" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
        <table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:${COLUMN}px;margin:0 auto;"><tr><td>
        ${content}
        </td></tr></table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td></tr>`;

// lo spazio vuoto di una cella (altezza esatta anche in Outlook)
const spacer = (height: number, style = "", width = "") =>
  `<td${width ? ` width="${width}"` : ""} height="${height}" style="height:${height}px;font-size:0;line-height:0;${style}">&nbsp;</td>`;

// il contenuto di un riquadro: nome, prezzo, durata e foto, frase ("\n"
// nella frase = a capo lì). Poca aria tra le righe, così il riquadro resta
// un rettangolo basso
function cardContent({ name, price, meta, text, featured, dark }: EmailCard) {
  const ink = featured || dark ? CREAM : ESPRESSO;
  const priceLine = price
    ? `<p style="margin:0;font-family:${SERIF};font-size:21px;line-height:1.2;color:${ink};">${escapeHtml(price)}</p>`
    : "";
  return `<p style="margin:0 0 4px;font-family:${SERIF};font-size:15px;line-height:1.3;${CAPS}color:${ink};">${escapeHtml(name)}</p>
        ${priceLine}
        <p style="margin:6px 0 0;font-family:${SERIF};font-size:10px;line-height:1.6;${CAPS}color:${ink};">${meta
          .map((m) => `<span style="white-space:nowrap;">${escapeHtml(m)}</span>`)
          .join(" &nbsp;·&nbsp; ")}</p>
        <p style="margin:8px 0 0;font-family:${SERIF};font-size:13px;line-height:1.5;color:${ink};${BALANCE}">${text
          .split("\n")
          .map((line) => tidy(line))
          .join("<br>")}</p>`;
}

// un listino a righe, largo come la colonna, con una linea sottile tra le
// righe; il prezzo non va mai a capo
function rows(list: EmailRow[]) {
  const cell = `border-bottom:1px solid ${LINE};padding:12px 0;`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${LINE};">
    ${list
      .map(
        ({ item, detail, price }) => `<tr>
      <td valign="top" style="${cell}font-family:${SERIF};font-size:15px;line-height:1.45;color:${ESPRESSO};${BALANCE}">${tidy(item)}${
        detail
          ? `<br><span style="font-size:11px;line-height:1.8;${CAPS}">${escapeHtml(detail)}</span>`
          : ""
      }</td>
      <td valign="top" align="right" style="${cell}padding-left:16px;white-space:nowrap;font-family:${SERIF};font-size:15px;line-height:1.45;color:${ESPRESSO};">${escapeHtml(price)}</td>
    </tr>`
      )
      .join("\n    ")}
  </table>`;
}

// una frase piccola e centrata, larga come la colonna (sopra o sotto).
// "\n" nel testo = a capo lì (es. dopo "The number of photos is a minimum:")
const small = (text: string, margin: string) =>
  `<p style="margin:${margin};text-align:center;font-family:${SERIF};font-size:15px;line-height:1.55;color:${ESPRESSO};${BALANCE}">${text
    .split("\n")
    .map((line) => tidy(line))
    .join("<br>")}</p>`;

// una sezione del listino, con 48 px sopra; tra titoletto e contenuto 24,
// ma 12 se sotto c'è una frase, così la frase resta attaccata al suo titolo
function section(
  { label, lead, cards, rows: list, note, gapAbove = 48 }: EmailSection,
  image: EmailProps["image"]
) {
  const gap = `<tr><td style="height:24px;line-height:24px;font-size:0;">&nbsp;</td></tr>`;
  const parts = [
    label
      ? `<p style="margin:0 0 ${lead ? 12 : 24}px;text-align:center;font-family:${SERIF};font-size:12px;line-height:1.5;letter-spacing:0.24em;text-transform:uppercase;color:${ESPRESSO};">${escapeHtml(label)}</p>`
      : "",
    lead ? small(lead, "0 0 24px") : "",
    cards?.length
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${cards.map((c) => card(c, image)).join(`\n          ${gap}\n          `)}
        </table>`
      : "",
    list?.length ? rows(list) : "",
    note ? small(note, "24px 0 0") : "",
  ];
  return column(parts.filter(Boolean).join("\n        "), `${gapAbove}px 0 0`);
}

// un riquadro come nella pagina prezzi: fondo beige, cornice sottile
// rientrata di 12 px. Il più scelto: fondo espresso, cornice crema e
// "most chosen" sulla linea in alto, che si interrompe intorno alla scritta
function card(item: EmailCard, image: EmailProps["image"]) {
  if (item.dark && !item.featured) {
    return `<tr><td bgcolor="${ESPRESSO}" style="background:${ESPRESSO};padding:12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${CREAM};">
      <tr><td align="center" style="padding:16px;">
        ${cardContent(item)}
      </td></tr>
    </table>
  </td></tr>`;
  }
  if (!item.featured) {
    return `<tr><td bgcolor="${BEIGE}" style="background:${BEIGE};padding:12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${ESPRESSO};">
      <tr><td align="center" style="padding:12px 16px;">
        ${cardContent(item)}
      </td></tr>
    </table>
  </td></tr>`;
  }
  const line = `1px solid ${CREAM}`;
  return `<tr><td bgcolor="${ESPRESSO}" style="background:${ESPRESSO};padding:0 12px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        ${spacer(14, "", "50%")}
        <td rowspan="2" valign="middle" style="padding:0 10px;white-space:nowrap;"><img src="${image("most-chosen")}" width="70" height="28" alt="most chosen" style="display:block;width:70px;height:28px;border:0;"></td>
        ${spacer(14, "", "50%")}
      </tr>
      <tr>
        ${spacer(14, `border-top:${line};border-left:${line};`)}
        ${spacer(14, `border-top:${line};border-right:${line};`)}
      </tr>
      <tr><td colspan="3" align="center" style="padding:0 16px 12px;border-left:${line};border-right:${line};border-bottom:${line};">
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
  /* i numeri e gli indirizzi che Apple Mail trasforma da sé in link
     prendono il colore del testo intorno (crema nel fondo espresso) */
  @media (max-width: 379px) { .main-text { font-size: 16px !important; } }
  a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; font-size: inherit !important; font-family: inherit !important; font-weight: inherit !important; line-height: inherit !important; }
</style>
</head>
<body style="margin:0;padding:0;background:${CREAM};word-break:normal;-webkit-hyphens:none;hyphens:none;">
<!-- il testo d'anteprima nella lista delle email, nascosto nell'email -->
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(props.preheader)}${"&nbsp;&zwnj;".repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${CREAM}" style="background:${CREAM};">
  <tr><td align="center" style="padding:32px 16px 0;">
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

      <!-- il titolo in corsivo e la riga sotto, come nella pagina prezzi. I
           titoli sono tutti nella stessa cornice (alta 64, linea di base a
           48, le lettere più alte a 6 px dal bordo), così lo spazio è uguale
           in ogni categoria: dalla linea alle lettere 34 px, quasi come
           dalla riga sotto al saluto -->
      <tr><td align="center" style="padding:28px 0 0;">
        <img src="${image("title")}" width="${props.titleWidth}" alt="${escapeHtml(props.titleAlt)}" style="display:block;width:${props.titleWidth}px;max-width:100%;height:auto;border:0;">
      </td></tr>
      <tr><td align="center" style="padding:6px 0 0;font-family:${SERIF};font-size:12px;line-height:1.5;letter-spacing:0.24em;text-transform:uppercase;color:${ESPRESSO};">
        ${escapeHtml(props.kicker)}
      </td></tr>

      <!-- saluto e testo, nella stessa colonna del listino -->
      ${column(
        `<p style="margin:0 0 12px;font-family:${SERIF};font-style:italic;font-size:26px;line-height:1.15;color:${ESPRESSO};">Hi ${escapeHtml(props.firstName)},</p>
        ${props.intro.map(paragraph).join("\n        ")}`,
        "32px 0 0"
      )}

      <!-- il listino -->
      ${props.sections
        .map((sec, i) => section(i === 0 ? { ...sec, gapAbove: 12 } : sec, image))
        .join("\n      ")}
      ${
        props.pricesNote
          ? column(small(props.pricesNote, "0"), "48px 0 0")
          : ""
      }

      <!-- il passo successivo, saluti e firma -->
      ${column(
        `${props.outro.map(paragraph).join("\n        ")}
        <p style="margin:0 0 8px;font-family:${SERIF};font-size:17px;line-height:1.65;color:${ESPRESSO};">${escapeHtml(props.closing)}</p>
        <img src="${image("signature")}" width="172" alt="Elisa Massetti" style="display:block;width:172px;max-width:100%;height:auto;border:0;">`,
        "48px 0 48px"
      )}

      <!-- fondo espresso, come il footer del sito; largo come il testo
           (COLUMN), non come la testata (Elisa, dicembre 2026) -->
      <tr><td>
        <!--[if mso]><table role="presentation" width="${COLUMN}" align="center" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
        <table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:${COLUMN}px;margin:0 auto;"><tr>
      <td align="center" bgcolor="${ESPRESSO}" style="background:${ESPRESSO};padding:18px 24px;font-family:${SERIF};font-size:11px;line-height:1.7;color:${CREAM};${BALANCE}">
        <!-- il sito è un link crema: scritto come testo, i programmi di posta
             lo trasformavano in un link espresso, invisibile sul fondo. Unito
             a "on", così non resta mai da solo sull'ultima riga -->
        You're receiving this email because you asked for ${escapeHtml(props.reason ?? "my price guide")} on&nbsp;<a href="${SITE_URL}" style="color:${CREAM};text-decoration:underline;">elisamassetti.com</a>.<br>
        <span style="white-space:nowrap;">© ${year} Elisa Massetti &nbsp;·&nbsp; <a href="${SITE_URL}/privacy-policy" style="color:${CREAM};">Privacy &amp; Legal</a></span><br>
        <span style="white-space:nowrap;">Enterprise number ${ENTERPRISE_NO}</span>
      </td></tr></table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td></tr>

    </table>
  </td></tr>
  <tr><td style="height:32px;line-height:32px;font-size:0;">&nbsp;</td></tr>
</table>
</body>
</html>`;
}
