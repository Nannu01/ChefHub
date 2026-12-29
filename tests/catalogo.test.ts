import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { RECIPES, nutrition } from '../src/data/recipes';
import { ING } from '../src/data/ingredients';

/** Controlli su tutto il ricettario: un errore di battitura in un .txt deve far fallire i test, non arrivare in cucina. */
const problems: string[] = [];
const bad = (r: { name: string }, m: string) => problems.push(`${r.name}: ${m}`);
const names = new Map<string, string>(), combos = new Map<string, string>();
const RAW = ['petto_pollo', 'cosce_pollo', 'macinato_manzo', 'salsiccia', 'lonza', 'merluzzo', 'salmone', 'gamberi', 'uova'];
const FLEX = new Set(['sale', 'pepe', 'aglio', 'olio']);

for (const r of RECIPES) {
  const key = r.name.toLowerCase();
  if (names.has(r.id) || names.has(key)) bad(r, 'nome o id doppio');
  names.set(r.id, r.name); names.set(key, r.name);
  if (!r.cuisine) bad(r, 'paese sconosciuto');
  if (!r.meals.length || r.meals.some((m) => !'BPC'.includes(m))) bad(r, 'pasti ' + r.meals);
  if (r.tools.some((t) => !'farm'.includes(t))) bad(r, 'attrezzi ' + r.tools);
  if (r.tags.some((t) => t.startsWith('?'))) bad(r, 'note ' + r.tags);
  if (r.source?.startsWith('?')) bad(r, 'fonte ' + r.source);
  if (!(r.time >= 3 && r.time <= 240)) bad(r, 'tempo ' + r.time);
  const ids = r.ings.map((x) => x.id);
  if (new Set(ids).size !== ids.length) bad(r, 'ingrediente ripetuto ' + ids.filter((x, i) => ids.indexOf(x) !== i));
  let broken = false;
  for (const { id, qty } of r.ings) {
    const i = ING[id];
    if (!i) { bad(r, 'ingrediente sconosciuto ' + id); broken = true; continue; }
    if (!(qty > 0)) { bad(r, `quantità di ${id}: ${qty}`); broken = true; }
    else if (i.unit === 'pz' ? qty > 6 : qty > 750) bad(r, `quantità enorme di ${id}: ${qty}`);
    else if (i.unit !== 'pz' && i.kcal > 850 && qty > 25) bad(r, `troppo olio: ${qty}`);
  }
  const combo = ids.filter((x) => !FLEX.has(x)).sort().join();
  if (combos.has(combo)) bad(r, 'stessi ingredienti di ' + combos.get(combo));
  combos.set(combo, r.name);
  if (r.steps.length < (r.meals.includes('B') ? 2 : 3)) bad(r, 'pochi passaggi');
  for (const s of r.steps) {
    if (/[[\]]/.test(s)) bad(r, 'macro ' + s);
    if (!/[.!)]$/.test(s) || !/^[A-ZÈÀ]/.test(s)) bad(r, 'frase: ' + s.slice(0, 50));
  }
  if (r.tools.includes('f') !== r.steps.some((s) => /forno|inforn|\d ?°C/i.test(s)) && !r.tools.includes('a')) bad(r, 'forno: attrezzo e passaggi non coincidono');
  if (!broken) {
    const n = nutrition(r);
    const [lo, hi] = r.meals.includes('B') ? [230, 680] : [340, 960];
    if (n.kcal < lo || n.kcal > hi) bad(r, `${Math.round(n.kcal)} kcal`);
    const salt = r.ings.reduce((a, x) => a + (x.id === 'sale' ? x.qty : x.id === 'dado' ? x.qty * 0.55 : 0), 0);
    if (salt > 4.5) bad(r, 'troppo sale ' + salt);
  }
  // un ingrediente crudo in lista deve comparire nei passaggi
  const text = r.steps.join(' ').toLowerCase();
  for (const id of RAW) if (ids.includes(id)) {
    const w = { petto_pollo: /poll|carne/, cosce_pollo: /poll|carne/, macinato_manzo: /carne|manzo|macinat|polpett|ragù|hamburger/, salsiccia: /salsicc|carne/, lonza: /carne|lonza|maiale/, merluzzo: /merluzz|pesc|filett/, salmone: /salmon|pesc|filett/, gamberi: /gamber|pesc/, uova: /uov|tuorl|album|frittata/ }[id]!;
    if (!w.test(text)) bad(r, `${id} non compare nei passaggi`);
  }
}

it('ricettario coerente', () => {
  if (process.env.CATALOGO_OUT) writeFileSync(process.env.CATALOGO_OUT, `${RECIPES.length} ricette\n${problems.join('\n')}`);
  expect(problems).toEqual([]);
});
it('almeno 1200 ricette', () => { expect(RECIPES.length).toBeGreaterThanOrEqual(1200); });
