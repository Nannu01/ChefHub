import { nutrition, recipeTags, type Lookup, type Nutrition, type Recipe } from '../data/recipes';
import { isPerishable, isStaple } from '../data/ingredients';
import { priceOf, type PriceCtx } from './prices';
import { addDays, diffDays, weekday } from './dates';
import { MEAL_SHARE, targets } from './nutrition';
import type { Ingredient, MealType, PantryLot, PriceInfo, Profile, Slot } from './types';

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
  i.dept === 'C' || ['orata', 'salmone', 'pane', 'pancarre', 'pane_pita', 'piadina', 'tortillas'].includes(i.id);

// ───────────────────────── Simulazione della settimana ─────────────────────────

interface Lot { qty: number; opened: string | null; bought: string; frozen?: boolean; fromPantry?: boolean }

export interface Leftover { id: string; qty: number; opened: string; by: string; value: number; freeze: boolean }
export interface ShopItem {
  id: string; packs: number; need: number; have: number; price: PriceInfo; total: number;
  uses: { date: string; meal: MealType; recipeId: string }[];
  /** da chiuso non arriva al primo utilizzo: meglio comprarlo da questa data */
  buyFrom?: string;
  freeze?: boolean;
}
export interface Reuse { id: string; opened: string; finishes: boolean }
export interface SimResult {
  shop: ShopItem[]; staples: string[]; cost: number;
  leftovers: Leftover[]; wasteValue: number;
  /** avanzi già aperti in dispensa che il piano non riesce a salvare */
  missed: number;
  /** giorni di attesa complessivi tra apertura e riutilizzo dei freschi */
  gap: number;
  /** valore di ciò che resta in dispensa e si conserva */
  stockValue: number;
  /** per ogni pasto: confezioni già aperte che va a usare */
  reuse: Reuse[][];
  final: PantryLot[];
}

const expiry = (i: Ingredient, l: Lot) =>
  l.frozen ? addDays(l.bought, FREEZER_DAYS) : l.opened ? addDays(l.opened, i.open) : addDays(l.bought, i.sealed);

export function lotExpiry(i: Ingredient, l: PantryLot) {
  return l.opened ? addDays(l.opened, i.open) : addDays(l.bought, i.sealed);
}

export interface SimInput { profile: Profile; pantry: PantryLot[]; prices: PriceCtx; look: Lookup; recipe: (id: string) => Recipe | undefined; shopDate: string }

export function simulate(slotsIn: Slot[], inp: SimInput): SimResult {
  const { look, profile } = inp;
  const slots = sortSlots(slotsIn);
  const inv = new Map<string, Lot[]>();
  for (const l of inp.pantry) {
    if (!inv.has(l.id)) inv.set(l.id, []);
    inv.get(l.id)!.push({ qty: l.qty, opened: l.opened, bought: l.bought, fromPantry: true });
  }
  const shop = new Map<string, ShopItem>();
  const staples = new Set<string>();
  const cache = new Map<string, PriceInfo>();
  const price = (i: Ingredient) => { let p = cache.get(i.id); if (!p) cache.set(i.id, (p = priceOf(i, inp.prices))); return p; };
  let gap = 0;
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
        if (expiry(i, l) < s.date) {
          if (!canFreeze(i) || (l.fromPantry && l.opened)) continue;
          l.frozen = true;
          const it = shop.get(i.id); if (it) it.freeze = true;
        }
        const wasOpen = l.opened;
        const use = Math.min(l.qty, need);
        l.qty -= use; need -= use;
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
      final.push({ uid: `sim${k++}`, id, qty: l.qty, opened: l.opened, bought: l.bought });
    }
  }
  const items = [...shop.values()];
  return {
    shop: items, staples: [...staples], cost: items.reduce((t, x) => t + x.total, 0),
    leftovers: leftovers.sort((a, b) => a.by.localeCompare(b.by)), wasteValue, missed, gap, stockValue, reuse, final,
  };
}

// ───────────────────────── Filtri: dieta, allergie, gusti, tempo ─────────────────────────

const MEAT = ['carne'], FISH = ['pesce', 'crostacei'];
export const ALLERGENS: { id: string; name: string; emoji: string }[] = [
  { id: 'glutine', name: 'Glutine', emoji: '🌾' }, { id: 'latticini', name: 'Latticini', emoji: '🧀' }, { id: 'uova', name: 'Uova', emoji: '🥚' },
  { id: 'pesce', name: 'Pesce', emoji: '🐟' }, { id: 'crostacei', name: 'Crostacei e molluschi', emoji: '🦐' }, { id: 'guscio', name: 'Frutta a guscio', emoji: '🌰' },
  { id: 'arachidi', name: 'Arachidi', emoji: '🥜' }, { id: 'soia', name: 'Soia', emoji: '🫘' }, { id: 'sesamo', name: 'Sesamo', emoji: '🥯' },
];
export const DISLIKES: { id: string; name: string; emoji: string; tags: string[] }[] = [
  { id: 'funghi', name: 'Funghi', emoji: '🍄', tags: ['funghi'] }, { id: 'olive', name: 'Olive', emoji: '🫒', tags: ['olive'] },
  { id: 'piccante', name: 'Cibo piccante', emoji: '🌶️', tags: ['piccante'] }, { id: 'melanzana', name: 'Melanzana', emoji: '🍆', tags: ['melanzana'] },
  { id: 'pomodoro', name: 'Pomodori freschi', emoji: '🍅', tags: ['pomodoro'] }, { id: 'peperoni', name: 'Peperoni', emoji: '🫑', tags: ['peperoni'] },
  { id: 'avocado', name: 'Avocado', emoji: '🥑', tags: ['avocado'] }, { id: 'legumi', name: 'Legumi', emoji: '🫘', tags: ['legumi'] },
  { id: 'cocco', name: 'Cocco', emoji: '🥥', tags: ['cocco'] }, { id: 'formaggio', name: 'Formaggio', emoji: '🧀', tags: ['formaggio'] },
  { id: 'mare', name: 'Pesce e frutti di mare', emoji: '🐟', tags: ['pesce', 'crostacei'] }, { id: 'maiale', name: 'Maiale', emoji: '🥓', tags: ['maiale'] },
  { id: 'manzo', name: 'Manzo', emoji: '🥩', tags: ['manzo'] }, { id: 'pollo', name: 'Pollo e tacchino', emoji: '🍗', tags: ['pollo'] },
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

const MAIN = ['pollo', 'manzo', 'maiale', 'pesce', 'crostacei', 'legumi'];
const PASTA = new Set(['spaghetti', 'penne', 'pasta_int', 'gnocchi', 'lasagne', 'tortellini']);

export function makeScorer(ctx: PlanCtx) {
  const tg = targets(ctx.profile);
  const nut = new Map<string, Nutrition>();
  const info = new Map<string, { main: string[]; pasta: boolean; red: boolean }>();
  for (const r of ctx.pool) {
    nut.set(r.id, nutrition(r, ctx.look));
    const t = recipeTags(r, ctx.look);
    info.set(r.id, { main: MAIN.filter((m) => t.has(m)), pasta: r.ings.some((x) => PASTA.has(x.id)), red: t.has('manzo') || t.has('maiale') });
  }
  const byId = new Map(ctx.pool.map((r) => [r.id, r]));
  const liked = Object.values(ctx.profile.cuisines).some((v) => v);

  const score = (slots: Slot[]): number => {
    const sim = simulate(slots, ctx);
    let s = sim.cost * 0.25 + Math.max(0, sim.cost - ctx.profile.budget) * 7;
    s += sim.wasteValue * 5 + sim.missed * 10 + sim.leftovers.filter((l) => !l.freeze).length * 1.2 + sim.gap * 0.3 + sim.stockValue * 0.12;
    const days = new Map<string, Slot[]>();
    const count = new Map<string, number>();
    for (const x of slots) {
      if (!days.has(x.date)) days.set(x.date, []);
      days.get(x.date)!.push(x);
      const c = (count.get(x.recipeId) ?? 0) + 1;
      count.set(x.recipeId, c);
      if (c > 1) s += x.meal === 'B' ? (c > 2 ? 5 : 1) : 16;
      const r = byId.get(x.recipeId);
      if (!r) continue;
      if (ctx.favorites.includes(r.id)) s -= 2;
      if (ctx.recent?.includes(r.id) && x.meal !== 'B') s += 4;
      if (x.meal !== 'B') {
        const v = ctx.profile.cuisines[r.cuisine];
        if (v === false) s += 14; else if (liked && v) s -= 1.5;
        if (weekday(x.date) < 5 && ctx.profile.blockers.some((b) => b === 'tempo' || b === 'stanchezza')) s += Math.max(0, r.time - 25) * 0.08;
      }
    }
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
    return s + Math.max(0, red - 4) * 2.5;
  };
  return { score, tg, nut };
}

/** PRNG deterministico: utile per i test, la UI passa un seme casuale */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export interface GenInput { dates: string[]; keep: Slot[]; ctx: PlanCtx; seed?: number; iterations?: number }
export interface GenResult { slots: Slot[]; missing: MealType[] }

export function generate({ dates, keep, ctx, seed = Date.now(), iterations = 2600 }: GenInput): GenResult {
  const rnd = rng(seed);
  const { score, tg, nut } = makeScorer(ctx);
  const { profile, look } = ctx;
  const pools = {} as Record<MealType, Recipe[]>;
  const missing: MealType[] = [];
  for (const m of profile.meals) {
    pools[m] = ctx.pool.filter((r) => r.meals.includes(m) && fits(r, profile, look));
    // meglio una cena un po' più lunga che nessuna cena
    if (!pools[m].length) pools[m] = ctx.pool.filter((r) => r.meals.includes(m) && fits(r, profile, look, { time: false }));
    if (!pools[m].length) missing.push(m);
  }
  const pick = (m: MealType) => pools[m][Math.floor(rnd() * pools[m].length)];
  const mk = (date: string, meal: MealType, r: Recipe): Slot => ({ date, meal, recipeId: r.id, factor: factorFor(r, meal, tg.kcal, look, nut) });
  const fixed = keep.filter((k) => k.locked || k.cooked);
  const key = (s: { date: string; meal: MealType }) => s.date + s.meal;
  const taken = new Set(fixed.map(key));
  let cur: Slot[] = [];
  for (const date of dates) for (const meal of profile.meals) if (pools[meal].length && !taken.has(date + meal)) {
    let r = pick(meal);
    for (let k = 0; k < 12 && cur.some((c) => c.recipeId === r.id); k++) r = pick(meal);
    cur.push(mk(date, meal, r));
  }
  const live = fixed.filter((f) => !f.cooked);
  const evalu = (s: Slot[]) => score([...live, ...s]);
  if (!cur.length) return { slots: sortSlots(fixed), missing };
  let curS = evalu(cur), best = cur, bestS = curS;
  for (let k = 0; k < iterations; k++) {
    const T = 6 * Math.pow(0.02, k / iterations);
    const next = [...cur];
    const a = Math.floor(rnd() * next.length);
    if (rnd() < 0.25 && next.length > 1) {
      // scambia due giorni: stessa spesa, ma i freschi aperti si finiscono prima
      const same = next.map((s, i) => i).filter((i) => i !== a && next[i].meal === next[a].meal);
      if (!same.length) continue;
      const b = same[Math.floor(rnd() * same.length)];
      [next[a], next[b]] = [{ ...next[b], date: next[a].date }, { ...next[a], date: next[b].date }];
    } else next[a] = mk(next[a].date, next[a].meal, pick(next[a].meal));
    const s = evalu(next);
    if (s < curS || rnd() < Math.exp((curS - s) / T)) { cur = next; curS = s; if (s < bestS) { best = next; bestS = s; } }
  }
  return { slots: sortSlots([...fixed, ...best]), missing };
}

export interface Alternative { recipe: Recipe; factor: number; delta: number; saves: string[] }
/** Alternative per un pasto, ordinate per quanto bene si incastrano nella settimana */
export function alternatives(slots: Slot[], target: Slot, ctx: PlanCtx, max = 12): Alternative[] {
  const { score, tg, nut } = makeScorer(ctx);
  const live = slots.filter((s) => !s.cooked);
  const others = live.filter((s) => !(s.date === target.date && s.meal === target.meal));
  const base = simulate(live, ctx).cost;
  const used = new Set(others.filter((s) => s.meal !== 'B').map((s) => s.recipeId));
  return ctx.pool
    .filter((r) => r.id !== target.recipeId && r.meals.includes(target.meal) && !used.has(r.id) && fits(r, ctx.profile, ctx.look, { time: false }))
    .map((recipe) => {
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

// ───────────────────────── Dispensa ─────────────────────────

export interface Consumed { uid: string; qty: number; openedNow: boolean }
/** Scala dalla dispensa ciò che serve per una ricetta. Restituisce anche il necessario per annullare. */
export function consume(pantry: PantryLot[], r: Recipe, n: number, date: string, look: Lookup) {
  const lots = pantry.map((l) => ({ ...l }));
  const log: Consumed[] = [];
  const short: { id: string; qty: number }[] = [];
  for (const x of r.ings) {
    const i = look(x.id);
    if (!i || isStaple(i)) continue;
    let need = x.qty * n;
    const total = need;
    const mine = lots.filter((l) => l.id === i.id && l.qty > 0)
      .sort((a, b) => Number(!a.opened) - Number(!b.opened) || lotExpiry(i, a).localeCompare(lotExpiry(i, b)));
    for (const l of mine) {
      if (need <= 0) break;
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
