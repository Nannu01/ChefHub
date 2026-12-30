import { Check, ChevronLeft, Minus, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { create } from 'zustand';
import photos from '../data/photos.json';
import { dishEmoji } from '../data/emoji';
import type { Cuisine } from '../data/recipes';
import { TAGS, type TagId } from '../data/tags';
import type { MealType, Recipe, Slot, StoreId } from '../lib/types';
import { STORES } from '../lib/prices';
import type { ParsedRecipe } from '../lib/parse';
import { Emo, Pot, type Mood } from './emo';
import { buzz } from './fx';

// ───────────── Navigazione ─────────────
export type Tab = 'home' | 'week' | 'shop' | 'recipes';
export type View =
  | { t: 'recipe'; id: string; slot?: Slot }
  | { t: 'cook'; id: string; slot?: Slot }
  | { t: 'create' } | { t: 'import'; text?: string } | { t: 'fridge'; image?: string } | { t: 'surprise' }
  | { t: 'edit'; draft: ParsedRecipe | null; id?: string }
  | { t: 'swap'; slot: Slot } | { t: 'addto'; recipeId: string } | { t: 'pick'; date: string; meal: MealType }
  | { t: 'price'; id: string } | { t: 'verify'; week: string } | { t: 'compare'; week: string } | { t: 'use'; id: string }
  | { t: 'profile' } | { t: 'wizard' } | { t: 'ai' } | { t: 'credits' } | { t: 'update' };
interface UI { tab: Tab; stack: View[]; closing: boolean; toast: { m: string; e: string; k: number } | null; week: string }
export const useUI = create<UI>(() => ({ tab: 'home', stack: [], closing: false, toast: null, week: '' }));
const top = (s: UI) => (s.closing ? s.stack.slice(0, -1) : s.stack);
let ct: ReturnType<typeof setTimeout>;
export const go = (v: View) => { clearTimeout(ct); useUI.setState((s) => ({ stack: [...top(s), v], closing: false })); };
/** Chiude l'ultima schermata lasciando il tempo all'animazione di uscita */
export const back = () => {
  clearTimeout(ct);
  useUI.setState((s) => ({ stack: top(s), closing: top(s).length > 0 }));
  ct = setTimeout(() => useUI.setState((s) => (s.closing ? { stack: s.stack.slice(0, -1), closing: false } : s)), 190);
};
export const backBy = (n: number, v?: View) => { clearTimeout(ct); useUI.setState((s) => ({ stack: [...top(s).slice(0, -n), ...(v ? [v] : [])], closing: false })); };
export const swapView = (v: View) => backBy(1, v);
export const home = (tab: Tab) => { clearTimeout(ct); useUI.setState({ tab, stack: [], closing: false }); };
let tt: ReturnType<typeof setTimeout>;
export const toast = (m: string, e = '✨') => { useUI.setState({ toast: { m, e, k: Date.now() } }); clearTimeout(tt); tt = setTimeout(() => useUI.setState({ toast: null }), Math.min(4500, 1500 + m.length * 35)); };

// ───────────── Pezzi base ─────────────
export const Tick = ({ on, round }: { on: boolean; round?: boolean }) => <span className={`tick ${on ? 'on' : ''} ${round ? 'circ' : ''}`}>{on && <Check size={16} strokeWidth={4} />}</span>;
export const Icon = ({ e, size = 30, tone = '' }: { e: ReactNode; size?: number; tone?: string }) => <span className={`ico ${tone && 't-' + tone}`} style={{ width: size * 1.55, height: size * 1.55 }}>{typeof e === 'string' ? <Emo e={e} size={size} /> : e}</span>;

export function Opt({ emoji, title, hint, on, onClick, v, tile, right }: { emoji?: ReactNode; title: ReactNode; hint?: ReactNode; on?: boolean; onClick: () => void; v?: boolean; tile?: boolean; right?: ReactNode }) {
  return (
    <button className={`opt ${on ? 'on' : ''} ${v ? 'v' : ''} ${tile ? 'tile' : ''}`} onClick={() => { buzz(); onClick(); }} aria-pressed={on}>
      {emoji && <span className="em">{typeof emoji === 'string' ? <Emo e={emoji} size={tile ? 40 : 38} /> : emoji}</span>}
      {tile ? title : <span className="grow"><h3>{title}</h3>{hint && <span className="muted sm">{hint}</span>}</span>}
      {!tile && (right ?? (on !== undefined && <Tick on={on} round={v} />))}
    </button>
  );
}
export function Stepper({ value, set, min = 0, max = 12, label }: { value: number; set: (n: number) => void; min?: number; max?: number; label: string }) {
  const f = (n: number) => { buzz(); set(n); };
  return (
    <span className="row g8">
      <button className="icon-btn" aria-label={`Meno ${label}`} disabled={value <= min} style={{ opacity: value <= min ? 0.4 : 1 }} onClick={() => f(value - 1)}><Minus size={18} strokeWidth={3} /></button>
      <b className="num c pop" key={value} style={{ fontSize: 23, minWidth: 28 }}>{value}</b>
      <button className="icon-btn" aria-label={`Più ${label}`} disabled={value >= max} onClick={() => f(value + 1)}><Plus size={18} strokeWidth={3} /></button>
    </span>
  );
}
export const Range = ({ value, set, min, max, step = 1, label }: { value: number; set: (n: number) => void; min: number; max: number; step?: number; label: string }) =>
  <input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={(e) => set(+e.target.value)} style={{ '--p': `${((value - min) / (max - min)) * 100}%` } as CSSProperties} />;
export const Seg = <T extends string>({ value, set, opts }: { value: T; set: (v: T) => void; opts: [T, string][] }) => (
  <div className="seg" role="tablist" style={{ '--n': opts.length, '--k': Math.max(0, opts.findIndex((o) => o[0] === value)) } as CSSProperties}><i />{opts.map(([k, n]) => <button key={k} role="tab" aria-selected={k === value} className={k === value ? 'on' : ''} onClick={() => { buzz(); set(k); }}>{n}</button>)}</div>
);
export const Bar = ({ pct, over }: { pct: number; over?: boolean }) => <div className={`bar ${over ? 'over' : ''}`}><i style={{ width: `${Math.min(100, Math.max(3, pct))}%` }} /></div>;
/** Anello di avanzamento */
export function Ring({ pct, size = 74, color = 'var(--green)', track = 'var(--sand)', w = 9, children }: { pct: number; size?: number; color?: string; track?: string; w?: number; children?: ReactNode }) {
  const r = (size - w) / 2, c = 2 * Math.PI * r, [p, setP] = useState(0);
  useEffect(() => { const h = requestAnimationFrame(() => setP(Math.min(100, Math.max(0, pct)))); return () => cancelAnimationFrame(h); }, [pct]);
  return <span className="ring" style={{ width: size, height: size }}><svg width={size} height={size} aria-hidden><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={w} /><circle className="ring-v" cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} opacity={p ? 1 : 0} /></svg><span>{children}</span></span>;
}
/** Il numero scorre fino al nuovo valore */
export function Count({ value, fmt }: { value: number; fmt: (n: number) => string }) {
  const [v, setV] = useState(value), from = useRef(value);
  useEffect(() => {
    const a = from.current, t0 = performance.now();
    if (Math.abs(a - value) < 0.005 || matchMedia('(prefers-reduced-motion: reduce)').matches) { from.current = value; setV(value); return; }
    let h = 0;
    const step = (t: number) => { const k = Math.min(1, (t - t0) / 550), x = a + (value - a) * (1 - (1 - k) ** 3); from.current = x; setV(k === 1 ? value : x); if (k < 1) h = requestAnimationFrame(step); };
    h = requestAnimationFrame(step);
    return () => cancelAnimationFrame(h);
  }, [value]);
  return <>{fmt(v)}</>;
}

export const Pill = ({ e, color = '', children, big }: { e?: string; color?: string; children: ReactNode; big?: boolean }) => <span className={`tag ${color && 't-' + color} ${big ? 'big' : ''}`}>{e && <Emo e={e} size={big ? 20 : 15} />}{children}</span>;
export const RTags = ({ ids, big }: { ids: TagId[]; big?: boolean }) => <>{ids.map((t) => <Pill key={t} e={TAGS[t].emoji} color={TAGS[t].color} big={big}>{TAGS[t].name}</Pill>)}</>;

export function Sheet({ children, title, emoji, onClose = back }: { children: ReactNode; title?: ReactNode; emoji?: string; onClose?: () => void }) {
  const y0 = useRef<number | null>(null), [dy, setDy] = useState(0);
  const end = () => { if (y0.current === null) return; y0.current = null; if (dy > 90) onClose(); else setDy(0); };
  return (<>
    <div className="scrim" onClick={onClose} />
    <div className="sheet" role="dialog" aria-modal="true" style={dy ? { transform: `translateY(${dy}px)`, transition: y0.current === null ? 'transform .2s' : 'none' } : undefined}>
      <div className="grab-z" onPointerDown={(e) => { y0.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => y0.current !== null && setDy(Math.max(0, e.clientY - y0.current))} onPointerUp={end} onPointerCancel={end}><div className="grab" /></div>
      <div className="in">
        {title && <div className="row between">{emoji && <Emo e={emoji} size={34} className="wob" />}<h2 className="grow">{title}</h2><button className="icon-btn" aria-label="Chiudi" onClick={onClose}><X size={19} strokeWidth={2.6} /></button></div>}
        {children}
      </div></div>
  </>);
}
export function Full({ title, emoji, children, foot, onClose = back }: { title?: ReactNode; emoji?: string; children: ReactNode; foot?: ReactNode; onClose?: () => void }) {
  return (
    <div className="full"><div className="page">
      {title && <div className="row"><button className="icon-btn white" aria-label="Indietro" onClick={onClose}><ChevronLeft size={22} strokeWidth={2.6} /></button><h2 className="grow">{title}</h2>{emoji && <Emo e={emoji} size={36} className="wob" />}</div>}
      {children}
    </div>{foot && <div className="full-foot">{foot}</div>}</div>
  );
}

// ───────────── Foto e illustrazioni dei piatti ─────────────
export interface PhotoCredit { by: string; lic: string; url: string; page: string }
export const PHOTOS = photos as Record<string, PhotoCredit>;
export const hasPhoto = (r: Recipe) => (r.user ? !!r.photo : !!PHOTOS[r.id]);
const BG: Record<Cuisine, [string, string]> = { it: ['#FFE8DA', '#FFBD9F'], me: ['#DFF2FF', '#97D0F2'], eu: ['#EEE8FF', '#C3B3F5'], as: ['#FFE3E8', '#F8A9BB'], in: ['#FFF0C6', '#FBC75F'], mx: ['#E3F8D6', '#9EDB88'], am: ['#FFEBD1', '#F8B473'], mo: ['#DAF8F2', '#8ADACB'] };
/** Senza foto disegno io il piatto: colore della cucina, piatto al centro e ingredienti intorno */
export function Photo({ r, className = '', children, art }: { r?: Recipe; className?: string; children?: ReactNode; art?: boolean }) {
  const [bad, setBad] = useState(false);
  const src = r && !art && hasPhoto(r) ? r.photo : undefined;
  useEffect(() => setBad(false), [src]);
  if (src && !bad) return <span className={`photo ${className}`}><img src={src} alt="" loading="lazy" decoding="async" onError={() => setBad(true)} />{children}</span>;
  const [a, b] = BG[r?.cuisine ?? 'it'], [main, ...side] = r ? dishEmoji(r) : ['🍽️'];
  const h = [...(r?.id ?? 'x')].reduce((t, c) => (t * 31 + c.charCodeAt(0)) % 997, 7);
  return (
    <span className={`photo art ${className}`} style={{ background: `radial-gradient(circle at ${25 + (h % 50)}% ${10 + (h % 30)}%, ${a}, ${b})` }}>
      {side.slice(0, 3).map((e, k) => <Emo key={e} e={e} size={1} className={`side s${(k + h) % 4}`} />)}
      <span className="plate"><Emo e={main} size={1} className="main" /></span>
      {children}
    </span>
  );
}
export const StoreLogo = ({ id, size = 46 }: { id: StoreId; size?: number }) => {
  const s = STORES[id];
  return <span className="logo-s" style={{ background: s.color, color: s.ink, width: size, height: size, fontSize: size * 0.46, borderRadius: size * 0.36 }} aria-hidden>{s.name[0]}</span>;
};
export const Empty = ({ mood = 'ciao', title, text, children }: { mood?: Mood; title: string; text: string; children?: ReactNode }) =>
  <div className="card col c empty"><Pot mood={mood} size={128} /><h2>{title}</h2><p className="muted">{text}</p>{children}</div>;
/** Pentolino che parla */
export const Say = ({ mood = 'ciao', children, onClick }: { mood?: Mood; children: ReactNode; onClick?: () => void }) => {
  const I = onClick ? 'button' : 'div';
  return <I className="say" onClick={onClick}><Pot mood={mood} size={78} /><span className="bubble">{children}</span></I>;
};
export const Sec = ({ e, title, right, children }: { e?: string; title: ReactNode; right?: ReactNode; children: ReactNode }) =>
  <section className="col g10"><div className="row g8">{e && <Emo e={e} size={26} />}<h2 className="grow">{title}</h2>{right}</div>{children}</section>;
