import type { Metadata } from "next";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import BackToTop from "@/components/BackToTop/BackToTop";
import { SITE_URL } from "@/lib/contacts";
import { openGraph } from "@/lib/ogImage";
import { menuSans, spectral, tangerine } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  // il dominio del sito: gli indirizzi canonici delle pagine e l'immagine
  // dell'anteprima partono da qui
  metadataBase: new URL(SITE_URL),
  // anteprima quando si condivide un link: ogni pagina ha la sua (vedi
  // src/lib/ogImage.ts); qui quella di riserva, la foto del booking
  openGraph: openGraph(),
  title: {
    default: "Elisa Massetti | Photographer",
    template: "%s | Elisa Massetti Photo",
  },
  description:
    "Images that make you look confident, natural and unforgettable: photos of people, events and small businesses by Elisa Massetti.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${spectral.variable} ${tangerine.variable} ${menuSans.variable}`}
    >
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <BackToTop />
      </body>
    </html>
  );
}
