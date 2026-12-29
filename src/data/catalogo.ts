import { RAW_RECIPES } from './recipes.raw';
import FONTI from './fonti.json';
import type { Cuisine, MealType, Recipe, RecipeIng, Tool } from './recipes';

/**
 * Il ricettario sta in src/data/ricette/*.txt, tre righe per ricetta e una riga vuota tra una e l'altra:
 *   Nome|paese|pasti (B P C)|minuti|attrezzi (f a r m)|note (c classico, x creativo, a anticipo, b bambini, k comfort)|fonte
 *     fonte: chiave di fonti.json (w = Wikibooks Cookbook, CC BY-SA 4.0; p = Public Domain Recipes); vuota = scritta per ChefHub
 *   ingredienti per una porzione adulta: "id quantità", con le scorciatoie oN = olio N, sN = sale N, sp = sale 2 e pepe 0.2
 *   passaggi separati da " / ", con le frasi ricorrenti tra parentesi quadre
 */
const FILES = import.meta.glob('./ricette/*.txt', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

/** Paese → famiglia di cucina */
const FAMILY: Record<string, Cuisine> = {};
const fam = (c: Cuisine, xs: string) => xs.split(' ').forEach((x) => { FAMILY[x] = c; });
fam('it', 'it'); fam('mx', 'mx'); fam('in', 'in pk bd lk np');
fam('me', 'me gr es tr ma tn dz ly eg lb sy il ps jo ir iq hr pt cy al mt ge am ye');
fam('eu', 'eu fr de gb ie at ch be nl dk se no fi pl cz sk hu ro bg rs ua ru lt ee');
fam('am', 'am us ca br ar pe cl co ve ec cu jm do pr uy bo hn sv tt ht');
fam('as', 'as cn hk jp kr th vn id my sg ph tw kh la mm mn uz');
fam('mo', 'mo et sn gm ng gh ke za tz cv au nz');

export const MACRO: Record<string, string> = {
  pasta: 'Cuoci la pasta in abbondante acqua bollente salata e scolala al dente, tenendo da parte una tazza di acqua di cottura.',
  riso: 'Cuoci il riso in acqua bollente salata per il tempo indicato sulla confezione, poi scolalo.',
  basmati: 'Sciacqua il riso, mettilo in un pentolino con una volta e mezza il suo volume di acqua salata, copri e cuoci 12 minuti a fuoco basso. Spegni e lascialo riposare coperto.',
  couscous: 'Versa sul couscous lo stesso volume di acqua bollente salata, copri 5 minuti e sgranalo con una forchetta.',
  bulgur: 'Cuoci il bulgur in due volumi di acqua salata per 12 minuti, spegni e sgranalo.',
  quinoa: 'Sciacqua bene la quinoa e cuocila in due volumi di acqua salata per 15 minuti. Lasciala riposare coperta e sgranala.',
  farro: 'Cuoci il farro in acqua salata per circa 25 minuti e scolalo.',
  orzo: "Cuoci l'orzo in acqua salata per circa 30 minuti e scolalo.",
  noodles: 'Cuoci i noodles per il tempo indicato sulla confezione, scolali e sciacquali con acqua fredda.',
  brodo: 'Sciogli il dado in acqua bollente e tieni il brodo in caldo.',
  trito: "Trita finemente le verdure per il soffritto e falle appassire nell'olio per 8 minuti a fuoco dolce.",
  tosta: 'Unisci il riso e tostalo 2 minuti, mescolando, finché i chicchi sono caldi e lucidi.',
  cuociriso: 'Porta a cottura aggiungendo un mestolo di brodo caldo per volta, per circa 17 minuti.',
  manteca: 'Spegni, unisci burro e parmigiano e mescola con energia. Lascia riposare 1 minuto prima di servire.',
  legumi: 'Scola i legumi e sciacquali bene sotto l’acqua corrente.',
  salepepe: 'Assaggia, regola di sale e pepe e servi subito.',
  tofu: 'Tampona il tofu con carta da cucina, premendo per togliere l’acqua, e taglialo a cubetti.',
};
const MANUAL: Record<string, string> = { c: 'classico', x: 'creativo', a: 'anticipo', b: 'bambini', k: 'comfort' };

export const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

function ings(line: string): RecipeIng[] {
  return line.split(',').flatMap((x) => {
    const t = x.trim();
    if (t === 'sp') return [{ id: 'sale', qty: 2 }, { id: 'pepe', qty: 0.2 }];
    const short = /^([os])(\d+(?:\.\d+)?)$/.exec(t);
    if (short) return [{ id: short[1] === 'o' ? 'olio' : 'sale', qty: +short[2] }];
    const [id, q] = t.split(' ');
    return [{ id, qty: +q }];
  });
}
const steps = (line: string) => line.split(' / ')
  .map((s) => s.trim().replace(/\[F(\d+)\]/g, 'Accendi il forno a $1 °C.').replace(/\[(\w+)\]/g, (m, k) => MACRO[k] ?? m));

function parse(raw: string, v2: boolean): Recipe[] {
  return raw.trim().split(/\n\s*\n/).filter((b) => b.trim() && !b.startsWith('#')).map((b) => {
    const [head, i, s] = b.trim().split('\n');
    const h = head.split('|');
    const id = v2 ? slug(h[0]) : h.shift()!;
    const [name, from, meals, time, tools = '', note = '', src] = h;
    const font = (FONTI as Record<string, string[]>)[src];
    const oven = /\[F\d+\]|forno/.test(s ?? '') && !tools.includes('f') ? 'f' : '';
    return {
      id, name, cuisine: FAMILY[from], from: from in { me: 1, eu: 1, am: 1, as: 1, mo: 1 } ? undefined : from,
      meals: [...meals] as MealType[], time: +time, tools: [...tools, ...oven] as Tool[],
      tags: v2 ? [...note].map((n) => MANUAL[n] ?? '?' + n) : note ? note.split(',') : [],
      ings: ings(i), steps: steps(s ?? ''), photo: `ricette/${id}.webp`,
      ...(src && { source: font?.[1] ?? '?' + src, sourceName: font?.[0] }),
    };
  });
}

export const RECIPES: Recipe[] = [parse(RAW_RECIPES, false), ...Object.keys(FILES).sort().map((k) => parse(FILES[k], true))].flat();
