import { INGREDIENTS } from '../data/ingredients';
import { http } from './native';
import { mentions, norm } from './parse';
import { addDays, today } from './dates';
import { useStore } from './store';
import type { Observed, ObservedMap } from './prices';

/**
 * Open Prices (Open Food Facts): prezzi reali fotografati nei negozi, dati aperti ODbL.
 * È l'unica fonte pubblica e aggiornata di continuo che copra i supermercati italiani.
 */
const API = 'https://prices.openfoodfacts.org/api/v1/prices';
interface Row {
  price: number; date: string; price_is_discounted: boolean; category_tag: string | null; price_per: string | null;
  product: { product_name?: string; quantity?: string | null; product_quantity: number | null; product_quantity_unit: string | null; categories_tags: string[] } | null;
  location: { osm_name: string; osm_brand: string | null; osm_address_city: string | null } | null;
}

const BY_TAG = new Map<string, string>();
for (const i of INGREDIENTS) if (i.off && !BY_TAG.has(i.off)) BY_TAG.set(i.off, i.id);
/** Prodotti trasformati che condividono la categoria ma non sono l'ingrediente base */
const NOT = /aromatizzat|gusto|ripien|condit|gluten|senza glutine|bio\b|biologic|kit|snack|dessert|bevanda al|\bpronto\b|\bzuppa\b|lavastoviglie|grissin|crostin|protein|composto/;
/** Gusti e varianti: valgono solo se fanno parte dell'ingrediente (la crema di nocciole sì, il kefir ai mirtilli no) */
const FLAVOUR = /mirtill|fragol|lampon|barbabiet|cacao|vaniglia|nocciol|pistacch|caffe|plant.based|monoporzion|lattosio|tartuf/;

export function matchRow(r: Row): { id: string; obs: Observed } | null {
  if (!r.location || !(r.price > 0)) return null;
  const tags = r.category_tag ? [r.category_tag] : (r.product?.categories_tags ?? []);
  // dalla categoria più specifica alla più generica
  const tag = [...tags].reverse().find((t) => BY_TAG.has(t));
  if (!tag) return null;
  const i = INGREDIENTS.find((x) => x.id === BY_TAG.get(tag))!;
  const name = r.product?.product_name;
  const extra = name && FLAVOUR.exec(norm(name));
  if (name && (NOT.test(norm(name)) || !mentions(name, i.id) || (extra && !norm(i.name).includes(extra[0])))) return null;
  if (!name && !r.category_tag) return null;
  let unit: number;
  if (r.category_tag) { if (r.price_per !== 'KILOGRAM' || i.unit === 'pz') return null; unit = r.price / 1000; }
  else { const q = r.product?.product_quantity; if (!q || q < 5 || i.unit === 'pz') return null; unit = r.price / q; }
  // scarta i valori palesemente fuori scala (formati letti male, prodotti diversi)
  const ref = (i.price ?? 0) / i.pack;
  if (!ref || unit < ref * 0.4 || unit > ref * 2.5) return null;
  const l = r.location;
  return { id: i.id, obs: { unit, date: r.date, brand: `${l.osm_brand ?? ''} ${l.osm_name}`, place: [l.osm_name, l.osm_address_city].filter(Boolean).join(', ') } };
}

export async function refreshObserved(force = false): Promise<number> {
  const s = useStore.getState();
  if (!force && s.observedAt === today()) return Object.values(s.observed).flat().length;
  const url = (p: number) => `${API}?currency=EUR&location__osm_address_country_code=IT&date__gte=${addDays(today(), -365)}&order_by=-date&size=100&page=${p}`;
  const load = async (p: number) => { const r = await http(url(p), { headers: { 'User-Agent': 'MealPlanner/1.0 (Android app)' } }); if (r.status !== 200) throw new Error(String(r.status)); return JSON.parse(r.text) as { items: Row[]; pages: number }; };
  const first = await load(1);
  const rest = await Promise.all(Array.from({ length: Math.min(first.pages, 20) - 1 }, (_, k) => load(k + 2)));
  const map: ObservedMap = {};
  for (const row of [first, ...rest].flatMap((x) => x.items)) { const m = matchRow(row); if (m) (map[m.id] ??= []).push(m.obs); }
  useStore.setState({ observed: map, observedAt: today() });
  return Object.values(map).flat().length;
}
