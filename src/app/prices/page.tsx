import type { Metadata } from "next";
import { openGraph } from "@/lib/ogImage";
import ClosingLinks from "@/components/ClosingLinks/ClosingLinks";
import Faq from "@/components/Faq/Faq";
import PageTitle, { PageLead } from "@/components/PageTitle/PageTitle";
import PriceGuideForm from "@/components/Prices/PriceGuideForm";
import ScrollLink from "@/components/Prices/ScrollLink";
import { GUIDE_CATEGORIES, PRICE_GUIDE_ID, type GuideCategory } from "@/lib/forms";
import { PRIVATE, SMALL_BUSINESSES, STARTING_AT, type Package } from "@/lib/prices";
import styles from "./PricesPage.module.css";

// Titolo della scheda: "Prices | Elisa Massetti Photo" (modello in layout.tsx)
export const metadata: Metadata = {
  title: "Prices",
  alternates: { canonical: "/prices" },
  openGraph: openGraph("prices"),
  description:
    "Prices 2026 for private sessions, small businesses, companies and events. Request the full price guide by email.",
};

const FAQ = [
  {
    question: "How do I book a session?",
    answer:
      "Get in touch through the contact form or by email, and tell me a little about what you have in mind. We'll discuss your needs, find the right package and agree on the details before confirming your booking.",
  },
  {
    question: "When will I receive my photos?",
    answer:
      "Your edited photos will be delivered through a private download link in high resolution. Delivery times depend on the type of shoot, with most galleries ready within 7–10 working days.",
  },
  {
    question: "What if it rains?",
    answer:
      "No stress. If bad weather affects an outdoor private session, we'll simply reschedule for another day, free of charge.",
  },
  {
    question: "Can I use my photos online?",
    answer:
      "Of course! Personal sessions include sharing on your personal social media, while business and event packages include use on your website, social media and other agreed communication channels. Commercial use of personal portraits isn't included.",
  },
];

// Righe centrate, una frase per riga
// Companies & Events non è solo eventi (anche ritratti e foto per LinkedIn):
// ogni voce con la maiuscola, e la riga va a capo solo tra una voce e l'altra
const COMPANY_WORK = [
  "Conferences",
  "Team days",
  "Product launches",
  "Team portraits",
  "LinkedIn photos",
]
  .map((item) => item.replace(/ /g, "\u00a0"))
  .join("\u00a0· ");

function Lines({ lines, className }: { lines: string[]; className?: string }) {
  return (
    <div className={`${styles.lines} ${className ?? ""}`}>
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}

function Cards({ packages }: { packages: Package[] }) {
  return (
    <ul className={styles.cards}>
      {packages.map((item) => (
        <li
          key={item.name}
          className={styles.card}
          data-featured={item.featured || undefined}
        >
          {item.featured && <span className={styles.tag}>most chosen</span>}
          <h3 className={styles.cardName}>{item.name}</h3>
          <p className={styles.cardMeta}>
            <span>{item.duration}</span>
            <span aria-hidden="true">·</span>
            <span>{item.photos}</span>
          </p>
          <p className={styles.cardText}>{item.text}</p>
        </li>
      ))}
    </ul>
  );
}

// I link al modulo della guida, con la categoria preselezionata: stesso
// stile in tutte e tre le sezioni (le distanze le dà la sezione)
function GuideLink({
  category,
  className,
  children,
}: {
  category: GuideCategory;
  className: string;
  children: string;
}) {
  return (
    <ScrollLink
      href={`#${PRICE_GUIDE_ID}`}
      category={category}
      className={`u-link ${className}`}
    >
      {children}
    </ScrollLink>
  );
}

export default function PricesPage() {
  return (
    <>
      {/* ---------- Intro e menu delle categorie ---------- */}
      <section className={styles.intro}>
        <PageTitle>Prices</PageTitle>
        <PageLead
          lines={[
            "Choose the session that fits you.",
            "The full price list is one email away.",
          ]}
        />

        <nav aria-label="Categories" className={styles.menu}>
          <ul className={styles.menuList}>
            {GUIDE_CATEGORIES.map((category) => (
              <li key={category.value}>
                <ScrollLink
                  href={`#${category.sectionId}`}
                  className={`u-link ${styles.menuLink}`}
                >
                  {category.label}
                </ScrollLink>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {/* ---------- Private People ---------- */}
      <section id="private" className={styles.category} data-tone="cream" tabIndex={-1}>
        <div className={styles.head}>
          <h2 className={styles.title}>Private People</h2>
          <GuideLink category="private" className={styles.from}>
            {`Starting at ${STARTING_AT.private}`}
          </GuideLink>
        </div>

        <Cards packages={PRIVATE} />

        <Lines
          lines={[
            "Any extra information, prices, travel and payment terms are in the full guide.",
          ]}
        />
        <GuideLink category="private" className={styles.button}>
          Get the full guide
        </GuideLink>
      </section>

      {/* ---------- Small Businesses ---------- */}
      <section
        id="small-businesses"
        className={styles.category}
        data-tone="beige"
        tabIndex={-1}
      >
        <div className={styles.head}>
          <h2 className={styles.title}>Small Businesses</h2>
          <GuideLink category="small-businesses" className={styles.from}>
            {`Starting at ${STARTING_AT["small-businesses"]}`}
          </GuideLink>
        </div>

        <Lines
          lines={[
            "Free 30-minute consultation at your place.",
            "No obligation.",
            "You get a written shot list and a fixed quote.",
          ]}
        />

        <Cards packages={SMALL_BUSINESSES} />

        <Lines
          lines={[
            "Team portraits available.",
            "Seasonal Formula: four sessions a year, one every season.",
            "Ask for details.",
          ]}
        />
        <GuideLink category="small-businesses" className={styles.button}>
          Get the full guide
        </GuideLink>
      </section>

      {/* ---------- Companies & Events: nessun prezzo ---------- */}
      <section
        id="companies-events"
        className={styles.category}
        data-tone="cream"
        tabIndex={-1}
      >
        <div className={styles.head}>
          <h2 className={styles.title}>Companies &amp; Events</h2>
        </div>

        <Lines
          lines={[
            "Every company and event is different. Tell me what you have in mind, how long you'll need me and your budget, and I'll build a quote that fits.",
          ]}
        />
        <Lines lines={[COMPANY_WORK]} />
        <GuideLink category="companies-events" className={styles.button}>
          Tell me about your project
        </GuideLink>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className={styles.faq}>
        <h2 className={styles.faqTitle}>FAQ</h2>
        <Faq items={FAQ} />
      </section>

      {/* ---------- Modulo della guida prezzi ---------- */}
      <section
        id={PRICE_GUIDE_ID}
        className={styles.guide}
        tabIndex={-1}
        aria-labelledby="price-guide-title"
      >
        <h2 id="price-guide-title" className={styles.guideTitle}>
          Get the full price guide
        </h2>
        <p className={styles.guideLead}>
          All packages, extras and conditions, sent straight to your inbox.
        </p>
        <PriceGuideForm />
      </section>

      {/* in fondo, come in Contacts: tre link, poi il footer */}
      <ClosingLinks
        links={[
          { href: "/contacts", label: "Get in touch" },
          { href: "/portfolio", label: "See portfolio" },
          { href: "/", label: "Back to home" },
        ]}
      />
    </>
  );
}
