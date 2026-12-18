import { SITE_URL } from "@/lib/contacts";
import { clientEmailHtml, type EmailCard, type EmailImage } from "@/lib/emailTemplate";
import { GUIDE_CATEGORIES, type GuideCategory } from "@/lib/forms";
import { PRIVATE, SMALL_BUSINESSES, STARTING_AT, type Package } from "@/lib/prices";

// L'email che riceve chi chiede la guida prezzi: i testi sono qui, la grafica
// in emailTemplate.ts, le immagini in public/images/email/ (una foto e un
// titolo per categoria, più la firma). Anteprima in locale:
// http://localhost:3000/api/price-guide/preview?category=private&name=Giulia

export const SUBJECT = "Your price guide | Elisa Massetti Photo";

// uguale per tutte le categorie
const INTRO =
  "Thank you for getting in touch! Your price guide is attached to this email, as a PDF you can save and come back to whenever you like.";
const CLOSING = "Speak soon,";

type CategoryText = {
  // la foto in alto: public/images/email/photo-<categoria>.jpg
  photoAlt: string;
  // larghezza del titolo (title-<categoria>.png è al doppio)
  titleWidth: number;
  preheader: string;
  cardsLabel: string;
  cards: EmailCard[];
  cardsNote?: string;
  // il passo successivo, dopo i riquadri
  next: string;
  // il pulsante porta alla galleria della categoria
  gallery: { label: string; href: string };
};

// i pacchetti della pagina prezzi, nella forma dei riquadri dell'email
const cards = (packages: Package[]): EmailCard[] =>
  packages.map(({ name, duration, photos, text, featured }) => ({
    name,
    meta: [duration, photos],
    text,
    featured,
  }));

const TEXT: Record<GuideCategory, CategoryText> = {
  private: {
    photoAlt: "Black and white portrait by Elisa Massetti",
    titleWidth: 265,
    preheader: "Your Private People price guide is here, with the three sessions at a glance.",
    cardsLabel: "The sessions at a glance",
    cards: cards(PRIVATE),
    cardsNote: `Starting at ${STARTING_AT.private}. Extras, travel and payment terms are all in the guide.`,
    next: "Take your time to look through it. When you feel ready, simply reply to this email and tell me a little about what you have in mind: the occasion, who will be in the photos and a few dates that suit you.",
    gallery: { label: "View the gallery", href: `${SITE_URL}/portfolio/private` },
  },
  "small-businesses": {
    photoAlt: "Two women laughing in a café, photographed by Elisa Massetti",
    titleWidth: 267,
    preheader: "Your Small Businesses price guide is here, with the three packages at a glance.",
    cardsLabel: "The packages at a glance",
    cards: cards(SMALL_BUSINESSES),
    cardsNote: `Starting at ${STARTING_AT["small-businesses"]}. Team portraits and the Seasonal Formula, four sessions a year, are in the guide too.`,
    next: "Take your time to look through it. If you like, we can start with a free 30-minute consultation at your place, with no obligation: simply reply to this email with a few dates that suit you, and you'll get a written shot list and a fixed quote.",
    gallery: { label: "View the gallery", href: `${SITE_URL}/portfolio/small-businesses` },
  },
  "companies-events": {
    photoAlt: "Guests laughing at an outdoor event, photographed by Elisa Massetti",
    titleWidth: 318,
    preheader: "Your Companies & Events price guide is here, and how to get a quote made for your event.",
    cardsLabel: "What I photograph",
    cards: [
      {
        name: "Made to measure",
        meta: ["A quote built for you"],
        text: "Conferences, team days, product launches, team portraits and LinkedIn photos. Every company and event is different, so every quote is built around yours.",
      },
    ],
    next: "Simply reply to this email and tell me about your event: the date, how long it lasts, roughly how many people and your budget. I'll come back to you with a quote that fits.",
    gallery: { label: "View the gallery", href: `${SITE_URL}/portfolio/events` },
  },
};

// i file delle immagini di una categoria, per nome (il nome è il cid)
export function emailImageFiles(category: GuideCategory): Record<EmailImage, string> {
  return {
    photo: `photo-${category}.jpg`,
    title: `title-${category}.png`,
    signature: "signature.png",
  };
}

export function priceGuideEmail({
  firstName,
  category,
  image,
}: {
  firstName: string;
  category: GuideCategory;
  image: (name: EmailImage) => string;
}) {
  const label = GUIDE_CATEGORIES.find((c) => c.value === category)?.label ?? "";
  const text = TEXT[category];

  const html = clientEmailHtml({
    firstName,
    preheader: text.preheader,
    titleWidth: text.titleWidth,
    titleAlt: label,
    kicker: "Your price guide",
    photoAlt: text.photoAlt,
    link: text.gallery,
    intro: [INTRO],
    cardsLabel: text.cardsLabel,
    cards: text.cards,
    cardsNote: text.cardsNote,
    outro: [text.next],
    closing: CLOSING,
    image,
  });

  // la versione in testo semplice, per chi non legge l'HTML
  const plain = [
    `Hi ${firstName},`,
    "",
    INTRO,
    "",
    `${text.cardsLabel.toUpperCase()} (${label})`,
    ...text.cards.map(
      (c) => `- ${c.name}${c.featured ? " (most chosen)" : ""}: ${c.meta.join(", ")}. ${c.text}`
    ),
    ...(text.cardsNote ? ["", text.cardsNote] : []),
    "",
    text.next,
    "",
    `${text.gallery.label}: ${text.gallery.href}`,
    "",
    CLOSING,
    "Elisa Massetti",
    "Photographer based in Belgium",
    SITE_URL,
  ].join("\n");

  return { subject: SUBJECT, html, text: plain };
}
