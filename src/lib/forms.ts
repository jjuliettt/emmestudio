// Regole comuni ai moduli (guida prezzi e contatti)

// Controllo semplice ma sufficiente: qualcosa@dominio.estensione, senza spazi
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string) {
  return EMAIL_PATTERN.test(value.trim());
}

// Le tre categorie della pagina prezzi: valore del menu a tendina, nome
// mostrato e id della sezione nella pagina
export const GUIDE_CATEGORIES = [
  { value: "private", label: "Private People", sectionId: "private" },
  { value: "small-businesses", label: "Small Businesses", sectionId: "small-businesses" },
  { value: "companies-events", label: "Companies & Events", sectionId: "companies-events" },
] as const;

export type GuideCategory = (typeof GUIDE_CATEGORIES)[number]["value"];

// Companies & Events non ha un listino: invece della guida il modulo apre
// i campi dell'evento ed Elisa manda un preventivo su misura
export const QUOTE_CATEGORY: GuideCategory = "companies-events";

// I campi in più per il preventivo: chiave, etichetta, obbligatorio e
// segnaposto. Stesso ordine nel modulo e nell'email a Elisa. Vanno bene anche
// per chi non ha un evento (foto del team, dell'ufficio, per LinkedIn): prima
// gli obbligatori, compresi quante persone e il budget (le servono per il
// preventivo, dicembre 2026), poi quelli facoltativi, come luogo e durata.
export const QUOTE_FIELDS = [
  { key: "company", label: "Company name", required: true, placeholder: "" },
  {
    key: "eventType",
    label: "Type of event or shoot",
    required: true,
    placeholder: "e.g. conference, team photos",
  },
  {
    key: "date",
    label: "Date",
    required: true,
    placeholder: "e.g. 14 May, or flexible",
  },
  {
    key: "guests",
    label: "Number of people",
    required: true,
    placeholder: "Roughly, e.g. 20",
  },
  { key: "budget", label: "Budget", required: true, placeholder: "e.g. €800 to €1,200" },
  {
    key: "location",
    label: "Location",
    required: false,
    placeholder: "City, venue or office",
  },
  {
    key: "duration",
    label: "How long",
    required: false,
    placeholder: "e.g. 3 hours, a full day",
  },
  {
    key: "needs",
    label: "What you need",
    required: false,
    placeholder: "e.g. portraits, office photos",
  },
  { key: "message", label: "Anything else", required: false, placeholder: "" },
] as const;

export type QuoteKey = (typeof QUOTE_FIELDS)[number]["key"];

export const PRICE_GUIDE_ID = "price-guide";

// I pulsanti "Get the full guide" mandano questo evento al modulo per
// preselezionare la categoria
export const GUIDE_SELECT_EVENT = "price-guide:select";
