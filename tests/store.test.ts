import { writeFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { RECIPES, baseLookup, recipeTags } from '../src/data/recipes';
import { ING, isPerishable } from '../src/data/ingredients';
import { dishEmoji, ingEmoji, COUNTRY } from '../src/data/emoji';
import { recipeSeason, SEASONAL_IDS, seasonOf } from '../src/data/season';
import { tagsOf } from '../src/data/tags';
import { fits } from '../src/lib/planner';
import { buy, createPlan, DEFAULT_PROFILE, exportData, forget, importData, pending, recipeById, resetAll, setProfile, skipMeal, syncDay, toConfirm, toFreeze, toggleCooked, useStore, weekView } from '../src/lib/store';

const W = '2027-01-04', at = (d: string) => vi.setSystemTime(new Date(`${d}T10:00:00`));
const slots = () => useStore.getState().plans[W].slots;
const shopAll = () => { for (const x of weekView(W, useStore.getState()).sim.shop) buy(W, x.id); };

describe('giorno per giorno, senza inventario da compilare', () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); at(W); resetAll(); setProfile({ ...DEFAULT_PROFILE, days: [0, 1, 2, 3, 4], meals: ['P', 'C'], budget: 90 }); });
  afterEach(() => { vi.useRealTimers(); });

  test('crea un piano completo e la lista copre tutto', () => {
    expect(createPlan(W)).toEqual([]);
    expect(slots()).toHaveLength(10);
    const v = weekView(W, useStore.getState());
    expect(v.sim.shop.length).toBeGreaterThan(5);
    shopAll();
    expect(weekView(W, useStore.getState()).sim.shop).toEqual([]);
  });
  test('dopo la spesa, cucinando giorno per giorno, niente torna in lista', () => {
    for (let k = 0; k < 14; k++) {
      at(W); resetAll(); vi.setSystemTime(new Date(`${W}T08:${10 + k}:00`));
      setProfile({ ...DEFAULT_PROFILE, adults: 1 + (k % 4), kids: k % 3, days: [0, 1, 2, 3, 4, 5, 6], meals: k % 2 ? ['P', 'C'] : ['B', 'C'], budget: 90 });
      createPlan(W); shopAll();
      const shop = () => weekView(W, useStore.getState()).sim.shop.map((x) => x.id);
      expect(shop(), `spesa ${k}`).toEqual([]);
      for (let d = 0; d < 7; d++) {
        const day = `2027-01-${String(4 + d).padStart(2, '0')}`; at(day); syncDay();
        expect(shop(), `giro ${k}, mattina del ${day}`).toEqual([]);
        for (const x of slots().filter((y) => y.date === day)) toggleCooked(x);
        expect(shop(), `giro ${k}, sera del ${day}`).toEqual([]);
      }
    }
  }, 30000);
  test('il giorno dopo chiede dei pasti di ieri, solo se la spesa è fatta', () => {
    createPlan(W); at('2027-01-05');
    expect(toConfirm(useStore.getState())).toHaveLength(0);
    at(W); shopAll(); at('2027-01-05');
    expect(toConfirm(useStore.getState())).toHaveLength(2);
  });
  test('un pasto saltato lascia i suoi ingredienti ai piatti dopo', () => {
    createPlan(W); shopAll(); at('2027-01-05');
    const x = slots()[0], before = useStore.getState().pantry.reduce((a, l) => a + l.qty, 0);
    skipMeal(x);
    expect(slots()[0].skipped).toBe(true); expect(pending(slots()[0])).toBe(false);
    expect(useStore.getState().pantry.reduce((a, l) => a + l.qty, 0)).toBe(before);
    expect(weekView(W, useStore.getState()).live.some((y) => y.date === x.date && y.meal === x.meal)).toBe(false);
  });
  test('dopo due giorni chiude da sola i pasti rimasti in sospeso', () => {
    createPlan(W); shopAll(); at('2027-01-07'); syncDay();
    expect(slots().filter((x) => x.date <= '2027-01-05').every((x) => x.cooked)).toBe(true);
    expect(slots().filter((x) => x.date >= '2027-01-06').every(pending)).toBe(true);
  });
  test('senza spesa i pasti vecchi risultano saltati, non cucinati', () => {
    createPlan(W); at('2027-01-20'); syncDay();
    expect(slots().every((x) => x.skipped && !x.cooked)).toBe(true);
    expect(useStore.getState().pantry).toHaveLength(0);
  });
  test('gli ingredienti scaduti spariscono da soli', () => {
    createPlan(W); shopAll(); at('2027-04-04'); syncDay();
    const left = useStore.getState().pantry.filter((l) => l.qty > 0);
    expect(left.filter((l) => ['V', 'C', 'P'].includes(ING[l.id].dept) && isPerishable(ING[l.id]))).toEqual([]);
  });
  test('annullare un piatto cucinato riporta tutto come prima', () => {
    createPlan(W); shopAll();
    const sum = () => Object.fromEntries(useStore.getState().pantry.filter((l) => l.qty > 0).map((l) => [l.uid, Math.round(l.qty)]));
    const a = sum(); toggleCooked(slots()[0]); expect(sum()).not.toEqual(a); toggleCooked(slots()[0]); expect(sum()).toEqual(a);
  });
  test('“non ce l’ho più” rimette il prodotto in lista', () => {
    createPlan(W); const id = weekView(W, useStore.getState()).sim.shop[0].id;
    useStore.setState({ pantry: [{ uid: 'z', id, qty: 99999, opened: W, bought: W }] });
    expect(weekView(W, useStore.getState()).sim.shop.some((x) => x.id === id)).toBe(false);
    forget(id);
    expect(weekView(W, useStore.getState()).sim.shop.some((x) => x.id === id)).toBe(true);
  });
  test('la carne che serve più avanti si congela, e resta buona', () => {
    const two = ['pasta_salsiccia_broccoli', 'penne_zucca_e_salsiccia'];
    for (const id of two) expect(recipeById(id), id).toBeTruthy();
    useStore.setState({ plans: { [W]: { week: W, createdAt: 0, slots: [{ date: W, meal: 'C', recipeId: two[0], factor: 1 }, { date: '2027-01-09', meal: 'C', recipeId: two[1], factor: 1 }] } } });
    shopAll(); toggleCooked(slots()[0]);
    const left = useStore.getState().pantry.some((l) => l.id === 'salsiccia' && l.opened && l.qty > 30);
    if (left) expect(toFreeze(slots()[0])).toMatchObject([{ ing: { id: 'salsiccia' }, use: '2027-01-09' }]);
    for (const d of ['2027-01-06', '2027-01-08', '2027-01-09']) { at(d); syncDay(); }
    expect(useStore.getState().pantry.filter((l) => l.id === 'salsiccia' && l.qty > 0).every((l) => l.frozen)).toBe(true);
    expect(weekView(W, useStore.getState()).sim.shop).toEqual([]);
  });
  test('la copia dei dati si ripristina identica', () => {
    createPlan(W); shopAll(); const j = exportData(), p = slots(); resetAll(); importData(j);
    expect(slots()).toEqual(p); expect(() => importData('{"app":"altro"}')).toThrow();
  });
  test('propone cose diverse, di stagione e in tempi brevi', () => {
    const ids: string[] = [], cuis = new Set<string>(); let t = 0;
    for (let k = 0; k < 6; k++) { resetAll(); setProfile({ ...DEFAULT_PROFILE, meals: ['P', 'C'], days: [0, 1, 2, 3, 4, 5, 6], budget: 110 }); vi.setSystemTime(new Date(`${W}T10:0${k}:00`)); const a = performance.now(); createPlan(W); t = Math.max(t, performance.now() - a); for (const x of slots()) { const r = recipeById(x.recipeId)!; ids.push(r.id); cuis.add(r.cuisine); expect(recipeSeason(r, 1).sold, r.name).toBe(true); } expect(new Set(slots().map((x) => x.recipeId)).size).toBe(14); }
    expect(new Set(ids).size).toBeGreaterThan(50); expect(cuis.size).toBeGreaterThan(4); expect(t).toBeLessThan(2500);
    if (process.env.CHEFHUB_DEBUG) writeFileSync(process.env.CHEFHUB_DEBUG, `${Math.round(t)} ms, ${new Set(ids).size} diverse su ${ids.length}, cucine ${[...cuis]}\n${ids.join('\n')}`);
  });
});

describe('stagioni, etichette e icone', () => {
  test('chi mangia vegano non riceve nulla di origine animale', () => {
    for (const i of Object.values(ING)) if (['uova', 'latticini', 'carne', 'pesce', 'crostacei'].some((k) => i.tags.includes(k))) expect(i.tags, i.id).toContain('animale');
    const ok = RECIPES.filter((r) => fits(r, { ...DEFAULT_PROFILE, diet: 'vegana', maxTime: 120, tools: ['f', 'r', 'a'] }, baseLookup));
    expect(ok.length).toBeGreaterThan(50);
    for (const r of ok) for (const x of r.ings) expect(ING[x.id].tags, `${r.name}: ${x.id}`).not.toContain('animale');
  });
  test('le stagioni parlano di ingredienti veri', () => { for (const id of SEASONAL_IDS) expect(ING[id], id).toBeTruthy(); expect(seasonOf('fragole', 12)).toBe(-2); expect(seasonOf('fragole', 5)).toBe(1); expect(seasonOf('zucca', 11)).toBe(1); expect(seasonOf('banane', 1)).toBe(0); });
  test('ogni ricetta e ogni ingrediente hanno icona ed etichette coerenti', () => {
    for (const i of Object.values(ING)) expect(ingEmoji(i), i.id).toBeTruthy();
    for (const r of RECIPES) {
      expect(dishEmoji(r)[0], r.id).toBeTruthy(); if (r.from) expect(COUNTRY[r.from], r.from).toBeTruthy();
      const t = tagsOf(r, { look: baseLookup, cost: 2, today: '2027-01-04' }), x = recipeTags(r, baseLookup);
      if (t.includes('vegano')) expect(['carne', 'pesce', 'crostacei', 'latticini', 'uova', 'animale'].some((k) => x.has(k)), r.name).toBe(false);
      if (t.includes('senza-glutine')) expect(x.has('glutine'), r.name).toBe(false);
      if (t.includes('veloce')) expect(r.time).toBeLessThanOrEqual(20);
    }
  });
  test('il wizard lascia sempre abbastanza scelta', () => {
    for (const diet of ['tutto', 'pescetariana', 'vegetariana', 'vegana'] as const) for (const maxTime of [20, 30, 45]) {
      const n = RECIPES.filter((r) => r.meals.includes('C') && fits(r, { ...DEFAULT_PROFILE, diet, maxTime }, baseLookup)).length;
      expect(n, `${diet} ${maxTime}`).toBeGreaterThan(8);
    }
  });
});
