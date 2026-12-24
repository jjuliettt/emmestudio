# Elisa Massetti Photo: notes for Claude

The website of Elisa Massetti Photo: Next.js 16 (App Router), React 19,
TypeScript and CSS Modules, with static pages. Vercel deploys `main` to the
live site and builds a preview for every other branch. `HANDOVER.md` explains
where everything is; read the relevant part before changing something.

The person you work with is usually Elisa, a photographer, not a developer.
Explain in plain words. Don't ask her to approve plans: do the work and ask
only when something is genuinely unclear. She checks the live site on her
phone afterwards and asks for changes if needed.

## Workflow

- `main` is the live site. Never push to `main`. Start from the latest
  `main`, work on a new branch, push it and open a pull request, then merge
  it yourself with `gh pr merge <number> --merge --delete-branch` once the
  build passes (Elisa's choice since October 2026; the branch is deleted
  right after, so only `main` stays on GitHub). Tell her what went live and
  link the pull request; Vercel can take up to about 10 minutes to publish.
- One change, or one group of related changes, per pull request, so each
  one can be undone with GitHub's **Revert**.
- `npm run build` must pass before every push. `npx tsc --noEmit` is a quick
  type check. `npm run lint` doesn't work (Next.js 16 removed `next lint` and
  there is no ESLint config).
- Check changes at phone width (360 to 430 px) and laptop width (1024 to
  1440 px): no horizontal scroll, nothing overflowing.

## The repository is public

- Never commit keys, passwords or `.env*` files. The Resend keys live only in
  Vercel's environment variables and in `.env.local`.
- Never commit fonts that are not free to redistribute. `public/fonts/` is
  git-ignored on purpose for personal-use or demo fonts; don't change that
  rule. Fonts are self-hosted (`src/app/fonts.ts`). Never load them from
  Google Fonts or copy font files from other websites.
- Strip location metadata from photos, and keep them web-sized (about
  1200 to 1600 px on the long side). The site uses plain `<img>`, with no
  resizing.

## Design rules (details in HANDOVER.md, section 9)

- Colours: only `--espresso`, `--cream`, `--beige` and `--dot` from
  `src/app/globals.css`, always through the variables. One exception
  (December 2026): `--alert` (red), only for form errors, i.e. the asterisk
  of a required field with an error and the message under it, with the
  warning triangle in front.
- Fonts:
  - Spectral (`--font-main`): all text; 200 for large, 300 for small, 700
    only where bold is already used.
  - Tangerine (`--font-script`): script words; 400, with 700 only for the
    Prices category titles, and not below about 24 px.
  - Quicksand (`--font-menu`): only the menu and form labels.
  - No faux bold.
- Vertical spacing only from `--space-s/m/l/xl` (12/24/48/72 px). The
  pattern (October 2026): page titles 72 px under the header, title →
  sentence 24, sentence → content 48, and 48 between one section and the
  next, on phone and laptop. Elisa's own exceptions: the Home bands on the
  phone (tighter) and Selected work on the laptop (72). From the last
  item of any page to the booking photo it is always 72 px on the phone
  and 96 px on the laptop (48 from the page, 24/48 from the booking).
- Laptop width: every page's content is `--page-width` (66rem) wide,
  centred, with at least 3rem at the sides; only the hero, the category
  photos, the reviews and the booking photo go across the full width.
- Text links and calls to action use the global `u-link` class.
- One shared `Booking` component ("Want to work together" photo) on Home,
  Portfolio and the category pages. Contacts and Prices end instead with
  the same three centred links (`src/components/ClosingLinks/`), then the
  footer.
- Mobile first. The laptop layout is in the `@media (min-width: 1024px)`
  blocks at the bottom of each `.module.css`; the tablet range (768 to
  1023 px) is still not refined.
- Never split words at the end of a line (no hyphenation anywhere; set
  once on `body` in `globals.css`), and never leave one word alone on the
  last line (`text-wrap: pretty` on `body`; short centred texts use
  `balance`; where neither can help, join the last words with a
  non-breaking space). The review quotes have hand-picked lines for phone
  and laptop, shorter and longer alternating (`phone`/`laptop` in
  `Reviews.tsx`): re-choose them if a quote changes. The quotes use
  `text-wrap: wrap`, not `pretty`: Safari's `pretty` re-breaks hand-picked
  lines (it left "that felt" alone, December 2026). Check line breaks in
  Safari's engine (WebKit) too, not only in Chrome: they can differ. Long texts are justified only where
  Elisa asked (About, FAQ answers, Privacy & Legal).
- Keep `alt` text on images and the reduced-motion behaviour.

## Content

- Swappable images are in `public/photos/` and are picked up by
  file name; see the README there. Category pages show
  `<category>-NN.(jpg|png|webp)` in number order.
- Link previews (OG images, December 2026): each page can have its own
  preview picture, `public/photos/og-<page>.(jpg|png|webp)`, read at build
  time by `src/lib/ogImage.ts`. Page names: `home`, `portfolio`, `private`,
  `small-businesses`, `events`, `prices`, `contacts`, `privacy`. A page
  without its file uses the booking photo. Title and description come from
  the page's `metadata`. When Elisa says she wants to add or change "the OG
  images" or "the preview images", guide her step by step in plain words:
  1. Ask which page(s), and which photo for each. She can point to one already
     on the site (e.g. `events-12.jpg`) or give a file from her computer;
     look at it before using it.
  2. Prepare it yourself, don't ask her to: landscape, cropped to 1200 × 630
     (1.91:1) keeping the subject in the middle (WhatsApp and some apps cut
     it to a square in the centre), JPEG, sRGB, under about 300 KB, no
     location or camera data. On her Mac `sips` can crop and resize; check
     the result by opening it.
  3. Save it as `public/photos/og-<page>.jpg`, one file per page, then the
     usual workflow: branch, `npm run build`, pull request, merge.
  4. Once live, check the page's `og:image` tag on the real site. Tell her
     that apps keep the old preview for a while (WhatsApp up to a few days;
     Facebook's Sharing Debugger and LinkedIn's Post Inspector refresh it at
     once), so she shouldn't worry if the old one still shows.
- Texts sit at the top of each component or page, in constants such as
  `TEXT`, `REVIEWS`, `PRIVATE` and `FAQ`.
- Code comments are in Italian; match the surrounding style.

## Changed since HANDOVER.md was written (October 2026)

Trust the code where the handover differs:
- The categories are **Private People**, **Small Businesses** and
  **Companies & Events** everywhere (covers, page titles, Prices, both
  forms). The addresses are still `/portfolio/private` and
  `/portfolio/events`, so the photos are still `private-NN` and
  `events-NN`.
- The three covers are Elisa's finished graphics (4:5 `.webp` in
  `public/images/portfolio/`); no more cat photos there. The booking photo
  is Elisa's (`public/images/booking.jpg`, 3:2, `PHOTO` in `Booking.tsx`):
  a 16:9 window on the phone, a wide band on the laptop, and the whole
  photo slides through as you scroll. Above the photo a little extra
  space (24 px phone, 48 px laptop) in the colour of the section before
  (`after="beige"` on Home), and the footer is attached right
  under it. The box is horizontal on both (small on the
  phone, the question on two lines) and fades in only when the window is
  almost fully in view, at the bottom of the page. A replacement should be horizontal,
  at least about 2000 px wide (2400 to 2560 is better), with a quiet centre
  where the box sits.
- Category pages: a description under the title (`description` in
  `src/lib/portfolioCategories.ts`), a magazine-style photo layout chosen
  from each photo's shape (`src/components/Gallery/`), a cream full-screen
  view with an Info button (details from an optional `.txt` file with the
  photo's name; see the README in `public/photos/`; a `Title:` line is
  shown in Tangerine above the details; Private People have Title, Name and
  Session; Small Businesses Title, Client, Place, Focus and, on a few, one
  short line the photo can't show; Elisa's choice, December 2026; in those
  lines `|` marks where a new line may start, so it only breaks between
  phrases, e.g. "Known for their brownies, | they had just started |
  baking cookies.", checked in Chrome and WebKit; Companies & Events have a title too
  (Elisa's choice, December 2026: the same in every category), except the
  AUTO1 office portraits (Client / Session, "not official enough"
  with a title), and no names of the people in the photos (Elisa's choice,
  24 December 2026; only Rector Popiel, a public figure, stays), then Event / Host or Client / Place, a date only on
  specific events, and a short line about the event on every photo of that
  event (Elisa's choice, 24 December 2026: a visitor may open only the
  fourth photo), followed on a few by a line about that photo; when the Info doesn't fit, as on landscape photos on
  the phone, the blurred photo grows taller, `stretch` in `Gallery.tsx`), and
  hand-drawn arrows to the previous/next category with "Back to home"
  underneath (`src/components/CategoryNav/`).
- Real category photos since 27 October 2026 (21 Private People, 9 Small
  Businesses, 64 Companies & Events, 1600 px, sRGB, no metadata), in an
  order chosen to mix shapes and sessions. The Home slideshow is no longer
  its own files: it shows every landscape category photo, interleaved by
  category (`src/lib/heroSlides.ts`), starting from the ceremony photo
  `events-22.jpg` (`FIRST_SLIDE`, Elisa's choice, December 2026), and only keeps the previous, current
  and next photo in the page. It remembers where it was (in memory, and in
  sessionStorage for reloads): coming back to Home it continues with the
  next photo instead of starting over. Hero photos 2 and 3 are Elisa's choice
  (`public/images/hero/photo-2.jpg` from Small Businesses _DSC2886 cropped
  2:3, `photo-3.jpg` from Private People _DSC8910). All four review photos
  are real: 400 px squares cropped on the face, the faces about the same
  size in the circle.
- The price-guide email (December 2026) follows the site and carries the
  price list itself (no PDF, no big photo, no button, no beige band):
  packages, add-ons and travel for each category (Small Businesses also the
  consultation, team portraits and the Seasonal Formula), never "What I
  need from you" or the terms (those go in a later booking email). Texts in
  `src/lib/priceGuideEmail.ts`, layout in `src/lib/emailTemplate.ts`
  (tables and inline styles only, Georgia as the fallback font), all
  prices in `src/lib/prices.ts` (packages shared with the Prices page), pictures
  in `public/images/email/` sent inside the email (cid): Instagram and
  website icons top right above the line, script words in Tangerine on a
  solid background (redraw at double size and update the widths if they
  change; the three titles share one frame, same height and baseline). No
  word alone on the last line (`tidy()`). Companies & Events is on hold: Elisa will change its form and
  answer with her own quote. Preview locally at
  `/api/price-guide/preview?category=…&name=…`.
- The quote email (December 2026) for Companies & Events requests: the
  form sends Elisa the details and the client a confirmation (the wording
  also fits work that isn't an event, such as team or LinkedIn photos;
  budget and the number of people are required, location and how long are
  optional: Elisa's choice, 24 December 2026); then
  Elisa decides the price and tells Claude, and Claude fills in the fixed
  template (`src/lib/quoteEmail.ts`, same design as the price guides:
  "Your quote", an espresso box with the price, "What's included", optional
  add-ons). One JSON file per client in `quotes/` (git-ignored: names and
  emails never go on GitHub), with the fields of `Quote`; preview locally at
  `/api/quote/preview?file=<name>` (no file = the made-up sample) and show
  Elisa before anything is sent. Sending needs her yes every time, and the
  Resend key is not on her Mac yet (only on Vercel).
- Every page has a back-to-top button. All arrows are the same hand-drawn
  one (`src/components/HandArrow/`).
- "A little about me" was removed from About at Elisa's request; don't add
  it back. There is no separate About page: Home has the whole About band
  (greeting, signature on the photo) with the first two paragraphs of
  `TEXT` and the rest behind "Read more" (`ReadMore.tsx`, opens in place),
  spaced as before the About page existed; no About in the menu (Home,
  Portfolio, Prices, Contacts). The FAQ title is Spectral, not Tangerine. Form
  placeholders are upright Spectral 200.
- Laptop version (from 1024 px): menu links in a row in the header (the
  three categories drop down under Portfolio on hover); the
  hero across the full width in three columns (vertical title at the bottom
  left, photo 2 with photo 3 overlapping and the sentence under it, the
  slideshow as the biggest photo) over a thin espresso line with
  "Photographer based in Belgium" and a "View my portfolio" link (on the
  phone a lighter version since December 2026: only the link with the arrow,
  smaller and not underlined, just above a short line on the right, from
  photo 3's left edge to the espresso block's right edge); About with the greeting centred above, the photo left (the
  signature rising beside the greeting) and the text right, centred on the
  photo while closed and rising to its top edge when opened; covers and price packages three in a row (price boxes: the same space above and below on phone and laptop, names, hours and sentence on the same lines across the row; covers blur lightly and
  show "VIEW" in the middle on hover); the price-guide form's three fields
  in a row, like the Contacts form in two columns; category photos placed loosely across the page
  (`src/components/Gallery/collage.ts`, Elisa's choice, December 2026: she
  disliked perfect columns with the same spacing everywhere, and likes the
  photos all the same size): every photo has the same area (on Companies &
  Events a vertical photo is as tall as a horizontal one is wide), in three
  soft lanes (four when most photos are vertical) where each photo leans
  left or right and the gaps below vary from 24 to 59 px; the rarer shape is
  spread evenly through the page, not in pairs; the full-screen ‹ › follow
  the order on screen (never taller than about 80% of the screen), with
  "Info" to the right of the full-screen photo; the booking photo as wide as
  the page with a horizontal box.
