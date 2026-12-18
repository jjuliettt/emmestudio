import { SITE_URL } from "@/lib/contacts";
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
const CLOSING = "Speak soon,";
// alla fine del listino, per tutte le categorie con i prezzi
const PRICES_NOTE =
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
    preheader: "My prices for private sessions: the three packages, add-ons and travel.",
    intro:
      "Thank you for getting in touch! Here are my prices for private sessions, so you can choose the one that fits you.",
    sections: [
      {
        label: "Packages",
        cards: cards(PRIVATE),
        note: "The number of photos is a minimum: you often receive a few more.",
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
      {
        label: "Free on-site consultation",
        cards: [
          {
            meta: ["30 minutes", "no obligation"],
            text: "At your business, by appointment, within 30 km of Antwerp. I visit at the time of day we would actually shoot, so I can see how the light falls in your room. Together we agree what needs photographing, when your quietest window is and who from your team will appear in the photos.",
            extra: ["You receive a written shot list and a fixed quote."],
          },
        ],
      },
      {
        label: "Packages",
        cards: cards(SMALL_BUSINESSES),
        note: "The number of photos is a minimum. Delivery within 7 working days for Refresh and In Focus, 10 working days for Full Day.",
      },
      {
        label: "Team portraits",
        lead: "Natural portraits on location, against a spot in your own business. Each person receives two fully retouched portraits, in colour and black & white, cropped for LinkedIn and print.",
        rows: TEAM_PORTRAITS,
        note: "Retouching included: temporary blemishes, blotchiness, shine, stray hairs and colour correction. Structural editing (permanent features, teeth, body shape) is quoted separately.",
      },
      {
        label: "Seasonal Formula",
        cards: [
          {
            price: `${SEASONAL_FORMULA.perYear} a year`,
            meta: ["4 sessions", "1.5 hours each"],
            text: "Spring, summer, autumn, winter: your images always match the season your guests are standing in.",
            extra: [
              `Four Refresh sessions, min. 20 photos each, for ${SEASONAL_FORMULA.perYear} instead of ${SEASONAL_FORMULA.fullPrice}: you save ${SEASONAL_FORMULA.saving}. Payable quarterly at ${SEASONAL_FORMULA.perQuarter}.`,
              "Dates fixed at the start of the year, with free rescheduling up to 7 days in advance, and priority booking for extra sessions during the year.",
            ],
          },
        ],
      },
      { label: "Add-ons", rows: SMALL_BUSINESSES_ADDONS },
      { label: "Travel", rows: TRAVEL, note: "Distance counted one way.", gapAbove: 32 },
    ],
    pricesNote: PRICES_NOTE,
    next: "Take your time to look through it all. If you'd like to start with the free consultation, simply reply to this email with a few dates that suit you.",
  },
  // in sospeso (dicembre 2026): Elisa cambierà il modulo per le aziende e gli
  // eventi e risponderà lei con il preventivo, senza email automatica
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
  const featured = TEXT[category].sections.some((s) => s.cards?.some((c) => c.featured));
  if (featured) files["most-chosen"] = "most-chosen.png";
  return files;
}

// la versione in testo semplice di una sezione
function plainSection({ label, lead, cards: list, rows, note }: EmailSection) {
  return [
    ...(label ? [label.toUpperCase()] : []),
    ...(lead ? [lead] : []),
    ...(list ?? []).map(
      (c) =>
        `- ${[c.name, c.price].filter(Boolean).join(" ")}${c.featured ? " (most chosen)" : ""}: ${[
          c.meta.join(", "),
          c.text,
          ...(c.extra ?? []),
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
  const label = GUIDE_CATEGORIES.find((c) => c.value === category)?.label ?? "";
  const text = TEXT[category];

  const html = clientEmailHtml({
    firstName,
    preheader: text.preheader,
    titleWidth: text.titleWidth,
    titleAlt: label,
    kicker: KICKER,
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
    `${label.toUpperCase()} · ${KICKER.toUpperCase()}`,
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

  return { subject: SUBJECT, html, text: plain };
}
