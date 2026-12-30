import { ING, type Ingredient } from './ingredients';

export type Cuisine = 'it' | 'me' | 'eu' | 'am' | 'as' | 'mx' | 'in' | 'mo';
export type MealType = 'B' | 'P' | 'C';
export type Tool = 'f' | 'a' | 'r' | 'm';

export interface RecipeIng { id: string; qty: number }
export interface Recipe {
  id: string;
  name: string;
  cuisine: Cuisine;
  /** paese d'origine (ISO a due lettere), se ne ha uno preciso */
  from?: string;
  meals: MealType[];
  time: number;
  tools: Tool[];
  tags: string[];
  /** quantità per una porzione adulta */
  ings: RecipeIng[];
  steps: string[];
  photo?: string;
  /** pagina da cui la ricetta è importata oppure tradotta e adattata */
  source?: string;
  sourceName?: string;
  user?: boolean;
}

export const CUISINES: Record<Cuisine, { name: string; emoji: string; ex: string }> = {
  it: { name: 'Italiana', emoji: '🍝', ex: 'Pasta, risotti, comfort food' },
  me: { name: 'Mediterranea', emoji: '🫒', ex: 'Grecia, Spagna, Marocco, Libano' },
  eu: { name: 'Europea', emoji: '🥘', ex: 'Francia, Germania, Nord ed Est' },
  as: { name: 'Asiatica', emoji: '🍜', ex: 'Saltati in padella, noodles, bowl' },
  in: { name: 'Indiana', emoji: '🍛', ex: 'Curry, dal, spezie' },
  mx: { name: 'Messicana', emoji: '🌮', ex: 'Tacos, fajitas, chili' },
  am: { name: 'Americana', emoji: '🍔', ex: 'Stati Uniti, Caraibi, Sudamerica' },
  mo: { name: 'Creativa', emoji: '🌍', ex: 'Incontri di sapori e idee nuove' },
};
export const MEALS: Record<MealType, { name: string; emoji: string; hint: string }> = {
  B: { name: 'Colazione', emoji: '🥣', hint: "Porridge, toast, yogurt" },
  P: { name: 'Pranzo', emoji: '🥗', hint: 'Bowl, insalate, primi veloci' },
  C: { name: 'Cena', emoji: '🍝', hint: 'Quasi tutti iniziano da qui' },
};
export const TOOLS: Record<Tool, { name: string; emoji: string }> = {
  f: { name: 'Forno', emoji: '🔥' },
  a: { name: 'Friggitrice ad aria', emoji: '🍟' },
  r: { name: 'Frullatore', emoji: '🥤' },
  m: { name: 'Microonde', emoji: '📡' },
};

export { RECIPES } from './catalogo';

export type Lookup = (id: string) => Ingredient | undefined;
export const baseLookup: Lookup = (id) => ING[id];

export interface Nutrition { kcal: number; prot: number; carb: number; fat: number; partial: boolean }
export const gramsOf = (i: Ingredient, qty: number) => (i.unit === 'pz' ? qty * (i.gpp || 50) : qty);

const NUT = new WeakMap<Recipe, Nutrition>(), TAGS = new WeakMap<Recipe, Set<string>>();
/** Le ricette del catalogo non cambiano mai: i conti si fanno una volta sola */
export function nutrition(r: Recipe, look: Lookup = baseLookup): Nutrition {
  if (r.user) return count(r, look);
  let n = NUT.get(r);
  if (!n) NUT.set(r, (n = count(r, look)));
  return n;
}
function count(r: Recipe, look: Lookup): Nutrition {
  const n: Nutrition = { kcal: 0, prot: 0, carb: 0, fat: 0, partial: false };
  for (const { id, qty } of r.ings) {
    const i = look(id);
    if (!i || i.custom) { n.partial = true; continue; }
    const g = gramsOf(i, qty) / 100;
    n.kcal += i.kcal * g; n.prot += i.prot * g; n.carb += i.carb * g; n.fat += i.fat * g;
  }
  return n;
}

export function recipeTags(r: Recipe, look: Lookup = baseLookup): Set<string> {
  const make = () => new Set(r.ings.flatMap((x) => look(x.id)?.tags ?? []));
  if (r.user) return make();
  let t = TAGS.get(r);
  if (!t) TAGS.set(r, (t = make()));
  return t;
}
