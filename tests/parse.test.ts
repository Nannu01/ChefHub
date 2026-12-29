import { describe, expect, test } from 'vitest';
import { matchIngredient, parseHtml, parseIngredient, parseText } from '../src/lib/parse';
import { cleanCaption, firstLink, platform } from '../src/lib/import';
import { cleanUrl } from '../src/lib/ai';

describe('ingredienti', () => {
  test.each([
    ['200 g di spaghetti', 'spaghetti', 200], ['Anelli Siciliani 350 g', 'penne', 350], ['2 uova', 'uova', 2], ['Sale fino q.b.', 'sale', null],
    ['1 cucchiaio di olio extravergine d’oliva', 'olio', 12], ['½ cipolla rossa', 'cipolla_rossa', 75], ['1 kg di patate', 'patate', 1000], ['3 spicchi d’aglio', 'aglio', 3],
    ['Manzo (macinato) 200 g', 'fettine_manzo', 200], ['- 1,5 l di brodo vegetale', 'dado', 1500], ['250ml latte di cocco', 'latte_cocco', 250], ['1 scatola di ceci', 'ceci', 240],
    ['2-3 zucchine medie', 'zucchine', 500], ['100 g di burro', 'burro', 100], ['Parmigiano Reggiano DOP grattugiato 50 g', 'parmigiano', 50], ['1 bustina di zafferano', 'zafferano', 0.5],
    ['300 g di petto di pollo', 'petto_pollo', 300], ['150 g di farina 00', 'farina', 150], ['Passata di pomodoro 400 g', 'passata', 400], ['1 cucchiaino di curcuma', 'curcuma', 4], ['20 g di pistacchi', null, 20],
  ])('%s', (raw, id, qty) => { const p = parseIngredient(raw); expect(p.id).toBe(id); expect(p.qty).toBe(qty); });
  test('singolari e plurali', () => {
    for (const [a, b] of [['zucchina', 'zucchine'], ['peperone rosso', 'peperoni'], ['uovo', 'uova'], ['carota', 'carote'], ['funghi champignon', 'funghi'], ['burro d’arachidi', 'burro_arachidi']]) expect(matchIngredient(a)).toBe(b);
  });
});

test('didascalia social', () => {
  const r = parseText(`Pasta cremosa zucchine e gamberi 🍤😍
Pronta in 20 minuti!

Ingredienti per 2 persone:
▪️ 180 g di pasta
▪️ 2 zucchine
▪️ 200 g di gamberi
▪️ 1 spicchio d'aglio
▪️ olio evo q.b.

Procedimento:
1. Taglia le zucchine e rosolale con l'aglio.
2. Aggiungi i gamberi per 3 minuti.
3. Scola la pasta e salta tutto insieme.
#pasta #ricettefacili`);
  expect(r).toMatchObject({ name: 'Pasta cremosa zucchine e gamberi', servings: 2, time: 20, weak: false });
  expect(r.ings.map((i) => [i.id, i.qty])).toEqual([['penne', 180], ['zucchine', 400], ['gamberi', 200], ['aglio', 1], ['olio', null]]);
  expect(r.steps).toHaveLength(3);
  expect(r.steps[0]).toBe("Taglia le zucchine e rosolale con l'aglio.");
});
test('ingredienti su una riga sola', () => {
  const r = parseText('Frittata veloce\nIngredienti: 4 uova, 1 zucchina, 30 g parmigiano, sale\nSbatti le uova e cuoci tutto in padella per 10 minuti.');
  expect(r.ings.map((i) => i.id)).toEqual(['uova', 'zucchine', 'parmigiano', 'sale']);
  expect(r.steps).toEqual(['Sbatti le uova e cuoci tutto in padella per 10 minuti.']);
});
test('testo senza ricetta è segnalato come debole', () => expect(parseText('Che buona questa pizza! Seguimi per altre idee').weak).toBe(true));
test('schema.org anche dentro @graph', () => {
  const j = { '@graph': [{ '@type': 'WebPage' }, { '@type': ['Recipe'], name: 'Torta &amp; mele', recipeYield: ['6 porzioni'], totalTime: 'PT1H10M', recipeIngredient: ['3 mele', '200 g di farina 00'], recipeInstructions: [{ '@type': 'HowToSection', itemListElement: [{ '@type': 'HowToStep', text: 'Taglia <b>le mele</b>.' }] }], image: [{ url: 'https://x/y.jpg' }] }] };
  expect(parseHtml(`<script type="application/ld+json">${JSON.stringify(j)}</script>`, 'u')).toMatchObject({ name: 'Torta & mele', servings: 6, time: 70, steps: ['Taglia le mele.'], image: 'https://x/y.jpg' });
});
test('link e piattaforme', () => {
  expect(firstLink('Guarda! https://vm.tiktok.com/abc/ bello')).toBe('https://vm.tiktok.com/abc/');
  expect(platform('https://www.instagram.com/reel/x/')).toBe('instagram');
  expect(platform('https://notinstagram.com/x')).toBe('web');
  expect(cleanCaption('1,234 likes, 20 comments - chef_x il December 1, 2026: "Pasta al forno: buona"')).toBe('Pasta al forno: buona');
});
test('indirizzo del PC', () => {
  expect(cleanUrl('192.168.1.20')).toBe('http://192.168.1.20:11434');
  expect(cleanUrl('http://192.168.1.20:1234/v1/')).toBe('http://192.168.1.20:1234');
});
