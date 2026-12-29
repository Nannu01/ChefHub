import { RAW_RECIPES } from './recipes.raw';
import { ING, type Ingredient } from './ingredients';

export type Cuisine = 'it' | 'me' | 'as' | 'mx' | 'in' | 'mo';
export type MealType = 'B' | 'P' | 'C';
export type Tool = 'f' | 'a' | 'r' | 'm';

export interface RecipeIng { id: string; qty: number }
export interface Recipe {
  id: string;
  name: string;
  cuisine: Cuisine;
  meals: MealType[];
  time: number;
  tools: Tool[];
  tags: string[];
  /** quantità per una porzione adulta */
  ings: RecipeIng[];
  steps: string[];
  photo?: string;
  source?: string;
  user?: boolean;
}

export const CUISINES: Record<Cuisine, { name: string; emoji: string; ex: string }> = {
  it: { name: 'Italiana', emoji: '🍝', ex: 'Pasta, risotti, comfort food' },
  me: { name: 'Mediterranea', emoji: '🐟', ex: 'Pesce, bowl, insalate' },
  as: { name: 'Asiatica', emoji: '🍜', ex: 'Saltati in padella, noodles' },
  mx: { name: 'Messicana', emoji: '🌮', ex: 'Tacos, fajitas, chili' },
  in: { name: 'Indiana', emoji: '🍛', ex: 'Curry, dal, spezie' },
  mo: { name: 'Dal mondo', emoji: '🌍', ex: 'Piatti semplici e internazionali' },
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

export const RECIPES: Recipe[] = RAW_RECIPES.trim().split(/\n\s*\n/).map((b) => {
  const [head, ings, steps] = b.trim().split('\n');
  const [id, name, cuisine, meals, time, tools, tags] = head.split('|');
  return {
    id, name, cuisine: cuisine as Cuisine, meals: [...meals] as MealType[], time: +time,
    tools: [...tools] as Tool[], tags: tags ? tags.split(',') : [],
    ings: ings.split(',').map((x) => { const [i, q] = x.trim().split(' '); return { id: i, qty: +q }; }),
    steps: steps.split(' / ').map((s) => s.trim()),
    photo: `ricette/${id}.webp`,
  };
});

export type Lookup = (id: string) => Ingredient | undefined;
export const baseLookup: Lookup = (id) => ING[id];

export interface Nutrition { kcal: number; prot: number; carb: number; fat: number; partial: boolean }
export const gramsOf = (i: Ingredient, qty: number) => (i.unit === 'pz' ? qty * (i.gpp || 50) : qty);

export function nutrition(r: Recipe, look: Lookup = baseLookup): Nutrition {
  const n: Nutrition = { kcal: 0, prot: 0, carb: 0, fat: 0, partial: false };
  for (const { id, qty } of r.ings) {
    const i = look(id);
    if (!i || i.custom) { n.partial = true; continue; }
    const g = gramsOf(i, qty) / 100;
    n.kcal += i.kcal * g; n.prot += i.prot * g; n.carb += i.carb * g; n.fat += i.fat * g;
  }
  return n;
}

export const recipeTags = (r: Recipe, look: Lookup = baseLookup): Set<string> =>
  new Set(r.ings.flatMap((x) => look(x.id)?.tags ?? []));
