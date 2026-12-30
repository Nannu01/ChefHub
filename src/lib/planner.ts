import { nutrition, recipeTags, type Lookup, type Nutrition, type Recipe } from '../data/recipes';
import { isPerishable, isStaple } from '../data/ingredients';
import { portionCost, priceOf, type PriceCtx } from './prices';
import { monthOf, recipeSeason } from '../data/season';
import { addDays, diffDays, weekday } from './dates';
import { MEAL_SHARE, targets } from './nutrition';
import type { Cuisine, Ingredient, MealType, PantryLot, PriceInfo, Profile, Slot } from './types';

export const KID_PORTION = 0.6;
const ORDER: Record<MealType, number> = { B: 0, P: 1, C: 2 };
/** Se manca pochissimo non ha senso comprare un'altra confezione */
const STRETCH = 0.18;
/** Sotto questa quota della confezione un avanzo non conta */
const CRUMB = 0.06;
const FREEZER_DAYS = 60;

export const sortSlots = (s: Slot[]) => [...s].sort((a, b) => a.date.localeCompare(b.date) || ORDER[a.meal] - ORDER[b.meal]);
export const portions = (p: Profile, factor: number) => p.adults * factor + p.kids * KID_PORTION;
export const canFreeze = (i: Ingredient) =>
  i.dept === 'C' || FREEZE.has(i.id);
const FREEZE = new Set(('orata salmone tonno_fresco spada trota alici pane pancarre pane_pita piadina tortillas panini_burger baguette ciabatta focaccia pane_segale naan ' +
  'peperoncino_fresco zenzero').split(' '));

// ───────────────────────── Simulazione della settimana ─────────────────────────

interface Lot { qty: number; opened: string | null; bought: string; frozen?: boolean; fromPantry?: boolean; /** all'inizio era già scaduta: non si può più congelare */ gone?: boolean }

export interface Leftover { id: string; qty: number; opened: string; by: string; value: number; freeze: boolean }
export interface ShopItem {
  id: string; packs: number; need: number; have: number; price: PriceInfo; total: number;
  uses: { date: string; meal: MealType; recipeId: string }[];
  /** da chiuso non arriva al primo utilizzo: meglio comprarlo da questa data */
  buyFrom?: string;
  freeze?: boolean;
}
/** Ciò che il piano usa e che in casa c'è già: non finisce nella lista */
export interface AtHome { id: string; qty: number; opened: string | null; frozen?: boolean }
export interface Reuse { id: string; opened: string; finishes: boolean }
export interface SimResult {
  shop: ShopItem[]; staples: string[]; cost: number;
  leftovers: Leftover[]; wasteValue: number;
  /** avanzi già aperti in casa che il piano non riesce a salvare */
  missed: number;
  /** giorni di attesa complessivi tra apertura e riutilizzo dei freschi */
  gap: number;
  /** valore di ciò che resta in casa e si conserva */
  stockValue: number;
  /** per ogni pasto: confezioni già aperte che va a usare */
  reuse: Reuse[][];
  final: PantryLot[];
  atHome: AtHome[];
}

const expiry = (i: Ingredient, l: Lot) =>
  l.frozen ? addDays(l.bought, FREEZER_DAYS) : l.opened ? addDays(l.opened, i.open) : addDays(l.bought, i.sealed);

export function lotExpiry(i: Ingredient, l: PantryLot) {
  return expiry(i, l);
}

export interface SimInput { profile: Profile; pantry: PantryLot[]; prices: PriceCtx; look: Lookup; recipe: (id: string) => Recipe | undefined; shopDate: string }

/** Per pochi grammi non si apre una confezione nuova: ci si arrangia con quello che c'è */
const enough = (need: number, total: number, l: { qty: number; opened: string | null }) => !l.opened && need <= STRETCH * Math.min(l.qty, total);

export function simulate(slotsIn: Slot[], inp: SimInput): SimResult {
  const { look, profile } = inp;
  const slots = sortSlots(slotsIn);
  const inv = new Map<string, Lot[]>();
  for (const l of inp.pantry) {
    if (!inv.has(l.id)) inv.set(l.id, []);
    const i = look(l.id);
    inv.get(l.id)!.push({ qty: l.qty, opened: l.opened, bought: l.bought, frozen: l.frozen, fromPantry: true, gone: !!i && expiry(i, l) < inp.shopDate });
  }
  const shop = new Map<string, ShopItem>();
  const staples = new Set<string>();
  const cache = new Map<string, PriceInfo>();
  const price = (i: Ingredient) => { let p = cache.get(i.id); if (!p) cache.set(i.id, (p = priceOf(i, inp.prices))); return p; };
  let gap = 0;
  const atHome = new Map<string, AtHome>();
  const reuse: Reuse[][] = [];

  for (const s of slots) {
    const r = inp.recipe(s.recipeId);
    const here: Reuse[] = [];
    reuse.push(here);
    if (!r) continue;
    const n = portions(profile, s.factor);
    for (const x of r.ings) {
      const i = look(x.id);
      if (!i) continue;
      if (isStaple(i)) { staples.add(i.id); continue; }
      let need = x.qty * n;
      const total = need;
      const lots = inv.get(i.id) ?? [];
      if (!inv.has(i.id)) inv.set(i.id, lots);
      // prima ciò che è già aperto e scade prima
      lots.sort((a, b) => Number(!a.opened) - Number(!b.opened) || expiry(i, a).localeCompare(expiry(i, b)));
      for (const l of lots) {
        if (need <= total * 0.001) break;
        if (l.qty <= 0) continue;
        if (enough(need, total, l)) break;
        if (expiry(i, l) < s.date) {
          if (!canFreeze(i) || l.gone) continue;
          l.frozen = true;
          const it = shop.get(i.id); if (it) it.freeze = true;
        }
        const wasOpen = l.opened;
        const use = Math.min(l.qty, need);
        l.qty -= use; need -= use;
        if (l.fromPantry) { const h = atHome.get(i.id); if (h) h.qty += use; else atHome.set(i.id, { id: i.id, qty: use, opened: wasOpen, frozen: l.frozen }); }
        if (wasOpen && (wasOpen < s.date || l.fromPantry)) {
          if (isPerishable(i)) gap += diffDays(wasOpen, s.date);
          here.push({ id: i.id, opened: wasOpen, finishes: l.qty <= CRUMB * price(i).pack });
        }
        if (l.qty > 0 && !l.opened) l.opened = s.date;
      }
      const use = { date: s.date, meal: s.meal, recipeId: r.id };
      const p = price(i);
      let it = shop.get(i.id);
      if (it) { it.need += total; it.uses.push(use); }
      if (need > Math.min(STRETCH * p.pack, STRETCH * total)) {
        const packs = Math.max(1, Math.ceil((need - STRETCH * p.pack) / p.pack));
        if (!it) {
          it = { id: i.id, packs: 0, need: total, have: total - need, price: p, total: 0, uses: [use] };
          shop.set(i.id, it);
          if (addDays(inp.shopDate, i.sealed) < s.date) {
            if (canFreeze(i)) it.freeze = true; else it.buyFrom = addDays(s.date, -i.sealed);
          }
        }
        it.packs += packs;
        it.total = it.packs * p.price;
        const rest = packs * p.pack - need;
        const bought = it.buyFrom && it.buyFrom > inp.shopDate ? it.buyFrom : inp.shopDate;
        if (rest > 0) lots.push({ qty: rest, opened: s.date, bought });
      }
    }
  }

  const end = slots.length ? slots[slots.length - 1].date : inp.shopDate;
  const leftovers: Leftover[] = [];
  const final: PantryLot[] = [];
  let wasteValue = 0, stockValue = 0, missed = 0, k = 0;
  for (const [id, lots] of inv) {
    const i = look(id)!;
    if (!i) continue;
    const p = price(i);
    for (const l of lots) {
      if (l.qty <= CRUMB * p.pack) continue;
      const value = (l.qty / p.pack) * p.price;
      const by = expiry(i, l);
      if (l.opened && isPerishable(i) && !l.frozen) {
        const freeze = canFreeze(i);
        leftovers.push({ id, qty: l.qty, opened: l.opened, by, value, freeze });
        wasteValue += value * (freeze ? 0.2 : 1);
        if (l.fromPantry) missed += value;
      } else if (by < end) wasteValue += value; else stockValue += value;
      final.push({ uid: `sim${k++}`, id, qty: l.qty, opened: l.opened, bought: l.bought, ...(l.frozen && { frozen: true }) });
    }
  }
  const items = [...shop.values()];
  return {
    shop: items, staples: [...staples], cost: items.reduce((t, x) => t + x.total, 0),
    leftovers: leftovers.sort((a, b) => a.by.localeCompare(b.by)), wasteValue, missed, gap, stockValue, reuse, final, atHome: [...atHome.values()],
  };
}

// ───────────────────────── Filtri: dieta, allergie, gusti, tempo ─────────────────────────

const MEAT = ['carne'], FISH = ['pesce', 'crostacei'];
export const ALLERGENS: { id: string; name: string; emoji: string }[] = [
  { id: 'glutine', name: 'Glutine', emoji: '🌾' }, { id: 'latticini', name: 'Latticini', emoji: '🧀' }, { id: 'uova', name: 'Uova', emoji: '🥚' },
  { id: 'pesce', name: 'Pesce', emoji: '🐟' }, { id: 'crostacei', name: 'Crostacei e molluschi', emoji: '🦐' }, { id: 'guscio', name: 'Frutta a guscio', emoji: '🌰' },
  { id: 'arachidi', name: 'Arachidi', emoji: '🥜' }, { id: 'soia', name: 'Soia', emoji: '🫘' }, { id: 'sesamo', name: 'Sesamo', emoji: '🥯' },
  { id: 'sedano', name: 'Sedano', emoji: '🥬' }, { id: 'senape', name: 'Senape', emoji: '🌭' }, { id: 'solfiti', name: 'Solfiti (vino, aceto)', emoji: '🍷' },
];
export const DISLIKES: { id: string; name: string; emoji: string; tags: string[] }[] = [
  { id: 'funghi', name: 'Funghi', emoji: '🍄', tags: ['funghi'] }, { id: 'olive', name: 'Olive', emoji: '🫒', tags: ['olive'] },
  { id: 'piccante', name: 'Cibo piccante', emoji: '🌶️', tags: ['piccante'] }, { id: 'melanzana', name: 'Melanzana', emoji: '🍆', tags: ['melanzana'] },
  { id: 'pomodoro', name: 'Pomodori freschi', emoji: '🍅', tags: ['pomodoro'] }, { id: 'peperoni', name: 'Peperoni', emoji: '🫑', tags: ['peperoni'] },
  { id: 'avocado', name: 'Avocado', emoji: '🥑', tags: ['avocado'] }, { id: 'legumi', name: 'Legumi', emoji: '🫘', tags: ['legumi'] },
  { id: 'cocco', name: 'Cocco', emoji: '🥥', tags: ['cocco'] }, { id: 'formaggio', name: 'Formaggio', emoji: '🧀', tags: ['formaggio'] },
  { id: 'mare', name: 'Pesce e frutti di mare', emoji: '🐟', tags: ['pesce', 'crostacei'] }, { id: 'maiale', name: 'Maiale', emoji: '🥓', tags: ['maiale'] },
  { id: 'manzo', name: 'Manzo', emoji: '🥩', tags: ['manzo'] }, { id: 'pollo', name: 'Pollo e tacchino', emoji: '🍗', tags: ['pollo'] },
  { id: 'agnello', name: 'Agnello', emoji: '🐑', tags: ['agnello'] }, { id: 'uova', name: 'Uova', emoji: '🥚', tags: ['uova'] },
  { id: 'crostacei', name: 'Gamberi, cozze, calamari', emoji: '🦐', tags: ['crostacei'] }, { id: 'tofu', name: 'Tofu e simili', emoji: '🧈', tags: ['tofu'] },
];

export function fits(r: Recipe, p: Profile, look: Lookup, opts: { time?: boolean } = {}): boolean {
  const t = recipeTags(r, look);
  const has = (xs: string[]) => xs.some((x) => t.has(x));
  if (p.diet !== 'tutto' && has(MEAT)) return false;
  if ((p.diet === 'vegetariana' || p.diet === 'vegana') && has(FISH)) return false;
  if (p.diet === 'vegana' && t.has('animale')) return false;
  if (has(p.allergies)) return false;
  // ingrediente sconosciuto: con allergie o diete non possiamo garantire nulla
  if ((p.allergies.length || p.diet !== 'tutto') && r.ings.some((x) => !look(x.id) || look(x.id)!.custom)) return false;
  if (DISLIKES.some((d) => p.dislikes.includes(d.id) && has(d.tags))) return false;
  if (r.tools.some((x) => !p.tools.includes(x))) return false;
  if (opts.time !== false && r.time > p.maxTime) return false;
  return true;
}

// ───────────────────────── Ottimizzazione ─────────────────────────

export interface PlanCtx extends SimInput { pool: Recipe[]; favorites: string[]; /** ricette della settimana precedente */ recent?: string[] }

const round05 = (n: number) => Math.round(n * 20) / 20;
export function factorFor(r: Recipe, meal: MealType, kcalDay: number, look: Lookup, cache?: Map<string, Nutrition>) {
  let n = cache?.get(r.id);
  if (!n) { n = nutrition(r, look); cache?.set(r.id, n); }
  if (n.partial || n.kcal < 50) return 1;
  return Math.min(1.8, Math.max(0.65, round05((kcalDay * MEAL_SHARE[meal]) / n.kcal)));
}

const MAIN = ['pollo', 'manzo', 'maiale', 'agnello', 'pesce', 'crostacei', 'legumi'];
const PASTA = new Set('spaghetti penne pasta_int gnocchi lasagne tortellini tagliatelle orecchiette fregola ravioli tagliatelle_fresche'.split(' '));

/** Premia ciò che è di stagione, scoraggia ciò che costerebbe caro o arriverebbe da lontano */
const seasonScore = (r: Recipe, month: number) => { const x = recipeSeason(r, month); return x.out * 2.2 - Math.min(2, x.best) * 0.5; };

const RICE = new Set('riso basmati riso_int riso_venere riso_insalate riso_sushi'.split(' '));
const BREAD = new Set('pane pancarre pane_pita piadina tortillas panini_burger baguette ciabatta focaccia pane_segale naan pasta_pizza taco_shell friselle'.split(' '));
const baseOf = (r: Recipe) => { const has = (s: Set<string>) => r.ings.some((x) => s.has(x.id)); return has(PASTA) ? 'pasta' : has(RICE) ? 'riso' : has(BREAD) ? 'pane' : 'altro'; };
/** Ingredienti dal gusto riconoscibile: ripeterli tre volte in una settimana si nota */
const NEUTRAL = new Set('parmigiano latte burro panna uova yogurt yogurt_greco pecorino grana'.split(' '));
const STRONG = new WeakMap<Recipe, string[]>();
function strong(r: Recipe, look: Lookup) {
  let x = STRONG.get(r);
  if (!x) STRONG.set(r, (x = r.ings.filter((q) => { const i = look(q.id); return i && (i.dept === 'L' || i.dept === 'S' || i.dept === 'P' || i.dept === 'C') && !NEUTRAL.has(q.id); }).map((q) => q.id)));
  return x;
}

export function makeScorer(ctx: PlanCtx, month = monthOf(ctx.shopDate)) {
  const tg = targets(ctx.profile);
  const nut = new Map<string, Nutrition>();
  const info = new Map<string, { main: string[]; base: string; pasta: boolean; red: boolean; season: number }>();
  for (const r of ctx.pool) {
    nut.set(r.id, nutrition(r, ctx.look));
    const t = recipeTags(r, ctx.look);
    const main = MAIN.filter((m) => t.has(m));
    // senza carne, pesce o legumi il protagonista è il formaggio, o l'uovo
    if (!main.length) main.push(t.has('formaggio') ? 'formaggio' : t.has('uova') ? 'uova' : 'verdure');
    info.set(r.id, { main, base: baseOf(r), pasta: r.ings.some((x) => PASTA.has(x.id)), red: t.has('manzo') || t.has('maiale') || t.has('agnello'), season: seasonScore(r, month) });
  }
  const byId = new Map(ctx.pool.map((r) => [r.id, r]));
  const plant = ctx.profile.diet === 'vegana' || ctx.profile.diet === 'vegetariana';
  const liked = Object.values(ctx.profile.cuisines).some((v) => v);

  const evaluate = (slots: Slot[]): { s: number; sim: SimResult } => {
    const sim = simulate(slots, ctx);
    let s = sim.cost * 0.25 + Math.max(0, sim.cost - ctx.profile.budget) * 7;
    s += sim.wasteValue * 5 + sim.missed * 10 + sim.leftovers.filter((l) => !l.freeze).length * 1.2 + sim.gap * 0.3 + sim.stockValue * 0.12;
    const days = new Map<string, Slot[]>();
    const count = new Map<string, number>(), world = new Map<Cuisine, number>();
    const kinds = new Map<string, number>(), key = new Map<string, number>();
    let main = 0;
    for (const x of slots) {
      if (!days.has(x.date)) days.set(x.date, []);
      days.get(x.date)!.push(x);
      const c = (count.get(x.recipeId) ?? 0) + 1;
      count.set(x.recipeId, c);
      if (c > 1) s += x.meal === 'B' ? (c > 2 ? 5 : 1) : c > 2 ? 32 : 16;
      const r = byId.get(x.recipeId);
      if (!r) continue;
      if (ctx.favorites.includes(r.id)) s -= 2;
      if (ctx.recent?.includes(r.id) && x.meal !== 'B') s += 4;
      s += info.get(r.id)!.season;
      if (x.meal !== 'B') {
        main++;
        world.set(r.cuisine, (world.get(r.cuisine) ?? 0) + 1);
        const f = info.get(r.id)!;
        for (const k of [...f.main, 'b:' + f.base]) kinds.set(k, (kinds.get(k) ?? 0) + 1);
        for (const k of strong(r, ctx.look)) key.set(k, (key.get(k) ?? 0) + 1);
        const v = ctx.profile.cuisines[r.cuisine];
        if (v === false) s += 14; else if (liked && v) s -= 1.5;
        if (weekday(x.date) < 5 && ctx.profile.blockers.some((b) => b === 'tempo' || b === 'stanchezza')) s += Math.max(0, r.time - 25) * 0.08;
      }
    }
    // una settimana tutta cinese stanca: l'italiana invece può fare da filo conduttore
    if (main > 4) for (const [c, k] of world) s += Math.max(0, k - Math.ceil(main * (c === 'it' ? 0.65 : 0.4))) * 1.5;
    // anche il gorgonzola più buono, al terzo piatto di fila, stufa
    for (const [, k] of key) s += Math.max(0, k - 2) * 2.5;
    for (const [m, k] of kinds) s += Math.max(0, k - Math.ceil(main * (m === 'legumi' && plant ? 0.65 : m === 'formaggio' || m === 'b:riso' ? 0.25 : 0.36))) * 2.2;
    let red = 0, prev: string[] = [];
    for (const [, xs] of [...days].sort((a, b) => a[0].localeCompare(b[0]))) {
      let kcal = 0, prot = 0, share = 0, pasta = 0, partial = false;
      const mains: string[] = [];
      for (const x of xs) {
        const n = nut.get(x.recipeId), f = info.get(x.recipeId);
        if (!n || !f) continue;
        partial ||= n.partial;
        kcal += n.kcal * x.factor; prot += n.prot * x.factor; share += MEAL_SHARE[x.meal];
        if (f.pasta) pasta++;
        if (f.red) red++;
        for (const m of f.main) { if (mains.includes(m)) s += 2; if (prev.includes(m)) s += 0.8; mains.push(m); }
      }
      if (pasta > 1) s += 5;
      prev = mains;
      if (partial || !share) continue;
      s += (Math.abs(kcal - tg.kcal * share) / (tg.kcal * share)) * 22;
      const low = 1 - prot / (tg.prot * share);
      if (low > 0) s += low * (ctx.profile.goal === 'massa' ? 30 : ctx.profile.goal === 'dieta' ? 26 : 16);
    }
    return { s: s + Math.max(0, red - 4) * 2.5, sim };
  };
  return { evaluate, score: (slots: Slot[]) => evaluate(slots).s, tg, nut };
}

/** PRNG deterministico: utile per i test, la UI passa un seme casuale */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export interface GenInput { dates: string[]; keep: Slot[]; ctx: PlanCtx; seed?: number; iterations?: number }
export interface GenResult { slots: Slot[]; missing: MealType[] }

/** Il calcolo a piccoli passi: chi lo usa può lasciare respirare l'interfaccia fra uno e l'altro */
function* planSteps({ dates, keep, ctx, seed = Date.now(), iterations = 2600 }: GenInput): Generator<number, GenResult> {
  const rnd = rng(seed);
  const { evaluate, tg, nut } = makeScorer(ctx);
  const { profile, look } = ctx, month = monthOf(dates[0] ?? ctx.shopDate);
  const pools = {} as Record<MealType, Recipe[]>;
  const missing: MealType[] = [];
  for (const m of profile.meals) {
    pools[m] = ctx.pool.filter((r) => r.meals.includes(m) && fits(r, profile, look));
    const now = pools[m].filter((r) => r.user || recipeSeason(r, month).sold);
    if (now.length >= 12) pools[m] = now;
    // meglio una cena un po' più lunga che nessuna cena
    if (!pools[m].length) pools[m] = ctx.pool.filter((r) => r.meals.includes(m) && fits(r, profile, look, { time: false }));
    if (!pools[m].length) missing.push(m);
  }
  // i candidati migliori in testa: costo, proteine, stagione e gusti presi uno per uno, con un po' di caso per variare
  const heads = profile.adults + profile.kids * KID_PORTION, share = profile.meals.reduce((t, m) => t + MEAL_SHARE[m], 0);
  for (const m of profile.meals) {
    const purse = (profile.budget * MEAL_SHARE[m]) / Math.max(0.1, dates.length * heads * share), prot = tg.prot * MEAL_SHARE[m];
    const rank = new Map(pools[m].map((r) => {
      const f = factorFor(r, m, tg.kcal, look, nut), n = nut.get(r.id)!, v = profile.cuisines[r.cuisine];
      const lack = n.partial ? 0 : Math.max(0, 1 - (n.prot * f) / prot);
      return [r.id, Math.max(0, (portionCost(r.ings, ctx.prices) * f) / purse - 0.75) * 4 + lack * (profile.goal === 'mantenimento' ? 3 : 6) + seasonScore(r, month) * 0.5 + (v === false ? 4 : v ? -0.4 : 0) + rnd() * 2];
    }));
    pools[m] = [...pools[m]].sort((a, b) => rank.get(a.id)! - rank.get(b.id)!);
  }
  // per finire ciò che si apre serve sapere al volo quali ricette lo usano
  const using = new Map<string, Recipe[]>();
  for (const m of profile.meals) for (const r of pools[m]) for (const x of r.ings) {
    const i = look(x.id);
    if (!i || isStaple(i) || (!isPerishable(i) && !ctx.pantry.some((l) => l.id === i.id))) continue;
    const k = m + i.id;
    if (using.has(k)) using.get(k)!.push(r); else using.set(k, [r]);
  }
  const pick = (m: MealType) => pools[m][Math.floor(rnd() ** 2.2 * pools[m].length)];
  const mk = (date: string, meal: MealType, r: Recipe): Slot => ({ date, meal, recipeId: r.id, factor: factorFor(r, meal, tg.kcal, look, nut) });
  const fixed = keep.filter((k) => k.locked || k.cooked || k.skipped);
  const key = (s: { date: string; meal: MealType }) => s.date + s.meal;
  const taken = new Set(fixed.map(key));
  let cur: Slot[] = [];
  for (const date of dates) for (const meal of profile.meals) if (pools[meal].length && !taken.has(date + meal)) {
    let r = pick(meal);
    for (let k = 0; k < 12 && cur.some((c) => c.recipeId === r.id); k++) r = pick(meal);
    cur.push(mk(date, meal, r));
  }
  const live = fixed.filter((f) => !f.cooked && !f.skipped);
  const evalu = (s: Slot[]) => evaluate([...live, ...s]);
  if (!cur.length) return { slots: sortSlots(fixed), missing };
  let { s: curS, sim } = evalu(cur), best = cur, bestS = curS;
  for (let k = 0; k < iterations; k++) {
    if (k % 8 === 0) yield k / iterations;
    const T = 6 * Math.pow(0.02, k / iterations);
    const next = [...cur];
    let a = Math.floor(rnd() * next.length);
    const dice = rnd();
    if (dice < 0.3 && sim.leftovers.length) {
      // proposta mirata: dopo l'apertura metto un piatto che finisce l'avanzo
      const l = sim.leftovers[Math.floor(rnd() * sim.leftovers.length)];
      const ok = next.map((_, i) => i).filter((i) => next[i].date >= l.opened && next[i].date <= l.by && using.has(next[i].meal + l.id));
      if (!ok.length) continue;
      a = ok[Math.floor(rnd() * ok.length)];
      const rs = using.get(next[a].meal + l.id)!, r = rs[Math.floor(rnd() * rs.length)];
      if (r.id === next[a].recipeId) continue;
      next[a] = mk(next[a].date, next[a].meal, r);
    } else if (dice < 0.5 && next.length > 1) {
      // scambia due giorni: stessa spesa, ma i freschi aperti si finiscono prima
      const same = next.map((s, i) => i).filter((i) => i !== a && next[i].meal === next[a].meal);
      if (!same.length) continue;
      const b = same[Math.floor(rnd() * same.length)];
      [next[a], next[b]] = [{ ...next[b], date: next[a].date }, { ...next[a], date: next[b].date }];
    } else next[a] = mk(next[a].date, next[a].meal, pick(next[a].meal));
    const e = evalu(next);
    if (e.s < curS || rnd() < Math.exp((curS - e.s) / T)) { cur = next; curS = e.s; sim = e.sim; if (e.s < bestS) { best = next; bestS = e.s; } }
  }
  return { slots: sortSlots([...fixed, ...best]), missing };
}
export function generate(x: GenInput): GenResult {
  const it = planSteps(x);
  for (;;) { const n = it.next(); if (n.done) return n.value; }
}
/** Come generate, ma restituisce il controllo ogni pochi millisecondi: le animazioni restano fluide */
export async function generateSmooth(x: GenInput, onProgress?: (p: number) => void): Promise<GenResult> {
  const it = planSteps(x);
  for (;;) {
    const t = performance.now();
    let n = it.next();
    while (!n.done && performance.now() - t < 11) n = it.next();
    if (n.done) return n.value;
    onProgress?.(n.value);
    await new Promise((ok) => setTimeout(ok, 0));
  }
}

export interface Alternative { recipe: Recipe; factor: number; delta: number; saves: string[] }
/** Alternative per un pasto, ordinate per quanto bene si incastrano nella settimana */
export function alternatives(slots: Slot[], target: Slot, ctx: PlanCtx, max = 12): Alternative[] {
  const { score, tg, nut } = makeScorer(ctx);
  const live = slots.filter((s) => !s.cooked);
  const others = live.filter((s) => !(s.date === target.date && s.meal === target.meal));
  const base = simulate(live, ctx).cost;
  const used = new Set(others.filter((s) => s.meal !== 'B').map((s) => s.recipeId));
  const month = monthOf(target.date), rest = simulate(others, ctx);
  const around = new Set([...rest.leftovers, ...ctx.pantry.filter((l) => l.opened)].map((l) => l.id)), have = new Set(rest.shop.map((x) => x.id));
  // prima una scrematura veloce, poi la simulazione completa solo sulle migliori
  const quick = (r: Recipe) => {
    const xs = r.ings.filter((x) => { const i = ctx.look(x.id); return i && !isStaple(i); });
    const c = ctx.profile.cuisines[r.cuisine];
    return xs.filter((x) => around.has(x.id)).length * -4 + xs.filter((x) => !have.has(x.id) && !around.has(x.id)).length + Math.abs(factorFor(r, target.meal, tg.kcal, ctx.look, nut) - 1) * 4
      + recipeSeason(r, month).out * 2 + (c === false ? 6 : c ? -1 : 0) + (ctx.favorites.includes(r.id) ? -3 : 0);
  };
  return ctx.pool
    .filter((r) => r.id !== target.recipeId && r.meals.includes(target.meal) && !used.has(r.id) && fits(r, ctx.profile, ctx.look, { time: false }) && (r.user || recipeSeason(r, month).sold))
    .map((r) => ({ r, q: quick(r) })).sort((a, b) => a.q - b.q).slice(0, 220)
    .map(({ r: recipe }) => {
      const slot: Slot = { ...target, recipeId: recipe.id, factor: factorFor(recipe, target.meal, tg.kcal, ctx.look, nut) };
      return { recipe, slot, s: score([...others, slot]) };
    })
    .sort((a, b) => a.s - b.s).slice(0, max)
    .map(({ recipe, slot }) => {
      const all = sortSlots([...others, slot]);
      const sim = simulate(all, ctx);
      const at = all.findIndex((x) => x.date === slot.date && x.meal === slot.meal);
      return { recipe, factor: slot.factor, delta: sim.cost - base, saves: [...new Set(sim.reuse[at].filter((u) => isPerishable(ctx.look(u.id)!)).map((u) => u.id))] };
    });
}

// ───────────────────────── Ciò che resta in casa (tenuto d'occhio in automatico) ─────────────────────────

export interface Consumed { uid: string; qty: number; openedNow: boolean }
/** Toglie dalle confezioni di casa ciò che serve per una ricetta. Restituisce anche il necessario per annullare. */
export function consume(pantry: PantryLot[], r: Recipe, n: number, date: string, look: Lookup) {
  const lots = pantry.map((l) => ({ ...l }));
  const log: Consumed[] = [];
  const short: { id: string; qty: number }[] = [];
  for (const x of r.ings) {
    const i = look(x.id);
    if (!i || isStaple(i)) continue;
    let need = x.qty * n;
    const total = need;
    // ciò che è scaduto si usa solo se non c'è altro, come nella simulazione
    const old = (l: PantryLot) => !canFreeze(i) && lotExpiry(i, l) < date;
    const mine = lots.filter((l) => l.id === i.id && l.qty > 0)
      .sort((a, b) => Number(old(a)) - Number(old(b)) || Number(!a.opened) - Number(!b.opened) || lotExpiry(i, a).localeCompare(lotExpiry(i, b)));
    for (const l of mine) {
      if (need <= 0 || enough(need, total, l)) break;
      const use = Math.min(need, l.qty);
      l.qty -= use; need -= use;
      const openedNow = !l.opened && l.qty > 0;
      if (openedNow) l.opened = date;
      log.push({ uid: l.uid, qty: use, openedNow });
    }
    if (need > total * STRETCH) short.push({ id: i.id, qty: need });
  }
  return { pantry: lots, log, short };
}
export const unconsume = (pantry: PantryLot[], log: Consumed[]) =>
  pantry.map((l) => log.filter((c) => c.uid === l.uid).reduce((a, c) => ({ ...a, qty: a.qty + c.qty, opened: c.openedNow ? null : a.opened }), l));
