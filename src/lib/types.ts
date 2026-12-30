import type { Cuisine, MealType, Tool, Recipe } from '../data/recipes';
import type { Ingredient } from '../data/ingredients';

export type StoreId = 'esselunga' | 'coop' | 'conad' | 'carrefour';
export type Goal = 'mantenimento' | 'dieta' | 'massa';
export type Diet = 'tutto' | 'vegetariana' | 'vegana' | 'pescetariana';
export type Activity = 'bassa' | 'media' | 'alta';

export interface Profile {
  motive: string;
  blockers: string[];
  adults: number;
  kids: number;
  store: StoreId;
  meals: MealType[];
  /** 0 = lunedì … 6 = domenica */
  days: number[];
  goal: Goal;
  body: { sex: 'd' | 'u'; age: number; height: number; weight: number; activity: Activity } | null;
  /** se impostato vince sul calcolo automatico */
  kcalManual: number | null;
  budget: number;
  diet: Diet;
  allergies: string[];
  dislikes: string[];
  maxTime: number;
  tools: Tool[];
  cuisines: Partial<Record<Cuisine, boolean>>;
}

export interface Slot {
  /** data ISO yyyy-mm-dd */
  date: string;
  meal: MealType;
  recipeId: string;
  /** moltiplicatore della porzione adulta (obiettivo calorico) */
  factor: number;
  locked?: boolean;
  cooked?: boolean;
  /** giorno passato senza cucinarla */
  skipped?: boolean;
}

export interface Plan { week: string; slots: Slot[]; createdAt: number }

/** Confezione comprata e non finita: la app la segue da sola per riusarla nei piatti successivi */
export interface PantryLot {
  uid: string;
  id: string;
  qty: number;
  /** data in cui è stata aperta la confezione */
  opened: string | null;
  bought: string;
  /** porzionata e messa in freezer prima della scadenza */
  frozen?: boolean;
}

export interface UserPrice { price: number; pack: number; date: string }
export type PriceSource = 'verificato' | 'rilevato' | 'stima' | 'mancante';
export interface PriceInfo { price: number; pack: number; source: PriceSource; date?: string; note?: string }

export type { Recipe, Ingredient, Cuisine, MealType, Tool };
