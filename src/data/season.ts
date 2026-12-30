/**
 * Stagioni di frutta e verdura nei supermercati italiani.
 * "best" = mesi di piena stagione (più buona, meno cara); "sold" = mesi in cui si trova senza fatica, anche importata.
 * Chi non è in elenco si trova tutto l'anno a prezzo stabile (banane, carote, patate, limoni, insalate…).
 */
type M = [best: string, sold?: string];
const S: Record<string, M> = {
  zucchine: ['4-10'], melanzane: ['6-10'], peperoni: ['6-10'], pomodorini: ['5-10'], pomodori: ['6-9'], cetrioli: ['5-9'],
  spinaci: ['10-5'], rucola: ['4-10'], broccoli: ['10-4'], cavolfiore: ['10-4'], zucca: ['9-3'], funghi: ['9-12'], porri: ['9-4'], finocchi: ['10-5'],
  cavolo_nero: ['11-3', '9-4'], asparagi: ['3-6', '2-7'], fagiolini: ['5-10'], radicchio: ['10-3'], cavolo_cappuccio: ['10-5'], cavolo_viola: ['10-5'], verza: ['10-3', '9-4'],
  cavoletti: ['10-2', '9-3'], bietole: ['3-11'], cicoria: ['10-4'], cime_rapa: ['10-3', '9-4'], carciofi: ['11-4', '10-5'], sedano_rapa: ['10-3', '9-5'], ravanelli: ['3-10'], cipollotti: ['3-8'],
  fragole: ['4-6', '2-7'], arance: ['11-5'], mele: ['9-4'], pere: ['8-3'], mango: ['5-10'], pesche: ['6-9', '5-9'], albicocche: ['6-7', '5-8'], uva: ['8-11', '7-12'], kiwi: ['11-5'],
  melograno: ['10-1', '9-2'], fichi: ['8-9', '7-10'], prugne: ['7-9', '6-10'], ciliegie: ['5-7', '5-7'], melone: ['6-8', '5-9'], anguria: ['6-8', '5-9'], pompelmo: ['11-5'],
};
const parse = (r?: string) => {
  if (!r) return null;
  const [a, b] = r.split('-').map(Number), out = new Set<number>();
  for (let m = a; ; m = (m % 12) + 1) { out.add(m); if (m === b) break; }
  return out;
};
const MAP = new Map(Object.entries(S).map(([id, [b, s]]) => [id, { best: parse(b)!, sold: parse(s) }]));

/** 1 = di stagione, 0 = neutro o disponibile, -1 = fuori stagione ma si trova, -2 = difficile da trovare */
export function seasonOf(id: string, month: number): 1 | 0 | -1 | -2 {
  const x = MAP.get(id);
  if (!x) return 0;
  if (x.best.has(month)) return 1;
  return x.sold && !x.sold.has(month) ? -2 : -1;
}
export const monthOf = (iso: string) => +iso.slice(5, 7);
export function recipeSeason(r: { ings: { id: string; qty: number }[] }, month: number) {
  const xs = r.ings.map((x) => seasonOf(x.id, month));
  return { sold: !xs.includes(-2), best: xs.filter((x) => x === 1).length, out: xs.filter((x) => x < 0).length };
}
export const SEASONAL_IDS = [...MAP.keys()];
