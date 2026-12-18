import fs from "node:fs/promises";
import path from "node:path";
import { INSTAGRAM } from "@/lib/contacts";
import { emailImageFiles } from "@/lib/priceGuideEmail";
import { SAMPLE_QUOTE, quoteEmail, type Quote } from "@/lib/quoteEmail";

// Anteprima del preventivo, solo in locale (npm run dev). Online risponde 404.
// /api/quote/preview: l'esempio (cliente inventato)
// /api/quote/preview?file=2027-05-studio-noord: quotes/2027-05-studio-noord.json
// Come l'email vera: l'icona di Instagram solo quando INSTAGRAM ha il link
export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return new Response("Not found", { status: 404 });
  }
  const file = new URL(request.url).searchParams.get("file");
  let quote: Quote = SAMPLE_QUOTE;
  if (file) {
    if (!/^[\w-]+$/.test(file)) return new Response("Invalid file name", { status: 400 });
    try {
      const json = await fs.readFile(path.join(process.cwd(), "quotes", `${file}.json`), "utf8");
      quote = JSON.parse(json);
    } catch {
      return new Response(`quotes/${file}.json is missing or not valid JSON`, { status: 404 });
    }
  }
  const files = emailImageFiles("companies-events", Boolean(INSTAGRAM));
  const { html } = quoteEmail(quote, {
    instagram: INSTAGRAM,
    image: (name) => `/images/email/${files[name]}`,
  });
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
