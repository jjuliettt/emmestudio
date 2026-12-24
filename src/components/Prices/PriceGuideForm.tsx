"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Check, Field, controlProps } from "@/components/Forms/Fields";
import Select from "@/components/Forms/Select";
import {
  GUIDE_CATEGORIES,
  GUIDE_SELECT_EVENT,
  QUOTE_CATEGORY,
  QUOTE_FIELDS,
  isValidEmail,
  type GuideCategory,
  type QuoteKey,
} from "@/lib/forms";
import styles from "@/components/Forms/Form.module.css";

type Values = {
  firstName: string;
  email: string;
  category: GuideCategory | "";
  consent: boolean;
  followUp: boolean;
} & Record<QuoteKey, string>;

type Errors = Partial<Record<keyof Values, string>>;

const EMPTY: Values = {
  firstName: "",
  email: "",
  category: "",
  consent: false,
  // facoltativa: parte sempre non spuntata
  followUp: false,
  ...(Object.fromEntries(QUOTE_FIELDS.map((f) => [f.key, ""])) as Record<
    QuoteKey,
    string
  >),
};

// id dei campi, nell'ordine della pagina: il primo errore riceve il fuoco
const IDS = {
  firstName: "guide-first-name",
  email: "guide-email",
  category: "guide-category",
  ...(Object.fromEntries(QUOTE_FIELDS.map((f) => [f.key, `quote-${f.key}`])) as Record<
    QuoteKey,
    string
  >),
  consent: "guide-consent",
};
const ORDER = Object.keys(IDS) as (keyof typeof IDS)[];

const isQuote = (values: Values) => values.category === QUOTE_CATEGORY;

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (!values.firstName.trim()) errors.firstName = "Please enter your first name.";
  if (!values.email.trim()) errors.email = "Please enter your email address.";
  else if (!isValidEmail(values.email))
    errors.email = "Please check your email address.";
  if (!values.category) errors.category = "Please choose what you're interested in.";
  if (isQuote(values)) {
    for (const f of QUOTE_FIELDS) {
      if (f.required && !values[f.key].trim())
        errors[f.key] = "Please fill in this field.";
    }
  }
  if (!values.consent)
    errors.consent = isQuote(values)
      ? "Please tick this box so I can send you your quote."
      : "Please tick this box so I can send you the guide.";
  return errors;
}

// Modulo per ricevere la guida prezzi: controlla i dati e li manda a
// /api/price-guide, che invia la guida con Resend. Con Companies & Events
// si aprono i campi dell'evento e diventa una richiesta di preventivo.
export default function PriceGuideForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  // dopo il primo invio gli errori si aggiornano mentre si scrive
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [sent, setSent] = useState(false);
  const thanksRef = useRef<HTMLDivElement>(null);

  const update = <K extends keyof Values>(key: K, value: Values[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (attempted) setErrors(validate(next));
  };

  // I pulsanti delle sezioni preselezionano la categoria
  useEffect(() => {
    const onSelect = (e: Event) => {
      const category = (e as CustomEvent<GuideCategory>).detail;
      setValues((current) => ({ ...current, category }));
      setErrors((current) => ({ ...current, category: undefined }));
    };
    window.addEventListener(GUIDE_SELECT_EVENT, onSelect);
    return () => window.removeEventListener(GUIDE_SELECT_EVENT, onSelect);
  }, []);

  useEffect(() => {
    if (sent) thanksRef.current?.focus();
  }, [sent]);

  const quote = isQuote(values);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const found = validate(values);
    setErrors(found);
    setAttempted(true);
    const first = ORDER.find((key) => found[key]);
    if (first) {
      document.getElementById(IDS[first])?.focus();
      return;
    }

    setSending(true);
    setSendError(false);
    try {
      const response = await fetch("/api/price-guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // i campi dell'evento solo per il preventivo
        body: JSON.stringify(
          quote
            ? values
            : {
                firstName: values.firstName,
                email: values.email,
                category: values.category,
                consent: values.consent,
                followUp: values.followUp,
              }
        ),
      });
      if (!response.ok) throw new Error(String(response.status));
      setSent(true);
    } catch {
      setSendError(true);
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div ref={thanksRef} className={styles.thanksBox} tabIndex={-1} role="status">
        <p className={styles.thanksTitle}>
          {quote
            ? "Thank you! I'll be in touch soon with your quote."
            : "Thank you! Your guide is on its way."}
        </p>
        <p className={styles.thanksNote}>
          {quote
            ? "You'll get a confirmation email in a moment. Can't find it? Have a quick look in your spam folder."
            : "Can't find it? Have a quick look in your spam folder."}
        </p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <Field id={IDS.firstName} label="First name" error={errors.firstName}>
        <input
          type="text"
          {...controlProps(IDS.firstName, errors.firstName)}
          className={styles.input}
          autoComplete="given-name"
          autoCapitalize="words"
          value={values.firstName}
          onChange={(e) => update("firstName", e.target.value)}
        />
      </Field>

      <Field id={IDS.email} label="Email address" error={errors.email}>
        <input
          type="email"
          {...controlProps(IDS.email, errors.email)}
          className={styles.input}
          autoComplete="email"
          inputMode="email"
          autoCapitalize="off"
          spellCheck={false}
          value={values.email}
          onChange={(e) => update("email", e.target.value)}
        />
      </Field>

      <Field id={IDS.category} label="I'm interested in" error={errors.category}>
        <Select
          id={IDS.category}
          options={GUIDE_CATEGORIES}
          value={values.category}
          onChange={(value) => update("category", value as GuideCategory)}
          placeholder="Choose one"
          error={errors.category}
        />
      </Field>

      {quote && (
        <div className={styles.quoteFields}>
          <p className={styles.quoteIntro}>
            A few details about your project, so I can prepare your quote.
          </p>
          {QUOTE_FIELDS.map((f) => (
            <Field
              key={f.key}
              id={IDS[f.key]}
              label={f.label}
              optional={!f.required}
              error={errors[f.key]}
            >
              {f.key === "message" ? (
                <textarea
                  {...controlProps(IDS[f.key], errors[f.key])}
                  className={`${styles.input} ${styles.textarea}`}
                  rows={4}
                  value={values[f.key]}
                  onChange={(e) => update(f.key, e.target.value)}
                />
              ) : (
                <input
                  type="text"
                  {...controlProps(IDS[f.key], errors[f.key])}
                  className={styles.input}
                  autoComplete={f.key === "company" ? "organization" : "off"}
                  placeholder={f.placeholder || undefined}
                  value={values[f.key]}
                  onChange={(e) => update(f.key, e.target.value)}
                />
              )}
            </Field>
          ))}
        </div>
      )}

      <Check
        id={IDS.consent}
        required
        checked={values.consent}
        onChange={(checked) => update("consent", checked)}
        error={errors.consent}
      >
        {quote
          ? "I agree to receive my quote by email."
          : "I agree to receive the price guide by email."}
      </Check>

      <Check
        id="guide-follow-up"
        checked={values.followUp}
        onChange={(checked) => update("followUp", checked)}
      >
        I&apos;d also like occasional follow-up emails from Elisa. I can
        unsubscribe at any time.
      </Check>

      <p className={styles.privacy}>
        How your details are used:{" "}
        <Link href="/privacy-policy" className={styles.privacyLink}>
          Privacy &amp; Legal
        </Link>
      </p>

      {sendError && (
        <p className={styles.error} role="alert">
          {quote
            ? "Sorry, your request couldn't be sent. Please try again in a moment."
            : "Sorry, the guide couldn't be sent. Please try again in a moment."}
        </p>
      )}

      <button type="submit" className={styles.submit} disabled={sending}>
        {sending ? "Sending…" : quote ? "Request a quote" : "Send me the guide"}
      </button>
    </form>
  );
}
