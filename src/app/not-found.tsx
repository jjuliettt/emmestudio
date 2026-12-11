import type { Metadata } from "next";
import Link from "next/link";
import PageTitle, { PageLead } from "@/components/PageTitle/PageTitle";
import styles from "./NotFound.module.css";

// Titolo della scheda: "Page not found | Elisa Massetti Photo"
export const metadata: Metadata = {
  title: "Page not found",
};

// Pagina 404: si vede quando un indirizzo non esiste (link vecchio o
// scritto male). Stesso titolo e stessa frase delle altre pagine, poi il
// link per tornare alla home e gli altri due, uno sotto l'altro
export default function NotFound() {
  return (
    <section className={styles.page}>
      <PageTitle>Page not found</PageTitle>
      <PageLead
        lines={[
          "This page doesn't exist, or it has moved.",
          "Let's go back to the photos.",
        ]}
      />

      <p className={styles.links}>
        <Link href="/" className={`u-link ${styles.home}`}>
          Back to home
        </Link>
        <Link href="/portfolio" className={`u-link ${styles.link}`}>
          See portfolio
        </Link>
        <Link href="/contacts" className={`u-link ${styles.link}`}>
          Contact me
        </Link>
      </p>
    </section>
  );
}
