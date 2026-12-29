import { INGREDIENTS, type Ingredient } from '../data/ingredients';

/** Un ingrediente letto da un testo, già abbinato (se possibile) al database */
export interface ParsedIng { raw: string; name: string; qty: number | null; id: string | null }
export interface ParsedRecipe { name: string; servings: number; time: number; ings: ParsedIng[]; steps: string[]; image?: string; source?: string; /** true se manca qualcosa di essenziale */ weak: boolean }

export const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
/** Radice grezza: toglie la vocale finale, così "zucchina" = "zucchine" */
const stem = (w: string) => (w.length > 4 ? w.replace(/(ch|gh)([ie])$/, (m) => m[0]).replace(/[aeiou]$/, '') : w);
const STOP = new Set("di del della dello dei degli delle d' da a al alla in con e ed il lo la i gli le un una uno per tipo circa ca fresco fresca freschi fresche grande grandi piccolo piccola piccoli medie medio media maturo maturi biologico bio extra tritato tritata tagliato tagliata cubetti fette".split(' '));
const toks = (s: string) => norm(s).replace(/'/g, "' ").split(' ').filter((w) => w && !STOP.has(w)).map(stem);

const KEYS = INGREDIENTS.flatMap((i) => [i.name, ...i.aliases].map((a) => ({ id: i.id, t: toks(a) }))).filter((k) => k.t.length)
  .sort((a, b) => b.t.length - a.t.length || b.t.join('').length - a.t.join('').length);

/** Abbina un nome libero a un ingrediente noto: vince la corrispondenza più specifica */
export function matchIngredient(name: string): string | null {
  const t = toks(name);
  if (!t.length) return null;
  const set = new Set(t);
  const exact = KEYS.find((k) => k.t.length === set.size && k.t.every((w) => set.has(w)));
  if (exact) return exact.id;
  const hits = KEYS.filter((k) => k.t.every((w) => set.has(w)));
  if (!hits.length) return null;
  const top = hits.filter((h) => h.t.length === hits[0].t.length);
  // a parità di specificità conta la parola che compare prima: "pane e pomodoro" → pane
  return top.sort((a, b) => t.indexOf(a.t[0]) - t.indexOf(b.t[0]))[0].id;
}

/** Il nome commerciale nomina davvero l'ingrediente? */
export function mentions(productName: string, id: string): boolean {
  const t = new Set(toks(productName));
  return KEYS.some((k) => k.id === id && k.t.every((w) => t.has(w)));
}

const FRAC: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 0.333, '⅔': 0.667 };
const WORDS: Record<string, number> = { un: 1, uno: 1, una: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, mezzo: 0.5, mezza: 0.5 };
const UNITS: [RegExp, number, 'g' | 'ml'][] = [
  [/^(kg|chil[oi]|chilogramm[oi])$/, 1000, 'g'], [/^(g|gr|grammi|grammo)$/, 1, 'g'], [/^(hg|etto|etti)$/, 100, 'g'],
  [/^(l|lt|litro|litri)$/, 1000, 'ml'], [/^dl$/, 100, 'ml'], [/^cl$/, 10, 'ml'], [/^ml$/, 1, 'ml'],
  [/^(cucchiai|cucchiaio|tbsp)$/, 12, 'ml'], [/^(cucchiaini|cucchiaino|tsp)$/, 4, 'ml'],
  [/^(tazza|tazze|cup|cups)$/, 200, 'ml'], [/^(bicchiere|bicchieri)$/, 180, 'ml'], [/^(pizzico|pizzichi)$/, 0.5, 'g'],
  [/^(manciata|manciate)$/, 25, 'g'], [/^(mazzetto|mazzo|ciuffo|ciuffi)$/, 15, 'g'], [/^(foglia|foglie)$/, 0.5, 'g'], [/^(oz)$/, 28, 'g'], [/^(noce)$/, 10, 'g'],
];
const PIECE = /^(spicchio|spicchi|fetta|fette|pezzo|pezzi|pz|n|costa|coste|gambo|gambi|rametto|rametti|bustina|bustine|confezione|confezioni|scatola|scatole|vasetto|barattolo|lattina|rotolo)$/;
const PACKY = /^(bustina|bustine|confezione|confezioni|scatola|scatole|vasetto|barattolo|lattina|rotolo)$/;

const num = (s: string): number | null => {
  if (s in FRAC) return FRAC[s];
  if (s in WORDS) return WORDS[s];
  let m = s.match(/^(\d+)\/(\d+)$/); if (m) return +m[1] / +m[2];
  m = s.match(/^(\d+)([½¼¾⅓⅔])$/); if (m) return +m[1] + FRAC[m[2]];
  m = s.match(/^(\d+(?:[.,]\d+)?)(?:-(\d+(?:[.,]\d+)?))?$/);
  if (m) { const a = +m[1].replace(',', '.'); return m[2] ? (a + +m[2].replace(',', '.')) / 2 : a; }
  return null;
};

/** "200 g di spaghetti", "Spaghetti 200 g", "2 uova", "sale q.b." */
export function parseIngredient(line: string): ParsedIng {
  const raw = line.replace(/\s+/g, ' ').trim();
  let s = raw.replace(/^[-•*·▪️◦–✔️☑️🔸🔹]+\s*/u, '').replace(/\([^)]*\)/g, ' ').replace(/\b(q\.?\s?b\.?|quanto basta|a piacere)(?=\s|$|,)/gi, ' ')
    .replace(/(\d)\s*[–—]\s*(\d)/g, '$1-$2').replace(/(\d)\s+(?=[½¼¾⅓⅔])/g, '$1').replace(/(\d)(kg|gr?|ml|cl|dl|l|hg|cucchiai\w*)\b/gi, '$1 $2').replace(/\s+/g, ' ').trim();
  const w = s.split(' ');
  let qty: number | null = null, unit: 'g' | 'ml' | 'pz' | null = null, packy = false;
  const at = (() => { const n0 = num((w[0] ?? '').toLowerCase()); if (n0 != null) return 0; for (let k = w.length - 1; k > 0; k--) if (/\d|[½¼¾⅓⅔]/.test(w[k]) && num(w[k].toLowerCase()) != null) return k; return -1; })();
  if (at >= 0) {
    qty = num(w[at].toLowerCase());
    let used = 1;
    const u = (w[at + 1] ?? '').toLowerCase().replace(/\.$/, '');
    const hit = UNITS.find(([re]) => re.test(u));
    if (hit) { qty = qty! * hit[1]; unit = hit[2]; used = 2; } else if (PIECE.test(u)) { unit = 'pz'; packy = PACKY.test(u); used = 2; } else unit = 'pz';
    w.splice(at, used);
  }
  const name = w.join(' ').replace(/^(di|d'|del|della|dei|degli|delle)\s*/i, '').replace(/^d'/i, '').replace(/[,:;.\-]+$/, '').trim();
  const id = matchIngredient(name);
  const ing = id ? INGREDIENTS.find((i) => i.id === id)! : null;
  return { raw, name: name || raw, id, qty: qty == null ? null : ing ? convert(qty, unit!, ing, packy) : Math.round(qty * 10) / 10 };
}

function convert(q: number, unit: 'g' | 'ml' | 'pz', i: Ingredient, packy: boolean): number {
  let v = q;
  if (i.unit === 'pz') v = unit === 'pz' ? q : q / (i.gpp || 50);
  else if (unit === 'pz') v = packy ? q * i.pack : q * (i.gpp || Math.min(i.pack, 100));
  return Math.round(v * 100) / 100;
}

// ───────────────────────── Testo libero e didascalie social ─────────────────────────

const H_ING = /^\W*(ingredienti|ingredients|cosa ti serve|occorrente|dosi)\b/i;
const H_STEP = /^\W*(procedimento|preparazione|istruzioni|metodo|come si fa|come fare|method|instructions|directions|passaggi)\b/i;
const TIME = /\d+\s*(min\b|minuti|ore?\b|°)/i;
const looksIng = (l: string) => l.length < 70 && !TIME.test(l) && (/(^|\s)(\d|[½¼¾⅓⅔])/.test(l) || /q\.?\s?b\.?/i.test(l));

export function parseText(text: string): ParsedRecipe {
  const lines = text.replace(/\r/g, '').replace(/#[\p{L}\d_]+/gu, '').split('\n').map((l) => l.trim()).filter(Boolean);
  const servings = +(text.match(/(?:per|x)\s*(\d{1,2})\s*(?:persone|porzioni|pers\b|pp\b)/i)?.[1] ?? text.match(/(\d{1,2})\s*porzioni/i)?.[1] ?? 2);
  const tm = text.match(/(?:pront\w*\s+in|tempo|totale|in soli|⏱️?|⏰)[^\d\n]{0,24}(\d{1,3})\s*(?:min\b|minuti)/i);
  const ings: ParsedIng[] = [], steps: string[] = [];
  let name = '', mode: '' | 'i' | 's' = '';
  const addIngs = (l: string) => {
    const parts = l.split(/\s*[,;]\s+(?=\D*\d|\w)|\s+[•·▪️]\s*/u).filter((p) => p && p.length > 1);
    for (const p of parts.length > 1 && parts.every((x) => x.length < 45) ? parts : [l]) ings.push(parseIngredient(p));
  };
  for (const l of lines) {
    const mi = l.match(H_ING), ms = l.match(H_STEP);
    if (mi) { mode = 'i'; const rest = l.split(':').slice(1).join(':').trim(); if (rest && looksIng(rest)) addIngs(rest); continue; }
    if (ms) { mode = 's'; const rest = l.split(':').slice(1).join(':').trim(); if (rest) steps.push(rest); continue; }
    if (!name && !looksIng(l)) { name = l; continue; }
    if (mode === 'i') { if (l.length > 90 || TIME.test(l)) { mode = 's'; steps.push(l); } else addIngs(l); }
    else if (mode === 's') steps.push(l);
    else if (looksIng(l)) addIngs(l);
    else if (ings.length) steps.push(l);
  }
  const clean = steps.flatMap((s) => (s.length > 260 ? s.split(/(?<=[.!])\s+(?=[A-ZÈ])/) : [s])).map((s) => s.replace(/^\W*\d{1,2}[.)\-:]\s*/, '').trim()).filter((s) => s.length > 3);
  const title = (name.split(/[.!?\n|]/)[0] || 'Ricetta importata').replace(/[^\p{L}\p{N}\s'’,&()-]/gu, '').trim().slice(0, 70) || 'Ricetta importata';
  return { name: title, servings, time: tm ? Math.min(+tm[1], 240) : clean.length ? Math.min(240, 10 + clean.reduce((t, l) => t + +(l.match(/(\d{1,3})\s*(?:min\b|minuti)/i)?.[1] ?? 0), 0)) : 30, ings: ings.filter((i) => i.name.length < 60), steps: clean, weak: ings.length < 2 };
}

// ───────────────────────── Dati strutturati dei siti di ricette ─────────────────────────

const decode = (s: string) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&quot;/g, '"').replace(/&apos;|&rsquo;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&egrave;/g, 'è').replace(/&agrave;/g, 'à').replace(/&amp;/g, '&');
const strip = (s: unknown) => decode(String(s ?? '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/ ([.,;:!?])/g, '$1').trim();
export const isoMinutes = (s?: string) => { const m = s?.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/); return m ? +(m[1] ?? 0) * 1440 + +(m[2] ?? 0) * 60 + +(m[3] ?? 0) : 0; };

type J = Record<string, unknown>;
function findRecipe(x: unknown): J | null {
  if (Array.isArray(x)) { for (const y of x) { const r = findRecipe(y); if (r) return r; } return null; }
  if (!x || typeof x !== 'object') return null;
  const o = x as J;
  if ([o['@type']].flat().includes('Recipe')) return o;
  return findRecipe(o['@graph']) ?? findRecipe(o.mainEntity) ?? findRecipe(o.mainEntityOfPage);
}
const stepsOf = (x: unknown): string[] => {
  if (typeof x === 'string') { const t = strip(x); return t.length > 260 ? t.split(/(?<=[.!])\s+(?=[A-ZÈ])/) : [t]; }
  if (Array.isArray(x)) return x.flatMap(stepsOf);
  const o = (x ?? {}) as J;
  return o.itemListElement ? stepsOf(o.itemListElement) : o.text || o.name ? [strip(o.text ?? o.name)] : [];
};
const firstUrl = (x: unknown): string | undefined => (typeof x === 'string' ? x : Array.isArray(x) ? firstUrl(x[0]) : x ? firstUrl((x as J).url) : undefined);

export function parseHtml(html: string, source: string): ParsedRecipe | null {
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let j: unknown;
    try { j = JSON.parse(m[1].trim()); } catch { try { j = JSON.parse(m[1].replace(/[\u0000-\u001f]+/g, ' ').trim()); } catch { continue; } }
    const r = findRecipe(j);
    if (!r) continue;
    const ings = [r.recipeIngredient ?? r.ingredients ?? []].flat().map((s) => parseIngredient(strip(s))).filter((i) => i.name);
    if (!ings.length) continue;
    const y = String([r.recipeYield].flat()[0] ?? '').match(/\d+/);
    return {
      name: strip(r.name) || 'Ricetta importata', servings: y ? Math.min(Math.max(+y[0], 1), 24) : 4,
      time: isoMinutes(r.totalTime as string) || isoMinutes(r.prepTime as string) + isoMinutes(r.cookTime as string) || 30,
      ings, steps: stepsOf(r.recipeInstructions).filter(Boolean), image: firstUrl(r.image), source, weak: false,
    };
  }
  return null;
}
export const metaOf = (html: string, prop: string) => {
  const tag = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*>`, 'i'))?.[0];
  const c = tag?.match(/content="([^"]*)"/i)?.[1] ?? tag?.match(/content='([^']*)'/i)?.[1];
  return c ? decode(c) : undefined;
};
/** Testo leggibile di una pagina, da passare all'AI quando mancano i dati strutturati */
export const pageText = (html: string) => strip(html.replace(/<(script|style|nav|footer|header|svg|noscript)[\s\S]*?<\/\1>/gi, ' ')).slice(0, 14000);
