import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { imageSize } from "@/lib/categoryPhotos";

// Anteprima quando si condivide un link (WhatsApp, Facebook, LinkedIn...):
// titolo e descrizione sono quelli della pagina, la foto è
// public/photos/og-<pagina>.jpg (anche .png o .webp). Se il file manca si
// usa la foto del booking. Si legge al momento della build: per cambiare
// l'anteprima di una pagina basta il file.
//
// I nomi delle pagine: home, portfolio, private, small-businesses, events,
// prices, contacts, privacy
export type OgPage =
  | "home"
  | "portfolio"
  | "private"
  | "small-businesses"
  | "events"
  | "prices"
  | "contacts"
  | "privacy";

const FOLDER = path.join(process.cwd(), "public", "photos");
const EXTENSIONS = ["jpg", "jpeg", "png", "webp"];
const FALLBACK = { url: "/images/booking.jpg", width: 2000, height: 1333 };

export function openGraph(page?: OgPage): Metadata["openGraph"] {
  return {
    type: "website",
    siteName: "Elisa Massetti Photo",
    locale: "en_GB",
    images: [(page && pageImage(page)) || FALLBACK],
  };
}

function pageImage(page: OgPage) {
  for (const ext of EXTENSIONS) {
    const file = `og-${page}.${ext}`;
    const full = path.join(FOLDER, file);
    if (fs.existsSync(full)) return { url: `/photos/${file}`, ...imageSize(full) };
  }
  return undefined;
}
