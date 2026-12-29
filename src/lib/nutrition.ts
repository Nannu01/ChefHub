import type { Goal, MealType, Profile } from './types';

export const GOALS: Record<Goal, { name: string; emoji: string; hint: string; kcal: number; prot: number; fat: number }> = {
  mantenimento: { name: 'Mantenimento', emoji: '⚖️', hint: 'Mangi quanto consumi, in equilibrio', kcal: 1, prot: 1.2, fat: 0.3 },
  dieta: { name: 'Dieta', emoji: '🥗', hint: 'Circa il 20% in meno, con calma', kcal: 0.8, prot: 1.6, fat: 0.28 },
  massa: { name: 'Crescita muscolare', emoji: '💪', hint: 'Circa il 10% in più, con più proteine', kcal: 1.1, prot: 1.8, fat: 0.27 },
};
export const ACTIVITY = { bassa: 1.35, media: 1.55, alta: 1.75 };

export interface Targets { kcal: number; prot: number; carb: number; fat: number; tdee: number; floored: boolean }

/** Mifflin-St Jeor + livello di attività + obiettivo. Non è un consiglio medico. */
export function targets(p: Pick<Profile, 'goal' | 'body' | 'kcalManual'>): Targets {
  const g = GOALS[p.goal];
  const b = p.body;
  const tdee = b ? (10 * b.weight + 6.25 * b.height - 5 * b.age + (b.sex === 'u' ? 5 : -161)) * ACTIVITY[b.activity] : 2000;
  const floor = b?.sex === 'u' ? 1500 : 1200;
  let kcal = p.kcalManual ?? tdee * g.kcal;
  const floored = kcal < floor;
  kcal = Math.round(Math.max(kcal, floor) / 10) * 10;
  const prot = Math.min(g.prot * (b?.weight ?? 70), (kcal * 0.35) / 4);
  const fat = (kcal * g.fat) / 9;
  const carb = (kcal - prot * 4 - fat * 9) / 4;
  return { kcal, prot: Math.round(prot), carb: Math.round(carb), fat: Math.round(fat), tdee: Math.round(tdee), floored };
}

/** Quota della giornata coperta da ogni pasto. Il resto è lasciato a spuntini o pasti non pianificati. */
export const MEAL_SHARE: Record<MealType, number> = { B: 0.2, P: 0.4, C: 0.4 };
