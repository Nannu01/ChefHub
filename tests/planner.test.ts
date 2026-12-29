import { describe, expect, test } from 'vitest';
import { RECIPES, baseLookup, nutrition, recipeTags } from '../src/data/recipes';
import { ING, isPerishable } from '../src/data/ingredients';
import { alternatives, consume, fits, generate, simulate, unconsume, type PlanCtx } from '../src/lib/planner';
import { targets, MEAL_SHARE } from '../src/lib/nutrition';
import type { Profile, Slot } from '../src/lib/types';
import { addDays } from '../src/lib/dates';

export const profile = (o: Partial<Profile> = {}): Profile => ({
  motive: 'sano', blockers: [], adults: 2, kids: 0, store: 'conad', meals: ['P', 'C'], days: [0, 1, 2, 3, 4], goal: 'mantenimento', body: null, kcalManual: null,
  budget: 90, diet: 'tutto', allergies: [], dislikes: [], maxTime: 45, tools: ['f', 'r'], cuisines: {}, ...o,
});
const byId = Object.fromEntries(RECIPES.map((r) => [r.id, r]));
const ctx = (p: Profile, pantry: PlanCtx['pantry'] = []): PlanCtx => ({
  profile: p, pantry, look: baseLookup, recipe: (id) => byId[id], shopDate: '2027-01-04', pool: RECIPES, favorites: [], prices: { store: p.store, user: {}, observed: {} },
});
const D = (n: number) => addDays('2027-01-04', n);
const week = [0, 1, 2, 3, 4].map(D);
const slot = (n: number, recipeId: string, meal: Slot['meal'] = 'C'): Slot => ({ date: D(n), meal, recipeId, factor: 1 });

describe('dati', () => {
  test('ogni ricetta usa ingredienti esistenti e ha valori plausibili', () => {
    expect(new Set(RECIPES.map((r) => r.id)).size).toBe(RECIPES.length);
    for (const r of RECIPES) {
      for (const i of r.ings) { expect(ING[i.id], `${r.id}:${i.id}`).toBeTruthy(); expect(i.qty).toBeGreaterThan(0); }
      const n = nutrition(r);
      expect(n.kcal, r.id).toBeGreaterThan(200); expect(n.kcal, r.id).toBeLessThan(900);
      expect(r.steps.length).toBeGreaterThan(1);
    }
  });
});

describe('confezioni aperte', () => {
  test('una confezione aperta viene riusata, non ricomprata', () => {
    // ricotta 250 g: 170 g lunedì, 80 g mercoledì
    const s = simulate([slot(0, 'pasta_ricotta_spinaci'), slot(2, 'pasta_melanzane')], ctx(profile()));
    expect(s.shop.find((x) => x.id === 'ricotta')!.packs).toBe(1);
    expect(s.reuse[1].find((u) => u.id === 'ricotta')).toMatchObject({ opened: D(0), finishes: true });
    expect(s.leftovers.find((l) => l.id === 'ricotta')).toBeUndefined();
  });
  test('se nel frattempo è scaduta se ne compra una nuova e la prima è spreco', () => {
    const s = simulate([slot(0, 'pasta_ricotta_spinaci'), slot(4, 'pasta_melanzane')], ctx(profile()));
    expect(s.shop.find((x) => x.id === 'ricotta')!.packs).toBe(2);
    expect(s.wasteValue).toBeGreaterThan(0);
  });
  test('usa prima la dispensa e non compra ciò che c’è', () => {
    const lot = { uid: 'a', id: 'ricotta', qty: 250, opened: null, bought: D(0) };
    expect(simulate([slot(0, 'pasta_ricotta_spinaci')], ctx(profile(), [lot])).shop.find((x) => x.id === 'ricotta')).toBeUndefined();
  });
  test('la carne che non arriva fresca al giorno previsto va congelata', () => {
    expect(simulate([slot(5, 'pollo_limone')], ctx(profile())).shop.find((x) => x.id === 'petto_pollo')!.freeze).toBe(true);
  });
  test('il pianificatore spreca molto meno di una scelta casuale', () => {
    const c = ctx(profile());
    const waste = (it: number) => [1, 2, 3, 4].reduce((t, seed) => t + simulate(generate({ dates: week, keep: [], ctx: c, seed, iterations: it }).slots, c).wasteValue, 0) / 4;
    const rand = waste(0), opt = waste(2600);
    console.info('spreco € casuale/ottimizzato', rand.toFixed(2), opt.toFixed(2));
    expect(opt).toBeLessThan(rand * 0.35);
  });
  test('un avanzo aperto in dispensa finisce subito nel piano', () => {
    const c = ctx(profile(), [{ uid: 'a', id: 'latte_cocco', qty: 270, opened: D(0), bought: D(0) }]);
    let hit = 0;
    for (const seed of [1, 2, 3, 4, 5]) if (simulate(generate({ dates: week, keep: [], ctx: c, seed }).slots, c).missed === 0) hit++;
    expect(hit).toBeGreaterThanOrEqual(4);
  });
});

describe('vincoli', () => {
  test('rispetta il budget quando è realistico', () => {
    for (const seed of [1, 2, 3]) { const c = ctx(profile({ budget: 65 })); const s = simulate(generate({ dates: week, keep: [], ctx: c, seed }).slots, c); expect(s.cost).toBeLessThanOrEqual(65.5); }
  });
  test('diete e allergie sono sempre rispettate', () => {
    for (const p of [profile({ diet: 'vegana' }), profile({ diet: 'vegetariana', allergies: ['glutine', 'guscio'] }), profile({ diet: 'pescetariana', allergies: ['latticini'] }), profile({ allergies: ['glutine', 'latticini', 'uova'], meals: ['B', 'P', 'C'] })]) {
      const { slots } = generate({ dates: week, keep: [], ctx: ctx(p), seed: 7, iterations: 400 });
      expect(slots.length).toBeGreaterThan(4);
      for (const s of slots) {
        const t = recipeTags(byId[s.recipeId]);
        for (const a of p.allergies) expect(t.has(a)).toBe(false);
        if (p.diet !== 'tutto') expect(t.has('carne')).toBe(false);
        if (p.diet === 'vegana') expect(t.has('animale')).toBe(false);
      }
    }
  });
  test('ingredienti sconosciuti esclusi se ci sono allergie', () => {
    const r = { ...RECIPES[0], id: 'x', ings: [{ id: 'boh', qty: 1 }] };
    expect(fits(r, profile({ allergies: ['uova'] }), baseLookup)).toBe(false);
  });
  test('calorie e proteine seguono lo stile scelto', () => {
    const body = { sex: 'u' as const, age: 30, height: 178, weight: 75, activity: 'media' as const };
    const avg = (goal: Profile['goal']) => {
      const p = profile({ goal, body, meals: ['B', 'P', 'C'], budget: 160 });
      const { slots } = generate({ dates: week, keep: [], ctx: ctx(p), seed: 3 });
      const n = slots.reduce((a, s) => { const x = nutrition(byId[s.recipeId]); return { k: a.k + x.kcal * s.factor, p: a.p + x.prot * s.factor }; }, { k: 0, p: 0 });
      return { k: n.k / 5, p: n.p / 5, t: targets(p) };
    };
    const [d, m, c] = [avg('dieta'), avg('mantenimento'), avg('massa')];
    console.info('dieta/mant/massa', [d, m, c].map((x) => `${x.k.toFixed(0)}/${x.t.kcal}kcal ${x.p.toFixed(0)}/${x.t.prot}g`).join(' | '));
    expect(MEAL_SHARE.B + MEAL_SHARE.P + MEAL_SHARE.C).toBeCloseTo(1);
    for (const x of [d, m, c]) { expect(Math.abs(x.k - x.t.kcal) / x.t.kcal).toBeLessThan(0.1); expect(x.p).toBeGreaterThan(x.t.prot * 0.8); }
    expect(d.k).toBeLessThan(m.k); expect(m.k).toBeLessThan(c.k);
  });
  test('non scende sotto la soglia minima di calorie', () => {
    expect(targets({ goal: 'dieta', kcalManual: null, body: { sex: 'd', age: 70, height: 150, weight: 45, activity: 'bassa' } })).toMatchObject({ kcal: 1200, floored: true });
  });
  test('i pasti bloccati restano al loro posto', () => {
    const keep = [{ ...slot(1, 'carbonara'), locked: true }];
    const { slots } = generate({ dates: week, keep, ctx: ctx(profile()), seed: 1, iterations: 200 });
    expect(slots).toHaveLength(10);
    expect(slots.find((s) => s.date === D(1) && s.meal === 'C')!.recipeId).toBe('carbonara');
  });
});

test('cucinare scala la dispensa e si può annullare', () => {
  const p = [{ uid: 'a', id: 'ricotta', qty: 250, opened: null, bought: D(0) }];
  const r = consume(p, byId.pasta_ricotta_spinaci, 2, D(1), baseLookup);
  expect(r.pantry[0]).toMatchObject({ qty: 80, opened: D(1) });
  expect(r.short.map((s) => s.id)).toContain('spinaci');
  expect(unconsume(r.pantry, r.log)).toEqual(p);
});
test('le alternative non ripetono la settimana e segnalano i riusi', () => {
  const c = ctx(profile());
  const slots = [slot(0, 'curry_pollo'), slot(1, 'carbonara'), slot(2, 'pasta_pomodoro')];
  const a = alternatives(slots, slots[1], c, 99);
  expect(a.length).toBeGreaterThan(5);
  expect(a.map((x) => x.recipe.id)).not.toContain('curry_pollo');
  expect(a.some((x) => x.saves.includes('latte_cocco'))).toBe(true);
  expect(isPerishable(ING.latte_cocco)).toBe(true);
});
