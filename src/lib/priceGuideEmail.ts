import { SITE_URL } from "@/lib/contacts";
import { properName } from "@/lib/resend";
import {
  clientEmailHtml,
  type EmailCard,
  type EmailImage,
  type EmailSection,
} from "@/lib/emailTemplate";
import { GUIDE_CATEGORIES, type GuideCategory } from "@/lib/forms";
import {
  PRIVATE,
  PRIVATE_ADDONS,
  SEASONAL_FORMULA,
  SMALL_BUSINESSES,
  SMALL_BUSINESSES_ADDONS,
  TEAM_PORTRAITS,
  TRAVEL,
  type Package,
} from "@/lib/prices";

// L'email che riceve chi chiede la guida prezzi: il listino è nell'email
// stessa (nessun PDF, scelta di Elisa a dicembre 2026), con pacchetti,
// extra e viaggio. "What I need from you" e le condizioni no: arrivano in
// un'email successiva, quando la prenotazione è confermata.
// I testi sono qui, i prezzi in prices.ts, la grafica in emailTemplate.ts,
// le immagini in public/images/email/. Anteprima in locale:
// http://localhost:3000/api/price-guide/preview?category=private&name=Giulia

export const SUBJECT = "Your price guide | Elisa Massetti Photo";
const KICKER = "Your price guide";
// Companies & Events: conferma della richiesta di preventivo
const QUOTE_SUBJECT = "Your quote request | Elisa Massetti Photo";
const QUOTE_KICKER = "Your quote request";
export const CLOSING = "Speak soon,";
// alla fine del listino, per tutte le categorie con i prezzi
export const PRICES_NOTE =
  "All prices are final. VAT not applicable: special exemption scheme for small enterprises.";

type CategoryText = {
  // larghezza del titolo (title-<categoria>.png è al doppio)
  titleWidth: number;
  preheader: string;
  // la frase dopo il saluto
  intro: string;
  sections: EmailSection[];
  pricesNote?: string;
  // il passo successivo, dopo il listino: diverso per ogni categoria
  next: string;
};

// dove la frase di un riquadro va a capo nell'email, scelto da Elisa
// (dicembre 2026; solo nell'email, la pagina prezzi resta com'è). Se la frase
// in prices.ts cambia, l'a capo non vale più e la frase va a capo da sola
const CARD_BREAKS: Record<string, string> = {
  Basis: "A short, relaxed session.\nPerfect for a portrait or a small family moment.",
  Refresh: "Drinks, a few signature dishes and\ninterior details for your menu and socials.",
  "In Focus": "The complete story: interior, food and drinks,\nyour team at work, exterior and details.",
  "Full Day": "Everything, plus daylight and\nevening atmosphere, terrace and full menu.",
};

// i pacchetti della pagina prezzi, nella forma dei riquadri dell'email
const cards = (packages: Package[]): EmailCard[] =>
  packages.map(({ name, price, duration, photos, text, featured }) => {
    const broken = CARD_BREAKS[name];
    return {
      name,
      price,
      meta: [duration, photos],
      text: broken?.replace("\n", " ") === text ? broken : text,
      featured,
    };
  });

const TEXT: Record<GuideCategory, CategoryText> = {
  private: {
    titleWidth: 265,
    preheader: "My prices for private sessions: the three packages, add-ons and travel.",
    intro:
      "Thank you for getting in touch! Here are my prices for private sessions, so you can choose the one that fits you.",
    sections: [
      {
        label: "Packages",
        cards: cards(PRIVATE),
        note: "The number of photos is a minimum:\nyou often receive a few more.",
      },
      { label: "Add-ons", rows: PRIVATE_ADDONS },
      { label: "Travel", rows: TRAVEL, note: "Distance counted one way.", gapAbove: 32 },
    ],
    pricesNote: PRICES_NOTE,
    next: "Take your time to look through it all. When you feel ready, simply reply to this email and tell me a little about what you have in mind: the occasion, who will be in the photos and a few dates that suit you.",
  },
  "small-businesses": {
    titleWidth: 267,
    preheader: "My packages and prices for small businesses, with team portraits, the Seasonal Formula, add-ons and travel.",
    intro:
      "Thank you for getting in touch! Here are my packages and prices for small businesses, so you can choose the one that fits you.",
    sections: [
      // un listino a righe come gli extra, non più un riquadro (dicembre
      // 2026, Elisa: troppo testo)
      {
        label: "Free on-site consultation",
        rows: [
          {
            item: "A visit to your business, a written shot list and a fixed quote",
            detail: "30 minutes · no obligation",
            price: "free",
          },
        ],
        note: "By appointment, within 30 km of Antwerp, at the time of day we would shoot.",
      },
      {
        label: "Packages",
        cards: cards(SMALL_BUSINESSES),
        note: "The number of photos is a minimum.\nDelivery within 7 working days for Refresh and In Focus, 10 working days for Full Day.",
      },
      {
        label: "Team portraits",
        lead: "Natural portraits on location, against a spot in your own business. Each person receives two fully retouched portraits, in colour and black & white, cropped for LinkedIn and print.",
        rows: TEAM_PORTRAITS,
        note: "Retouching included: temporary blemishes, blotchiness, shine, stray hairs and colour correction. Structural editing (permanent features, teeth, body shape) is quoted separately.",
      },
      // anche questa a righe, con il minimo di testo (date e spostamenti
      // vanno con le condizioni, nell'email della prenotazione)
      {
        label: "Seasonal Formula",
        rows: [
          {
            item: "Four Refresh sessions",
            detail: "one every season",
            price: `${SEASONAL_FORMULA.perYear} a year`,
          },
          { item: "Paid each season", price: SEASONAL_FORMULA.perQuarter },
        ],
        note: "Less than booking the four sessions one by one.",
      },
      { label: "Add-ons", rows: SMALL_BUSINESSES_ADDONS },
      { label: "Travel", rows: TRAVEL, note: "Distance counted one way.", gapAbove: 32 },
    ],
    pricesNote: PRICES_NOTE,
    next: "Take your time to look through it all. If you'd like to start with the free consultation, simply reply to this email with a few dates that suit you.",
  },
  // niente listino: è la conferma della richiesta di preventivo (i dati
  // dell'evento sono nel modulo), poi il preventivo lo manda Elisa
  "companies-events": {
    titleWidth: 318,
    preheader: "How pricing works for companies and events, and how to get your quote.",
    intro:
      "Thank you for getting in touch! Every company and event is different, so instead of fixed packages I build a quote around yours.",
    sections: [
      {
        label: "What I photograph",
        cards: [
          {
            name: "Made to measure",
            meta: ["A quote built for you"],
            text: "Conferences, team days, product launches, team portraits and LinkedIn photos.",
          },
        ],
      },
    ],
    next: "Thank you for telling me about your project. I'll go through your details and come back to you soon with a quote that fits. If there's anything you'd like to add in the meantime, simply reply to this email.",
  },
};

// i file delle immagini di una categoria, per nome (il nome è il cid).
// Senza Instagram l'icona non serve
export function emailImageFiles(category: GuideCategory, withInstagram: boolean) {
  const files: Partial<Record<EmailImage, string>> = {
    title: `title-${category}.png`,
    signature: "signature.png",
    "icon-website": "icon-website.png",
  };
  if (withInstagram) files["icon-instagram"] = "icon-instagram.png";
  const featured = TEXT[category].sections.some((s) => s.cards?.some((c) => c.featured));
  if (featured) files["most-chosen"] = "most-chosen.png";
  return files;
}

// la versione in testo semplice di una sezione (anche per il preventivo)
export function plainSection({ label, lead, cards: list, rows, note }: EmailSection) {
  return [
    ...(label ? [label.toUpperCase()] : []),
    ...(lead ? [lead] : []),
    ...(list ?? []).map(
      (c) =>
        `- ${[c.name, c.price].filter(Boolean).join(" ")}${c.featured ? " (most chosen)" : ""}: ${[
          c.meta.join(", "),
          c.text.replace(/\n/g, " "),
        ].join(". ")}`
    ),
    ...(rows ?? []).map((r) => `- ${r.item}${r.detail ? ` (${r.detail})` : ""}: ${r.price}`),
    ...(note ? [note] : []),
    "",
  ];
}

export function priceGuideEmail({
  firstName,
  category,
  instagram,
  image,
}: {
  firstName: string;
  category: GuideCategory;
  instagram: string | null;
  image: (name: EmailImage) => string;
}) {
  firstName = properName(firstName);
  const label = GUIDE_CATEGORIES.find((c) => c.value === category)?.label ?? "";
  const text = TEXT[category];
  const quote = category === "companies-events";
  const kicker = quote ? QUOTE_KICKER : KICKER;

  const html = clientEmailHtml({
    firstName,
    preheader: text.preheader,
    titleWidth: text.titleWidth,
    titleAlt: label,
    kicker,
    reason: quote ? "a quote" : undefined,
    intro: [text.intro],
    sections: text.sections,
    pricesNote: text.pricesNote,
    outro: [text.next],
    closing: CLOSING,
    instagram,
    image,
  });

  // la versione in testo semplice, per chi non legge l'HTML
  const plain = [
    `Hi ${firstName},`,
    "",
    text.intro,
    "",
    `${label.toUpperCase()} · ${kicker.toUpperCase()}`,
    "",
    ...text.sections.flatMap(plainSection),
    ...(text.pricesNote ? [text.pricesNote, ""] : []),
    text.next,
    "",
    CLOSING,
    "Elisa Massetti",
    SITE_URL,
    ...(instagram ? [instagram] : []),
  ].join("\n");

  return { subject: quote ? QUOTE_SUBJECT : SUBJECT, html, text: plain };
}
