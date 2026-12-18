import { SITE_URL } from "@/lib/contacts";
import { clientEmailHtml, type EmailCard, type EmailImage } from "@/lib/emailTemplate";
import { GUIDE_CATEGORIES, type GuideCategory } from "@/lib/forms";
import { PRIVATE, SMALL_BUSINESSES, type Package } from "@/lib/prices";

// L'email che riceve chi chiede la guida prezzi: i prezzi sono nell'email
// stessa (nessun PDF, scelta di Elisa a dicembre 2026). I testi sono qui,
// la grafica in emailTemplate.ts, i pacchetti e i prezzi in prices.ts, le
// immagini in public/images/email/. Anteprima in locale:
// http://localhost:3000/api/price-guide/preview?category=private&name=Giulia

export const SUBJECT = "Your price guide | Elisa Massetti Photo";
const KICKER = "Your price guide";
const CLOSING = "Speak soon,";

type CategoryText = {
  // larghezza del titolo (title-<categoria>.png è al doppio)
  titleWidth: number;
  preheader: string;
  // la frase dopo il saluto
  intro: string;
  cardsLabel: string;
  cards: EmailCard[];
  cardsNote?: string;
  // il passo successivo, dopo i riquadri: diverso per ogni categoria
  next: string;
};

// i pacchetti della pagina prezzi, nella forma dei riquadri dell'email
const cards = (packages: Package[]): EmailCard[] =>
  packages.map(({ name, price, duration, photos, text, featured }) => ({
    name,
    price,
    meta: [duration, photos],
    text,
    featured,
  }));

const TEXT: Record<GuideCategory, CategoryText> = {
  private: {
    titleWidth: 265,
    preheader: "My prices for private sessions, with everything each one includes.",
    intro:
      "Thank you for getting in touch! Here are my prices for private sessions, so you can choose the one that fits you.",
    cardsLabel: "Sessions and prices",
    cards: cards(PRIVATE),
    next: "Take your time to look through them. When you feel ready, simply reply to this email and tell me a little about what you have in mind: the occasion, who will be in the photos and a few dates that suit you.",
  },
  "small-businesses": {
    titleWidth: 267,
    preheader: "My packages and prices for small businesses, with everything each one includes.",
    intro:
      "Thank you for getting in touch! Here are my packages and prices for small businesses, so you can choose the one that fits you.",
    cardsLabel: "Packages and prices",
    cards: cards(SMALL_BUSINESSES),
    cardsNote:
      "Team portraits are available too, and the Seasonal Formula gives you four sessions a year, one every season. Ask me for details.",
    next: "Take your time to look through them. If you like, we can start with a free 30-minute consultation at your place, with no obligation: simply reply to this email with a few dates that suit you, and you'll get a written shot list and a fixed quote.",
  },
  // in sospeso (dicembre 2026): Elisa cambierà il modulo per le aziende e gli
  // eventi e risponderà lei con il preventivo, senza email automatica
  "companies-events": {
    titleWidth: 318,
    preheader: "How pricing works for companies and events, and how to get your quote.",
    intro:
      "Thank you for getting in touch! Every company and event is different, so instead of fixed packages I build a quote around yours.",
    cardsLabel: "What I photograph",
    cards: [
      {
        name: "Made to measure",
        meta: ["A quote built for you"],
        text: "Conferences, team days, product launches, team portraits and LinkedIn photos.",
      },
    ],
    next: "Simply reply to this email and tell me about your event: the date, where it is, how long it lasts, roughly how many people and your budget. I'll come back to you with a quote that fits.",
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
  if (TEXT[category].cards.some((c) => c.featured)) files["most-chosen"] = "most-chosen.png";
  return files;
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
  const label = GUIDE_CATEGORIES.find((c) => c.value === category)?.label ?? "";
  const text = TEXT[category];

  const html = clientEmailHtml({
    firstName,
    preheader: text.preheader,
    titleWidth: text.titleWidth,
    titleAlt: label,
    kicker: KICKER,
    intro: [text.intro],
    cardsLabel: text.cardsLabel,
    cards: text.cards,
    cardsNote: text.cardsNote,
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
    `${text.cardsLabel.toUpperCase()} (${label})`,
    ...text.cards.map(
      (c) =>
        `- ${c.name}${c.price ? ` ${c.price}` : ""}${c.featured ? " (most chosen)" : ""}: ${c.meta.join(", ")}. ${c.text}`
    ),
    ...(text.cardsNote ? ["", text.cardsNote] : []),
    "",
    text.next,
    "",
    CLOSING,
    "Elisa Massetti",
    SITE_URL,
    ...(instagram ? [instagram] : []),
  ].join("\n");

  return { subject: SUBJECT, html, text: plain };
}
