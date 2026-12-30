import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Preferences } from '@capacitor/preferences';
import { RECIPES } from '../data/recipes';
import { ING, isStaple } from '../data/ingredients';
import { addDays, diffDays, monday, today, weekday } from './dates';
import { alternatives, canFreeze, consume, factorFor, generate, generateSmooth, lotExpiry, portions, simulate, sortSlots, unconsume, type Consumed, type GenResult, type PlanCtx, type SimResult } from './planner';
import { targets } from './nutrition';
import { priceOf, type ObservedMap, type PriceCtx, type UserPrices } from './prices';
import type { AiConfig } from './ai';
import type { Ingredient, MealType, PantryLot, Plan, Profile, Recipe, Slot, StoreId } from './types';

export interface Bought { packs: number; pack: number; total: number; uid: string; date: string }
export interface ManualItem { uid: string; name: string; done: boolean }

export interface State {
  ready: boolean;
  onboarded: boolean;
  profile: Profile;
  plans: Record<string, Plan>;
  pantry: PantryLot[];
  userRecipes: Recipe[];
  customIngs: Record<string, Ingredient>;
  favorites: string[];
  userPrices: UserPrices;
  observed: ObservedMap;
  observedAt: string | null;
  bought: Record<string, Record<string, Bought>>;
  manual: Record<string, ManualItem[]>;
  cookLog: Record<string, Consumed[]>;
  ai: AiConfig;
  updateSeen: string;
}
export const DEFAULT_PROFILE: Profile = {
  motive: '', blockers: [], adults: 2, kids: 0, store: 'conad', meals: ['C'], days: [0, 1, 2, 3, 4], goal: 'mantenimento', body: null, kcalManual: null,
  budget: 60, diet: 'tutto', allergies: [], dislikes: [], maxTime: 45, tools: ['f'], cuisines: {},
};
const INITIAL: State = {
  ready: false, onboarded: false, profile: DEFAULT_PROFILE, plans: {}, pantry: [], userRecipes: [], customIngs: {}, favorites: [], userPrices: {},
  observed: {}, observedAt: null, bought: {}, manual: {}, cookLog: {}, ai: { url: '', model: '', kind: 'ollama' }, updateSeen: '',
};

export const useStore = create<State>()(persist(() => INITIAL, {
  name: 'chefhub', version: 1,
  storage: createJSONStorage(() => ({
    getItem: async (k) => (await Preferences.get({ key: k })).value,
    setItem: (k, v) => Preferences.set({ key: k, value: v }),
    removeItem: (k) => Preferences.remove({ key: k }),
  })),
  partialize: ({ ready: _r, ...s }) => s as State,
  merge: (p, c) => { const o = (p ?? {}) as Partial<State>; return { ...c, ...o, profile: { ...c.profile, ...o.profile }, ready: false }; },
  onRehydrateStorage: () => () => queueMicrotask(() => useStore.setState({ ready: true })),
}));
const set = useStore.setState, get = useStore.getState;
export const uid = () => Math.random().toString(36).slice(2, 10);

// ───────────── Letture derivate ─────────────
const BUILTIN = new Map(RECIPES.map((r) => [r.id, r]));
export const recipeById = (id: string, s: State = get()) => BUILTIN.get(id) ?? s.userRecipes.find((r) => r.id === id);
export const ingById = (id: string, s: State = get()): Ingredient | undefined => ING[id] ?? s.customIngs[id];
export const priceCtx = (s: State = get()): PriceCtx => ({ store: s.profile.store, user: s.userPrices, observed: s.observed, look: (id) => ingById(id, s) });
export const allRecipes = (s: State = get()) => [...s.userRecipes, ...RECIPES];
/** Pasto ancora da cucinare */
export const pending = (x: Slot) => !x.cooked && !x.skipped;
const slotKey = (x: { date: string; meal: MealType }) => `${x.date}-${x.meal}`;

export const thisWeek = () => monday(today());
/** Se la settimana corrente non ha più giorni di cucina si parte dalla prossima */
export function currentWeek(p: Profile) { const w = weekday(today()); return p.days.some((d) => d >= w) ? thisWeek() : addDays(thisWeek(), 7); }

/** Confezioni in casa all'inizio della settimana: comprende gli avanzi previsti dalla settimana precedente */
function pantryAt(week: string, s: State): PantryLot[] {
  const prev = s.plans[addDays(week, -7)];
  const left = prev?.slots.filter((x) => pending(x) && x.date >= today()) ?? [];
  if (!left.length || week <= thisWeek()) return s.pantry;
  return simulate(left, simInput(addDays(week, -7), s)).final.map((l) => ({ ...l }));
}
function simInput(week: string, s: State): PlanCtx {
  const t = today();
  return {
    profile: s.profile, look: (id) => ingById(id, s), recipe: (id) => recipeById(id, s), prices: priceCtx(s), pantry: s.pantry,
    shopDate: week > t ? week : t, pool: allRecipes(s), favorites: s.favorites,
    recent: s.plans[addDays(week, -7)]?.slots.map((x) => x.recipeId),
  };
}
export const planCtx = (week: string, s: State = get()): PlanCtx => ({ ...simInput(week, s), pantry: pantryAt(week, s) });

export interface WeekView { sim: SimResult; live: Slot[]; bought: Record<string, Bought>; /** da comprare + già comprato */ total: number; reuseOf: (x: Slot) => SimResult['reuse'][number] }
export function weekView(week: string, s: State): WeekView {
  const live = sortSlots(s.plans[week]?.slots.filter(pending) ?? []);
  const sim = simulate(live, planCtx(week, s));
  const bought = s.bought[week] ?? {};
  const idx = new Map(live.map((x, i) => [slotKey(x), i]));
  return { sim, live, bought, total: sim.cost + Object.values(bought).reduce((t, b) => t + b.total, 0), reuseOf: (x) => sim.reuse[idx.get(slotKey(x)) ?? -1] ?? [] };
}
export function useWeek(week: string): WeekView {
  const s = useStore();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => weekView(week, s), [week, s.plans, s.pantry, s.profile, s.userPrices, s.observed, s.bought, s.userRecipes, s.customIngs]);
}
export function expiring(s: State, within = 3) {
  const t = today();
  return s.pantry.map((l) => { const i = ingById(l.id, s); return i ? { lot: l, ing: i, by: lotExpiry(i, l), days: diffDays(t, lotExpiry(i, l)) } : null; })
    .filter((x): x is NonNullable<typeof x> => !!x && x.lot.qty > 0.02 * x.ing.pack && (x.days <= within)).sort((a, b) => a.days - b.days);
}

// ───────────── Azioni ─────────────
export const setProfile = (p: Partial<Profile>) => set((s) => ({ profile: { ...s.profile, ...p } }));

type PlanOpts = { keepLocked?: boolean };
function planInput(week: string, opts: PlanOpts) {
  const s = get(), t = today();
  return {
    dates: s.profile.days.map((d) => addDays(week, d)).filter((d) => d >= t).sort(),
    keep: (s.plans[week]?.slots ?? []).filter((x) => x.cooked || x.skipped || (opts.keepLocked !== false && x.locked)),
    ctx: planCtx(week, s),
  };
}
function savePlan(week: string, r: GenResult) {
  const s = get(), t = today(), done = new Set(r.slots.map(slotKey));
  // i piatti di giorni già passati restano nello storico
  const past = (s.plans[week]?.slots ?? []).filter((x) => x.date < t && !done.has(slotKey(x)));
  set({ plans: { ...s.plans, [week]: { week, slots: sortSlots([...past, ...r.slots]), createdAt: Date.now() } } });
  return r.missing;
}
export const createPlan = (week: string, opts: PlanOpts = {}) => savePlan(week, generate(planInput(week, opts)));
/** La versione per l'interfaccia: calcola a piccoli passi, senza bloccare lo schermo */
export const createPlanSmooth = async (week: string, opts: PlanOpts = {}, onProgress?: (p: number) => void) => savePlan(week, await generateSmooth(planInput(week, opts), onProgress));
const editSlots = (week: string, f: (s: Slot[]) => Slot[]) =>
  set((s) => ({ plans: { ...s.plans, [week]: { week, createdAt: s.plans[week]?.createdAt ?? Date.now(), slots: sortSlots(f(s.plans[week]?.slots ?? [])) } } }));
const same = (a: { date: string; meal: MealType }, b: { date: string; meal: MealType }) => a.date === b.date && a.meal === b.meal;

export function putRecipe(date: string, meal: MealType, recipeId: string) {
  const s = get(), r = recipeById(recipeId, s);
  if (!r) return;
  const factor = factorFor(r, meal, targets(s.profile).kcal, (id) => ingById(id, s));
  editSlots(monday(date), (x) => [...x.filter((y) => !same(y, { date, meal })), { date, meal, recipeId, factor }]);
}
export const removeSlot = (x: Slot) => editSlots(monday(x.date), (a) => a.filter((y) => !same(x, y)));
export const toggleLock = (x: Slot) => editSlots(monday(x.date), (a) => a.map((y) => (same(x, y) ? { ...y, locked: !y.locked } : y)));
export const altsFor = (x: Slot, max?: number) => { const w = monday(x.date), s = get(); return alternatives(s.plans[w]?.slots.filter((y) => !y.skipped) ?? [], x, planCtx(w, s), max); };

export function toggleCooked(x: Slot) {
  const s = get(), w = monday(x.date), k = slotKey(x), r = recipeById(x.recipeId, s);
  if (!r) return;
  if (x.cooked) {
    const { [k]: log, ...cookLog } = s.cookLog;
    set({ pantry: unconsume(s.pantry, log ?? []), cookLog });
    editSlots(w, (a) => a.map((y) => (same(x, y) ? { ...y, cooked: false } : y)));
    return;
  }
  const n = portions(s.profile, x.factor), look = (id: string) => ingById(id, get());
  // se hai cucinato, ciò che mancava l'hai comprato: lo segno anche sulla lista
  const { sim } = weekView(w, s);
  for (const m of consume(s.pantry, r, n, x.date, look).short) if (sim.shop.some((i) => i.id === m.id)) buy(w, m.id);
  const t = today();
  const res = consume(get().pantry, r, n, x.date < t ? x.date : t, look);
  // le confezioni vuote restano a quantità zero finché servono per annullare
  const live = new Set(Object.values({ ...s.cookLog, [k]: res.log }).flat().map((c) => c.uid));
  set((c) => ({ pantry: res.pantry.filter((l) => l.qty > 0 || live.has(l.uid)), cookLog: { ...c.cookLog, [k]: res.log } }));
  editSlots(w, (a) => a.map((y) => (same(x, y) ? { ...y, cooked: true, skipped: undefined } : y)));
}

/** "Non l'ho cucinato": gli ingredienti già comprati restano disponibili per i piatti successivi */
export const skipMeal = (x: Slot) => editSlots(monday(x.date), (a) => a.map((y) => (same(x, y) ? { ...y, skipped: true, cooked: undefined } : y)));

/** Pasti di ieri ancora senza risposta */
export function toConfirm(s: State): Slot[] {
  const y = addDays(today(), -1);
  return Object.values(s.plans).flatMap((p) => p.slots).filter((x) => x.date === y && pending(x) && followed(x, s));
}
/** Il piano è stato davvero seguito se per quella settimana si è comprato o cucinato qualcosa */
const followed = (x: Slot, s: State) => { const w = monday(x.date); return Object.keys(s.bought[w] ?? {}).length > 0 || !!s.plans[w]?.slots.some((y) => y.cooked); };

/**
 * Una volta al giorno mette in pari le cose senza chiedere nulla: i pasti di due o più giorni fa si danno per cucinati
 * (o saltati, se per quella settimana non è stato comprato niente) e ciò che è scaduto da tempo si dimentica.
 */
export function syncDay() {
  const t = today(), lim = addDays(t, -1);
  for (const x of Object.values(get().plans).flatMap((p) => p.slots).filter((x) => x.date < lim && pending(x))) if (followed(x, get())) toggleCooked(x); else skipMeal(x);
  set((s) => {
    const needed = new Set(Object.values(s.cookLog).flat().map((c) => c.uid));
    const cookLog = Object.fromEntries(Object.entries(s.cookLog).filter(([k]) => k.slice(0, 10) >= addDays(t, -14)));
    // carne, pesce e pane arrivati a scadenza: il piano aveva chiesto di porzionarli e congelarli
    const iced = s.pantry.map((l) => { const i = ingById(l.id, s); if (!i || l.frozen || !canFreeze(i) || l.qty <= 0) return l; const d = diffDays(lotExpiry(i, l), t); return d > 0 && d <= 7 ? { ...l, frozen: true } : l; });
    const pantry = iced.filter((l) => {
      const i = ingById(l.id, s);
      if (!i) return false;
      if (l.qty <= 0) return needed.has(l.uid);
      return diffDays(lotExpiry(i, l), t) <= 2;
    });
    return { pantry, cookLog };
  });
}

/** Le confezioni di un acquisto hanno uid "<acquisto>#<numero>": aprirne una non apre le altre */
const ofBuy = (u: string) => (l: PantryLot) => l.uid === u || l.uid.startsWith(u + '#');
export function buy(week: string, id: string) {
  const s = get(), i = ingById(id, s);
  const item = weekView(week, s).sim.shop.find((x) => x.id === id);
  if (!item || !i) return;
  const t = today(), prev = s.bought[week]?.[id], u = prev?.uid ?? uid(), from = prev?.packs ?? 0;
  // se il piano la usa più in là di quanto duri, mi fido di chi l'ha comprata: non la rimetto in lista
  const last = item.uses.reduce((a, x) => (x.date > a ? x.date : a), t);
  const bought = !canFreeze(i) && addDays(t, i.sealed) < last ? addDays(last, -i.sealed) : t;
  const lots = Array.from({ length: item.packs }, (_, k): PantryLot => ({ uid: `${u}#${from + k}`, id, qty: item.price.pack, opened: null, bought }));
  set({
    pantry: [...s.pantry, ...lots],
    bought: { ...s.bought, [week]: { ...s.bought[week], [id]: prev ? { ...prev, packs: prev.packs + item.packs, total: prev.total + item.total } : { packs: item.packs, pack: item.price.pack, total: item.total, uid: u, date: t } } },
  });
}
export function unbuy(week: string, id: string) {
  const s = get(), b = s.bought[week]?.[id];
  if (!b) return;
  const { [id]: _x, ...rest } = s.bought[week], mine = ofBuy(b.uid);
  set({ pantry: s.pantry.filter((l) => !mine(l)), bought: { ...s.bought, [week]: rest } });
}

/** "Non ce l'ho più": l'ingrediente torna in lista se serve ancora */
export const forget = (id: string, onlyOpened = false) => set((s) => ({ pantry: s.pantry.filter((l) => l.id !== id || (onlyOpened && !l.opened)) }));
/** Confezioni appena aperte che servono solo dopo la scadenza: vanno porzionate e congelate */
export function toFreeze(x: Slot, s: State = get()): { ing: Ingredient; use?: string }[] {
  const r = recipeById(x.recipeId, s), v = weekView(monday(x.date), s);
  return (r?.ings ?? []).flatMap((q) => {
    const i = ingById(q.id, s), l = s.pantry.find((y) => y.id === q.id && y.opened && !y.frozen && y.qty > 0.06 * (i?.pack ?? 1));
    if (!i || !l || !canFreeze(i)) return [];
    const by = lotExpiry(i, l), uses = v.live.filter((y) => y.date >= today() && recipeById(y.recipeId, s)?.ings.some((z) => z.id === i.id)).map((y) => y.date).sort();
    return uses[0] && uses[0] <= by ? [] : [{ ing: i, use: uses[0] }];
  });
}
/** L'utente l'ha messo in freezer */
export const freeze = (id: string) => set((s) => ({ pantry: s.pantry.map((l) => (l.id === id ? { ...l, frozen: true } : l)) }));
export const toggleFav = (id: string) => set((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [...s.favorites, id] }));
export const saveUserPrice = (store: StoreId, id: string, price: number, pack: number) =>
  set((s) => ({ userPrices: { ...s.userPrices, [store]: { ...s.userPrices[store], [id]: { price, pack, date: today() } } } }));
export const clearUserPrice = (store: StoreId, id: string) => set((s) => { const { [id]: _d, ...r } = s.userPrices[store] ?? {}; return { userPrices: { ...s.userPrices, [store]: r } }; });
export const addManual = (week: string, name: string) => set((s) => ({ manual: { ...s.manual, [week]: [...(s.manual[week] ?? []), { uid: uid(), name, done: false }] } }));
export const toggleManual = (week: string, u: string) => set((s) => ({ manual: { ...s.manual, [week]: (s.manual[week] ?? []).map((m) => (m.uid === u ? { ...m, done: !m.done } : m)) } }));
export const dropManual = (week: string, u: string) => set((s) => ({ manual: { ...s.manual, [week]: (s.manual[week] ?? []).filter((m) => m.uid !== u) } }));

export function saveRecipe(r: Recipe, customs: Ingredient[]) {
  set((s) => ({ userRecipes: [r, ...s.userRecipes.filter((x) => x.id !== r.id)], customIngs: { ...s.customIngs, ...Object.fromEntries(customs.map((c) => [c.id, c])) } }));
}
export const deleteRecipe = (id: string) => set((s) => ({
  userRecipes: s.userRecipes.filter((r) => r.id !== id), favorites: s.favorites.filter((f) => f !== id),
  plans: Object.fromEntries(Object.entries(s.plans).map(([k, p]) => [k, { ...p, slots: p.slots.filter((x) => x.recipeId !== id) }])),
}));
/** Ingrediente non presente nel database: prezzo e nutrienti restano dichiaratamente ignoti */
export const customIng = (name: string, pack = 100): Ingredient => ({
  id: 'x_' + uid(), name: name.charAt(0).toUpperCase() + name.slice(1), dept: 'D', unit: 'g', pack, price: null, kcal: 0, prot: 0, carb: 0, fat: 0, gpp: 0, open: 30, sealed: 60, tags: [], aliases: [], custom: true,
});

/** Costo della stessa lista in tutte le catene */
export function compareStores(week: string, s: State, stores: StoreId[]) {
  const { live } = weekView(week, s);
  return stores.map((store) => {
    const profile = { ...s.profile, store };
    const items = simulate(live, planCtx(week, { ...s, profile })).shop;
    const ctx = { ...priceCtx(s), store };
    const real = items.filter((x) => { const i = ingById(x.id, s); return i && ['verificato', 'rilevato'].includes(priceOf(i, ctx).source); }).length;
    return { store, total: items.reduce((t, x) => t + x.total, 0), real, count: items.length };
  }).sort((a, b) => a.total - b.total);
}
export const exportData = () => { const { ready: _r, observed: _o, ...s } = get(); return JSON.stringify({ app: 'chefhub', ...s }); };
export function importData(json: string) { const d = JSON.parse(json); if (d.app !== 'chefhub' || !d.profile) throw new Error('formato'); const { app: _a, ...s } = d; set({ ...INITIAL, ...s, ready: true }); }
export const resetAll = () => set({ ...INITIAL, ready: true });
export { isStaple };
