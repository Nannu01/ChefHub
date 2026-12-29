import { baseLookup, type Lookup } from '../data/recipes';
import type { Ingredient, PriceInfo, StoreId, UserPrice } from './types';

export interface Store {
  id: StoreId; name: string; color: string; ink: string;
  /** indice Altroconsumo 2026, prodotti di marca (100 = catena più conveniente) */
  index: number;
  brands: RegExp;
  search: (q: string) => string;
}

export const STORES: Record<StoreId, Store> = {
  esselunga: { id: 'esselunga', name: 'Esselunga', color: '#0B4EA2', ink: '#fff', index: 101, brands: /esselunga/i, search: (q) => `https://spesaonline.esselunga.it/commerce/nav/supermercato/store/ricerca/${encodeURIComponent(q)}` },
  coop: { id: 'coop', name: 'Coop', color: '#E2001A', ink: '#fff', index: 102, brands: /\bcoop\b|ipercoop/i, search: (q) => `https://www.coopshop.it/search?q=${encodeURIComponent(q)}` },
  carrefour: { id: 'carrefour', name: 'Carrefour', color: '#1E5BC6', ink: '#fff', index: 103, brands: /carrefour/i, search: (q) => `https://www.carrefour.it/search?q=${encodeURIComponent(q)}` },
  conad: { id: 'conad', name: 'Conad', color: '#F2A900', ink: '#3a1d00', index: 104, brands: /conad/i, search: (q) => `https://spesaonline.conad.it/search?query=${encodeURIComponent(q)}` },
};
export const STORE_LIST = Object.values(STORES);
const REF_INDEX = 102.5;

/** Un prezzo reale rilevato (Open Prices), già riportato a €/unità base */
export interface Observed { unit: number; date: string; place: string; brand: string }
export type ObservedMap = Record<string, Observed[]>;
export type UserPrices = Partial<Record<StoreId, Record<string, UserPrice>>>;

export interface PriceCtx { store: StoreId; user: UserPrices; observed: ObservedMap; look?: Lookup }

const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Prezzo di una confezione, dal dato più affidabile al meno affidabile:
 * 1. verificato dall'utente in quella catena
 * 2. rilevato di recente in un negozio della stessa catena
 * 3. stima di riferimento × indice della catena, corretta con i rilevamenti delle altre
 */
export function priceOf(i: Ingredient, ctx: PriceCtx): PriceInfo {
  const u = ctx.user[ctx.store]?.[i.id];
  if (u) return { price: u.price, pack: u.pack, source: 'verificato', date: u.date };
  const s = STORES[ctx.store];
  const obs = ctx.observed[i.id] ?? [];
  const mine = obs.filter((o) => s.brands.test(o.brand));
  if (mine.length) {
    const last = [...mine].sort((a, b) => b.date.localeCompare(a.date))[0];
    return { price: r2(median(mine.map((o) => o.unit)) * i.pack), pack: i.pack, source: 'rilevato', date: last.date, note: last.place };
  }
  if (i.price == null) return { price: 0, pack: i.pack, source: 'mancante' };
  let base = i.price;
  // con almeno 3 rilevamenti spostiamo la stima a metà strada verso il mercato reale
  if (obs.length >= 3) base = (base + median(obs.map((o) => o.unit)) * i.pack) / 2;
  return { price: r2((base * s.index) / REF_INDEX), pack: i.pack, source: 'stima' };
}

export const unitCost = (p: PriceInfo) => p.price / p.pack;

/** Costo del solo cibo usato in una porzione */
export function portionCost(ings: { id: string; qty: number }[], ctx: PriceCtx): number {
  const look = ctx.look ?? baseLookup;
  return ings.reduce((t, x) => { const i = look(x.id); return i ? t + unitCost(priceOf(i, ctx)) * x.qty : t; }, 0);
}
export const eur = (n: number) => n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
