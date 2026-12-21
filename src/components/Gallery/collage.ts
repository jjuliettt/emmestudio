import type { CategoryPhoto } from "@/lib/categoryPhotos";

// ---------------------------------------------
// Portatile: tutte le foto della stessa grandezza, ma sparse sulla pagina,
// senza colonne né file (Elisa, dicembre 2026: le colonne erano "troppo
// perfette", con lo spazio sempre uguale; la grandezza invece le piace).
// Ogni foto ha una posizione e una larghezza in % della larghezza della
// galleria; anche le posizioni dall'alto sono in % della larghezza, così
// tutto si ingrandisce e rimpicciolisce insieme (vedi .collage nel CSS)
// ---------------------------------------------

export type Placed = { i: number; x: number; y: number; w: number; h: number };
export type Collage = { items: Placed[]; height: number };
export type Style = "gentle" | "free";

const ratioOf = (photo: CategoryPhoto) => photo.width / photo.height;
const isLandscape = (photo: CategoryPhoto) => ratioOf(photo) > 1.1;

// L'ordine sul portatile: le foto della forma più rara (le verticali su
// Companies & Events) distribuite in modo uniforme tra le altre, una ogni
// tante, invece che a coppie; le altre restano nel loro ordine
export function spreadOrder(photos: CategoryPhoto[]): number[] {
  const all = photos.map((_, i) => i);
  const land = all.filter((i) => isLandscape(photos[i]));
  const port = all.filter((i) => !isLandscape(photos[i]));
  const [few, many] = land.length < port.length ? [land, port] : [port, land];
  if (few.length === 0) return all;
  const slots = new Set(
    few.map((_, k) => Math.min(photos.length - 1, Math.round(((k + 0.5) * photos.length) / few.length))),
  );
  const order: number[] = [];
  let f = 0;
  let m = 0;
  for (let k = 0; k < photos.length; k++) {
    if ((slots.has(k) && f < few.length) || m >= many.length) order.push(few[f++]);
    else order.push(many[m++]);
  }
  return order;
}

// nessuna foto più alta di così (in % della larghezza): sul portatile resta
// sempre intera nello schermo
const MAX_H = 40;

// Tutte le foto con la stessa superficie: quella di una foto della forma
// più comune della pagina larga `width` (su Companies & Events
// un'orizzontale; una verticale 2:3 è allora larga due terzi e alta quanto
// l'orizzontale è larga). Mai più larga di `most`
function size(photo: CategoryPhoto, width: number, typical: number, most: number) {
  const r = ratioOf(photo);
  let w = Math.min(most, Math.sqrt(((width * width) / typical) * r));
  if (w / r > MAX_H) w = MAX_H * r;
  return { w, h: w / r };
}

// la foto più in alto possibile in quella posizione: sotto tutte quelle già
// messe che le stanno sopra, più lo spazio
function lowest(placed: Placed[], x: number, w: number, gh: number, gv: number) {
  let y = 0;
  for (const p of placed) {
    if (p.x < x + w + gh - 0.01 && x < p.x + p.w + gh - 0.01) y = Math.max(y, p.y + p.h + gv);
  }
  return y;
}

// Le impostazioni delle due prove: quanto posto in più c'è in ogni fila per
// spostare le foto (oggi nessuno: tre orizzontali al 32% sono a filo) e gli
// spazi tra una foto e quella sotto, sempre diversi
const SETTINGS: Record<Style, { slack: number; gaps: number[] }> = {
  // appena più piccole di oggi (circa 400 px su 430 a 1440 px di schermo):
  // si spostano fino a circa 85 px
  gentle: { slack: 6.4, gaps: [1.8, 2.8, 2.2, 3.8, 1.8, 3.2, 2.5, 4.4] },
  // un po' più piccole (circa 385 px): si spostano fino a circa 145 px
  free: { slack: 10.9, gaps: [1.8, 3.4, 2.4, 4.6, 2.0, 3.8, 2.8, 5.2] },
};

// spazio minimo tra due foto affiancate (24 px a 1440)
const GAP = 1.8;

// dove preferisce stare ogni foto nella sua parte di pagina (0 tutta a
// sinistra, 1 tutta a destra): sempre diverso da quella sopra, così le
// colonne non si formano
const LEAN = [
  [0, 0.75, 0.3, 1, 0.1, 0.6, 0.9, 0.35],
  [0.55, 0, 0.9, 0.3, 1, 0.15, 0.7, 0.45],
  [1, 0.35, 0.7, 0, 0.5, 0.95, 0.2, 0.65],
  [0.4, 1, 0.1, 0.8, 0.25, 0, 0.6, 0.9],
];

// la proporzione tipica (la mediana) delle foto di una forma
const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

// "Corsie" come le colonne di oggi, ma morbide: tre se almeno metà delle
// foto sono orizzontali, altrimenti quattro (le verticali di Private People
// riempiono la loro corsia). Ogni foto va nella corsia più corta e lì si
// sposta a destra o a sinistra (LEAN), nel posto più in alto che non tocca
// le foto vicine; gli spazi sotto cambiano sempre (gaps)
function scatter(photos: CategoryPhoto[], order: number[], style: Style): Collage {
  const { slack, gaps } = SETTINGS[style];
  const land = photos.filter(isLandscape).map(ratioOf);
  const port = photos.filter((photo) => !isLandscape(photo)).map(ratioOf);
  const lanes = land.length * 2 >= photos.length ? 3 : 4;
  const typical = median(lanes === 3 ? land : port);
  const width = (100 - slack - (lanes - 1) * GAP) / lanes;
  const bottoms = [0, 3.5, 1.5, 2.5].slice(0, lanes);
  const turns = bottoms.map(() => 0);
  const placed: Placed[] = [];
  order.forEach((i, k) => {
    // mai più larga della corsia: un'orizzontale tra tante verticali
    // (Private People) resta larga quanto la corsia, come oggi
    const { w, h } = size(photos[i], width, typical, width);
    const gv = gaps[k % gaps.length];
    const lane = bottoms.indexOf(Math.min(...bottoms));
    const from = lane * (width + GAP);
    const room = width + slack - w;
    const want = from + LEAN[lane][turns[lane]++ % LEAN[lane].length] * room;
    let best = { x: want, y: 0, score: Infinity };
    for (let x = from; x <= from + room + 0.001; x += 0.25) {
      const y = Math.max(bottoms[lane] + gv, lowest(placed, x, w, GAP, gv));
      const score = y + 0.25 * Math.abs(x - want);
      if (score < best.score) best = { x, y, score };
    }
    placed.push({ i, x: best.x, y: best.y, w, h });
    bottoms[lane] = best.y + h;
  });
  return { items: placed, height: Math.max(...placed.map((p) => p.y + p.h)) };
}

export function collage(photos: CategoryPhoto[], style: Style): Collage {
  const result = scatter(photos, spreadOrder(photos), style);
  // dall'alto in basso, come si guardano (anche per ‹ › e per il tasto Tab)
  result.items.sort((a, b) => a.y - b.y || a.x - b.x);
  return result;
}
