// Tutti i prezzi, dal listino di Elisa (Emme_Studio_Pricelist_2026_Final,
// valido fino al 31 dicembre 2026). I pacchetti li usano la pagina prezzi
// (src/app/prices, che mostra solo "Starting at …") e l'email della guida
// prezzi (src/lib/priceGuideEmail.ts, che mostra tutto); il resto solo
// l'email. Cambiandoli qui cambiano in tutti e due i posti.

export type Package = {
  name: string;
  duration: string;
  photos: string;
  text: string;
  // il prezzo, scritto nell'email della guida prezzi (la pagina mostra solo
  // "Starting at …")
  price: string;
  // la formula più scelta: fondo espresso e la targhetta "most chosen"
  featured?: boolean;
};

export const PRIVATE: Package[] = [
  {
    name: "Basis",
    price: "€150",
    duration: "1 hour",
    photos: "10 edited photos",
    text: "A short, relaxed session. Perfect for a portrait or a small family moment.",
  },
  {
    name: "Classic",
    price: "€245",
    duration: "1.5 hours",
    photos: "20 edited photos",
    text: "Time to warm up and try different spots and poses.",
    featured: true,
  },
  {
    name: "Extended",
    price: "€295",
    duration: "2 hours",
    photos: "25 edited photos",
    text: "More variety: outfits, locations, the whole family.",
  },
];

export const SMALL_BUSINESSES: Package[] = [
  {
    name: "Refresh",
    price: "€295",
    duration: "1.5 hours",
    photos: "20 photos",
    text: "Drinks, a few signature dishes and interior details for your menu and socials.",
  },
  {
    name: "In Focus",
    price: "€425",
    duration: "3 hours",
    photos: "40 photos",
    text: "The complete story: interior, food and drinks, your team at work, exterior and details.",
    featured: true,
  },
  {
    name: "Full Day",
    price: "€695",
    duration: "6 hours",
    photos: "70 photos",
    text: "Everything, plus daylight and evening atmosphere, terrace and full menu.",
  },
];

// "Starting at …" sotto il titolo di ogni categoria (Companies & Events
// non ha un prezzo di partenza)
export const STARTING_AT = {
  private: "€150",
  "small-businesses": "€295",
} as const;

// Una riga di un listino nell'email: la voce, un dettaglio piccolo sotto
// (facoltativo) e il prezzo a destra
export type PriceRow = { item: string; detail?: string; price: string };

export const PRIVATE_ADDONS: PriceRow[] = [
  { item: "Extra edited photo", price: "€12 each" },
  { item: "Extra edited photos", detail: "block of 5", price: "€50" },
];

export const SMALL_BUSINESSES_ADDONS: PriceRow[] = [
  { item: "Extra hour on the day", detail: "about 10 more photos", price: "€130" },
  { item: "Extra edited photos from the same session", detail: "block of 10", price: "€120" },
  { item: "Rush delivery within 48 hours", price: "€100" },
  { item: "Advanced Photoshop retouching", price: "€45 per image" },
];

// la distanza è contata solo all'andata
export const TRAVEL: PriceRow[] = [
  { item: "Up to 25 km", price: "included" },
  { item: "Beyond 25 km", price: "€0.40 per km" },
];

export const TEAM_PORTRAITS: PriceRow[] = [
  { item: "Added to a photo session", detail: "same visit · up to 4 people", price: "€160" },
  { item: "Standalone session", detail: "up to 4 people", price: "€240" },
  { item: "Each additional person, 5 to 10", price: "€30" },
  { item: "Each additional person, 11 and above", price: "€20" },
];

// quattro sessioni Refresh all'anno (4 × €295 = €1,180)
export const SEASONAL_FORMULA = {
  perYear: "€996",
  perQuarter: "€249",
  fullPrice: "€1,180",
  saving: "€184",
} as const;
