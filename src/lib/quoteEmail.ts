import { SITE_URL } from "@/lib/contacts";
import {
  clientEmailHtml,
  type EmailImage,
  type EmailRow,
  type EmailSection,
} from "@/lib/emailTemplate";
import { CLOSING, PRICES_NOTE, plainSection } from "@/lib/priceGuideEmail";
import { properName } from "@/lib/resend";

// Il preventivo su misura (Companies & Events, Elisa dicembre 2026). Chi
// compila il modulo riceve subito la conferma della richiesta; poi Elisa
// decide il prezzo e Claude compila questa email, con la stessa grafica
// delle guide prezzi: titolo Companies & Events, "Your quote", il riquadro
// espresso con il prezzo, cosa comprende, gli extra facoltativi, la nota sui
// prezzi, come prenotare e la firma.
//
// Un file JSON per cliente in quotes/ (fuori da git: dati personali), con i
// campi di Quote. Anteprima in locale:
// /api/quote/preview (l'esempio) o /api/quote/preview?file=<nome del file>

export type Quote = {
  firstName: string;
  email: string;
  company: string;
  // il tipo di evento: il nome nel riquadro ("Conference")
  event: string;
  date: string;
  location: string;
  price: string;
  // la frase nel riquadro: cosa fotografo quel giorno
  summary: string;
  // "What's included": la voce a sinistra, il valore a destra (corto: la
  // colonna di destra è larga quanto il valore più lungo)
  included: EmailRow[];
  // "Add-ons" facoltativi, con il prezzo a destra
  extras?: EmailRow[];
  // la frase d'apertura, se quella standard non va bene (es. "at the venue")
  intro?: string;
};

export const QUOTE_SUBJECT = "Your quote | Elisa Massetti Photo";
const KICKER = "Your quote";
// title-companies-events.png è al doppio
const TITLE_WIDTH = 318;
const OUTRO =
  "To book, simply reply to this email and I'll keep the date for you. If anything changes, just tell me and I'll adjust the quote.";

// l'esempio dell'anteprima: un cliente inventato
export const SAMPLE_QUOTE: Quote = {
  firstName: "sofie",
  email: "sofie@example.com",
  company: "Studio Noord",
  event: "Conference",
  date: "14 May 2027",
  location: "Antwerp",
  price: "€950",
  summary: "Speakers, the audience, networking moments and the venue.",
  included: [
    { item: "Time on site", price: "4 hours" },
    { item: "Edited photos", price: "at least 150" },
    { item: "Delivery", price: "10 working days" },
    { item: "Travel", price: "included" },
  ],
  extras: [{ item: "Team portraits on the same day", detail: "up to 4 people", price: "€160" }],
};

export function quoteEmail(
  quote: Quote,
  { instagram, image }: { instagram: string | null; image: (name: EmailImage) => string }
) {
  const firstName = properName(quote.firstName);
  // la data non va mai a capo a metà ("14 May 2027" sempre insieme)
  const date = quote.date.replace(/ /g, "\u00a0");
  // "Team day" → "team day", ma "LinkedIn photos" tiene le sue maiuscole
  const what = quote.event.replace(/\b[A-Z][a-z]*\b/g, (word) => word.toLowerCase());
  const intro =
    quote.intro ??
    `Thank you for telling me about your ${what} on ${date} in ${quote.location}. Here is my quote, made around what you need.`;
  const sections: EmailSection[] = [
    {
      label: quote.company,
      cards: [
        {
          name: quote.event,
          price: quote.price,
          meta: [quote.date, quote.location],
          text: quote.summary,
          dark: true,
        },
      ],
    },
    { label: "What's included", rows: quote.included },
    ...(quote.extras?.length ? [{ label: "Add-ons", rows: quote.extras }] : []),
  ];

  const html = clientEmailHtml({
    firstName,
    preheader: `Your quote for the ${what} on ${quote.date}: ${quote.price}.`,
    titleWidth: TITLE_WIDTH,
    titleAlt: "Companies & Events",
    kicker: KICKER,
    reason: "a quote",
    intro: [intro],
    sections,
    pricesNote: PRICES_NOTE,
    outro: [OUTRO],
    closing: CLOSING,
    instagram,
    image,
  });

  const text = [
    `Hi ${firstName},`,
    "",
    intro,
    "",
    `COMPANIES & EVENTS · ${KICKER.toUpperCase()}`,
    "",
    ...sections.flatMap(plainSection),
    PRICES_NOTE,
    "",
    OUTRO,
    "",
    CLOSING,
    "Elisa Massetti",
    SITE_URL,
    ...(instagram ? [instagram] : []),
  ].join("\n");

  return { subject: QUOTE_SUBJECT, html, text };
}
