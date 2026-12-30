import { monthOf, recipeSeason } from './season';
import { nutrition, recipeTags, type Lookup, type Recipe } from './recipes';

/** Un'etichetta colorata: il colore è una classe CSS (t-sole, t-prato…) */
export interface TagDef { id: string; name: string; emoji: string; color: string }
export const TAGS = {
  veloce: { id: 'veloce', name: 'Veloce', emoji: '⚡', color: 'sole' },
  economico: { id: 'economico', name: 'Economico', emoji: '🪙', color: 'lime' },
  proteico: { id: 'proteico', name: 'Proteico', emoji: '💪', color: 'corallo' },
  leggero: { id: 'leggero', name: 'Leggero', emoji: '🪶', color: 'cielo' },
  stagione: { id: 'stagione', name: 'Di stagione', emoji: '🍂', color: 'prato' },
  vegano: { id: 'vegano', name: 'Vegano', emoji: '🌱', color: 'menta' },
  vegetariano: { id: 'vegetariano', name: 'Vegetariano', emoji: '🥕', color: 'menta' },
  classico: { id: 'classico', name: 'Classico', emoji: '⭐', color: 'miele' },
  creativo: { id: 'creativo', name: 'Creativo', emoji: '🎨', color: 'viola' },
  comfort: { id: 'comfort', name: 'Comfort food', emoji: '🧡', color: 'pesca' },
  bambini: { id: 'bambini', name: 'Piace ai bimbi', emoji: '🧸', color: 'rosa' },
  anticipo: { id: 'anticipo', name: 'Si prepara prima', emoji: '⏰', color: 'cielo' },
  piccante: { id: 'piccante', name: 'Piccante', emoji: '🌶️', color: 'corallo' },
  'senza-glutine': { id: 'senza-glutine', name: 'Senza glutine', emoji: '🌾', color: 'miele' },
  'senza-lattosio': { id: 'senza-lattosio', name: 'Senza latticini', emoji: '🥛', color: 'cielo' },
} satisfies Record<string, TagDef>;
export type TagId = keyof typeof TAGS;

export interface TagInput { look: Lookup; cost: number; today: string; factor?: number }
/** Etichette calcolate dai dati della ricetta, dalla più utile alla meno utile */
export function tagsOf(r: Recipe, { look, cost, today, factor = 1 }: TagInput): TagId[] {
  const n = nutrition(r, look), t = recipeTags(r, look), out: TagId[] = [];
  const known = !n.partial, breakfast = r.meals.length === 1 && r.meals[0] === 'B';
  if (r.time <= 15) out.push('veloce');
  if (cost > 0 && cost <= (breakfast ? 0.9 : 1.6)) out.push('economico');
  // tante proteine anche rispetto alle calorie: altrimenti basta un piatto abbondante
  if (known && n.prot * factor >= (breakfast ? 20 : 30) && (n.prot * 4) / n.kcal >= (breakfast ? 0.2 : 0.25)) out.push('proteico');
  if (known && n.kcal * factor < (breakfast ? 340 : 520)) out.push('leggero');
  const s = recipeSeason(r, monthOf(today));
  if (s.best > 0 && !s.out) out.push('stagione');
  for (const x of ['creativo', 'classico', 'comfort', 'bambini'] as const) if (r.tags.includes(x)) out.push(x);
  if (t.has('piccante')) out.push('piccante');
  if (known) {
    const meat = ['carne', 'pesce', 'crostacei'].some((x) => t.has(x));
    if (!meat) out.push(t.has('animale') ? 'vegetariano' : 'vegano');
    if (!t.has('glutine')) out.push('senza-glutine');
    if (!t.has('latticini')) out.push('senza-lattosio');
  }
  if (r.tags.includes('anticipo')) out.push('anticipo');
  return out;
}
/** Le due o tre che stanno su una scheda */
export const cardTags = (xs: TagId[], max = 2) => xs.filter((x) => !['senza-glutine', 'senza-lattosio', 'vegetariano', 'classico'].includes(x)).slice(0, max);
