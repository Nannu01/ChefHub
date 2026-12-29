import { Check, Minus, Plus, X } from 'lucide-react';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { create } from 'zustand';
import photos from '../data/photos.json';
import type { MealType, Recipe, Slot, StoreId } from '../lib/types';
import { STORES } from '../lib/prices';
import type { ParsedRecipe } from '../lib/parse';

// ───────────── Navigazione ─────────────
export type Tab = 'home' | 'week' | 'shop' | 'recipes';
export type View =
  | { t: 'recipe'; id: string; slot?: Slot }
  | { t: 'cook'; id: string; slot?: Slot }
  | { t: 'create' } | { t: 'import'; text?: string } | { t: 'fridge'; image?: string }
  | { t: 'edit'; draft: ParsedRecipe | null; id?: string }
  | { t: 'swap'; slot: Slot } | { t: 'addto'; recipeId: string } | { t: 'pick'; date: string; meal: MealType }
  | { t: 'price'; id: string } | { t: 'compare'; week: string } | { t: 'lot'; uid?: string }
  | { t: 'profile' } | { t: 'wizard' } | { t: 'ai' } | { t: 'credits' } | { t: 'update' };
interface UI { tab: Tab; stack: View[]; toast: string; week: string }
export const useUI = create<UI>(() => ({ tab: 'home', stack: [], toast: '', week: '' }));
export const go = (v: View) => useUI.setState((s) => ({ stack: [...s.stack, v] }));
export const back = () => useUI.setState((s) => ({ stack: s.stack.slice(0, -1) }));
export const swapView = (v: View) => useUI.setState((s) => ({ stack: [...s.stack.slice(0, -1), v] }));
export const home = (tab: Tab) => useUI.setState({ tab, stack: [] });
let tt: ReturnType<typeof setTimeout>;
export const toast = (m: string) => { useUI.setState({ toast: m }); clearTimeout(tt); tt = setTimeout(() => useUI.setState({ toast: '' }), Math.min(4500, 1400 + m.length * 35)); };

// ───────────── Pezzi base ─────────────
export const Tick = ({ on, round }: { on: boolean; round?: boolean }) => <span className={`tick ${on ? 'on' : ''} ${round ? 'circ' : ''}`}>{on && <Check size={16} strokeWidth={3.5} />}</span>;

export function Opt({ emoji, title, hint, on, onClick, v, tile, right }: { emoji?: ReactNode; title: ReactNode; hint?: ReactNode; on?: boolean; onClick: () => void; v?: boolean; tile?: boolean; right?: ReactNode }) {
  return (
    <button className={`opt ${on ? 'on' : ''} ${v ? 'v' : ''} ${tile ? 'tile' : ''}`} onClick={onClick} aria-pressed={on}>
      {emoji && <span className="em">{emoji}</span>}
      {tile ? title : <span className="grow"><h3>{title}</h3>{hint && <span className="muted sm">{hint}</span>}</span>}
      {!tile && (right ?? (on !== undefined && <Tick on={on} round={v} />))}
    </button>
  );
}
export function Stepper({ value, set, min = 0, max = 12, label }: { value: number; set: (n: number) => void; min?: number; max?: number; label: string }) {
  return (
    <span className="row g8">
      <button className="icon-btn" aria-label={`Meno ${label}`} disabled={value <= min} style={{ opacity: value <= min ? 0.4 : 1 }} onClick={() => set(value - 1)}><Minus size={18} /></button>
      <b className="num c" style={{ fontSize: 21, minWidth: 26 }}>{value}</b>
      <button className="icon-btn" aria-label={`Più ${label}`} disabled={value >= max} onClick={() => set(value + 1)}><Plus size={18} /></button>
    </span>
  );
}
export const Range = ({ value, set, min, max, step = 1, label }: { value: number; set: (n: number) => void; min: number; max: number; step?: number; label: string }) =>
  <input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={(e) => set(+e.target.value)} style={{ '--p': `${((value - min) / (max - min)) * 100}%` } as CSSProperties} />;
export const Seg = <T extends string>({ value, set, opts }: { value: T; set: (v: T) => void; opts: [T, string][] }) =>
  <div className="seg" role="tablist">{opts.map(([k, n]) => <button key={k} role="tab" aria-selected={k === value} className={k === value ? 'on' : ''} onClick={() => set(k)}>{n}</button>)}</div>;
export const Bar = ({ pct, over }: { pct: number; over?: boolean }) => <div className={`bar ${over ? 'over' : ''}`}><i style={{ width: `${Math.min(100, Math.max(2, pct))}%` }} /></div>;

export function Sheet({ children, title, onClose = back }: { children: ReactNode; title?: ReactNode; onClose?: () => void }) {
  return (<>
    <div className="scrim" onClick={onClose} />
    <div className="sheet" role="dialog" aria-modal="true"><div className="grab" /><div className="in">
      {title && <div className="row between"><h2 className="grow">{title}</h2><button className="icon-btn" aria-label="Chiudi" onClick={onClose}><X size={19} /></button></div>}
      {children}
    </div></div>
  </>);
}
export function Full({ title, children, foot, onClose = back }: { title?: ReactNode; children: ReactNode; foot?: ReactNode; onClose?: () => void }) {
  return (
    <div className="full"><div className="page">
      {title && <div className="row"><button className="icon-btn" aria-label="Indietro" onClick={onClose}><X size={20} /></button><h2 className="grow">{title}</h2></div>}
      {children}
    </div>{foot && <div className="full-foot">{foot}</div>}</div>
  );
}

// ───────────── Foto dei piatti ─────────────
export interface PhotoCredit { by: string; lic: string; url: string; page: string }
export const PHOTOS = photos as Record<string, PhotoCredit>;
const BG = [['#F9D9A8', '#E8894F'], ['#CDE7B0', '#5DAA62'], ['#FCE3B4', '#E8A317'], ['#F7C6B0', '#D2502A'], ['#D5E8DC', '#2E7D4F'], ['#F3DFC1', '#B98046']];
const EMO: [RegExp, string][] = [
  [/pizza/, '🍕'], [/tacos|taco/, '🌮'], [/burrito|fajitas|wrap|piadina|quesadilla/, '🌯'], [/risotto|riso/, '🍚'], [/curry|dal |chili|shakshuka/, '🍛'], [/noodle/, '🍜'], [/spaghetti|pasta|penne|lasagne|bucatini|gnocchi|tortellini|cacio/, '🍝'],
  [/zuppa|minestrone|vellutata|porridge/, '🥣'], [/pancake/, '🥞'], [/uova|frittata|omelette/, '🍳'], [/toast|pane|sandwich/, '🥪'], [/insalata|bowl|caprese/, '🥗'], [/pollo|tacchino/, '🍗'], [/hamburger/, '🍔'], [/salmone|merluzzo|orata|tonno|pesce/, '🐟'],
  [/gamber|cozze/, '🦐'], [/torta|quiche|crostata/, '🥧'], [/yogurt|chia|oats/, '🥣'], [/frullato/, '🥤'], [/polpette|manzo|lonza|saltimbocca|straccetti|bresaola|salsiccia/, '🥩'], [/biscott/, '🍪'],
];
export function Photo({ r, className = '', children }: { r?: Recipe; className?: string; children?: ReactNode }) {
  const [bad, setBad] = useState(false);
  const src = r?.user ? r.photo : r && PHOTOS[r.id] ? r.photo : undefined;
  useEffect(() => setBad(false), [src]);
  const h = [...(r?.id ?? 'x')].reduce((a, c) => a + c.charCodeAt(0), 0);
  const [a, b] = BG[h % BG.length];
  return (
    <span className={`photo ${className}`} style={src && !bad ? undefined : { background: `radial-gradient(circle at 32% 25%, ${a}, ${b})` }}>
      {src && !bad ? <img src={src} alt="" loading="lazy" onError={() => setBad(true)} /> : <span aria-hidden>{EMO.find(([re]) => re.test(r?.name.toLowerCase() ?? ''))?.[1] ?? '🍽️'}</span>}
      {children}
    </span>
  );
}
export const StoreLogo = ({ id, size = 46 }: { id: StoreId; size?: number }) => {
  const s = STORES[id];
  return <span className="logo-s" style={{ background: s.color, color: s.ink, width: size, height: size, fontSize: size * 0.42, borderRadius: size * 0.3 }} aria-hidden>{s.name[0]}</span>;
};
export const Empty = ({ emoji, title, text, children }: { emoji: string; title: string; text: string; children?: ReactNode }) =>
  <div className="card col c" style={{ alignItems: 'center', padding: '30px 22px' }}><span style={{ fontSize: 46 }}>{emoji}</span><h2>{title}</h2><p className="muted">{text}</p>{children}</div>;
