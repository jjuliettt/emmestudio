import { INSTAGRAM } from "@/lib/contacts";
import { GUIDE_CATEGORIES } from "@/lib/forms";
import { emailImageFiles, priceGuideEmail } from "@/lib/priceGuideEmail";

// Anteprima dell'email della guida prezzi, solo in locale (npm run dev):
// /api/price-guide/preview?category=private&name=Giulia
// category: private, small-businesses o companies-events. Online risponde 404.
export function GET(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return new Response("Not found", { status: 404 });
  }
  const params = new URL(request.url).searchParams;
  const category =
    GUIDE_CATEGORIES.find((c) => c.value === params.get("category"))?.value ?? "private";
  const firstName = params.get("name")?.slice(0, 200) || "Giulia";
  // nell'anteprima l'icona di Instagram c'è sempre, per vedere la testata
  // completa; nell'email vera solo quando INSTAGRAM ha il link
  const instagram = INSTAGRAM ?? "https://www.instagram.com/";
  const files = emailImageFiles(category, true);
  const { html } = priceGuideEmail({
    firstName,
    category,
    instagram,
    image: (name) => `/images/email/${files[name]}`,
  });
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
