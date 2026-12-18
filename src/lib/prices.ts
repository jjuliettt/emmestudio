// I pacchetti della pagina prezzi: li usano la pagina (src/app/prices) e
// l'email della guida prezzi (src/lib/priceGuideEmail.ts). Cambiandoli qui
// cambiano in tutti e due i posti.

export type Package = {
  name: string;
  duration: string;
  photos: string;
  text: string;
  // il prezzo, scritto nell'email della guida prezzi (la pagina mostra solo
  // "Starting at …"). "€…" = ancora da avere da Elisa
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
    price: "€…",
    duration: "1.5 hours",
    photos: "20 edited photos",
    text: "Time to warm up and try different spots and poses.",
    featured: true,
  },
  {
    name: "Extended",
    price: "€…",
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
    price: "€…",
    duration: "3 hours",
    photos: "40 photos",
    text: "The complete story: interior, food and drinks, your team at work, exterior and details.",
    featured: true,
  },
  {
    name: "Full Day",
    price: "€…",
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
