import type { Ingredient } from '../lib/types';
const nf = (n: number, d = 0) => n.toLocaleString('it-IT', { maximumFractionDigits: d });
const half = (n: number) => { if (n >= 4) return String(Math.round(n)); const r = Math.round(n * 2) / 2; const w = Math.floor(r); return r === w ? String(w) : w ? `${w} e ½` : '½'; };

/** Quantità leggibile in cucina: "200 g", "1,2 kg", "2 (circa 380 g)", "1 cucchiaio" */
export function fmtQty(i: Ingredient, q: number): string {
  if (i.unit === 'pz') {
    if (i.id === 'aglio') return `${half(Math.max(q, 0.5))} ${q > 1 ? 'spicchi' : 'spicchio'}`;
    return half(Math.max(q, 0.5));
  }
  if (i.dept === 'K' && i.unit === 'g' && q < 12) return q < 1.5 ? 'q.b.' : `${nf(q)} g`;
  if (i.dept === 'K' && i.unit === 'ml' && q < 60) { const c = q / 12; return c < 0.8 ? '1 cucchiaino' : `${half(c)} ${c >= 1.75 ? 'cucchiai' : 'cucchiaio'}`; }
  const big = q >= 1000;
  const main = big ? `${nf(q / 1000, 2)} ${i.unit === 'g' ? 'kg' : 'l'}` : `${nf(q < 20 ? q : Math.round(q / 5) * 5)} ${i.unit}`;
  if (i.dept === 'V' && i.gpp >= 60 && q >= i.gpp * 0.4) return `${main} (circa ${half(Math.max(q / i.gpp, 0.5))})`;
  return main;
}
/** Contenuto di n confezioni */
export function fmtPack(i: Ingredient, packs: number, pack: number): string {
  if (i.dept === 'V' && i.gpp && pack === i.gpp) return packs === 1 ? '1 pezzo' : `${packs} pezzi`;
  const one = i.unit === 'pz' ? (i.id === 'aglio' ? '1 testa' : `da ${pack}`) : pack >= 1000 ? `da ${nf(pack / 1000, 2)} ${i.unit === 'g' ? 'kg' : 'l'}` : `da ${nf(pack, 1)} ${i.unit}`;
  return i.id === 'aglio' ? (packs === 1 ? '1 testa' : `${packs} teste`) : `${packs} × ${one}`;
}
export const relDay = (d: number) => (d < -1 ? `scaduto da ${-d} giorni` : d === -1 ? 'scaduto ieri' : d === 0 ? 'da usare oggi' : d === 1 ? 'da usare entro domani' : `da usare entro ${d} giorni`);
