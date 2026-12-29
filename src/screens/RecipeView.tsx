import { ArrowLeft, ArrowRight, CalendarPlus, Check, ExternalLink, Heart, Lock, LockOpen, Pencil, Play, Repeat, Timer, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Browser } from '@capacitor/browser';
import { CUISINES, MEALS, TOOLS, nutrition, type MealType } from '../data/recipes';
import { ALLERGENS, KID_PORTION, portions } from '../lib/planner';
import { addDays, DAY, short, today, weekday } from '../lib/dates';
import { eur, portionCost } from '../lib/prices';
import { altsFor, deleteRecipe, ingById, priceCtx, putRecipe, recipeById, removeSlot, toggleCooked, toggleFav, toggleLock, useStore } from '../lib/store';
import type { Slot } from '../lib/types';
import { fmtQty } from '../ui/format';
import { back, Full, go, Photo, Sheet, Stepper, toast, useUI } from '../ui/kit';
import { Recipes } from './Recipes';

/** Lo slot aggiornato, perché quello nella pila di navigazione può essere vecchio */
const useSlot = (x?: Slot) => useStore((s) => (x ? Object.values(s.plans).flatMap((p) => p.slots).find((y) => y.date === x.date && y.meal === x.meal && y.recipeId === x.recipeId) : undefined));

export function RecipeView({ id, slot: s0 }: { id: string; slot?: Slot }) {
  const s = useStore(), r = recipeById(id, s), slot = useSlot(s0);
  const [heads, setHeads] = useState(s.profile.adults);
  const [sure, setSure] = useState(false);
  if (!r) return null;
  const look = (x: string) => ingById(x, s), f = slot?.factor ?? 1;
  const n = nutrition(r, look), mult = slot ? portions(s.profile, f) : heads;
  const cost = portionCost(r.ings, priceCtx(s)) * f, fav = s.favorites.includes(id);
  const allerg = ALLERGENS.filter((a) => r.ings.some((x) => look(x.id)?.tags.includes(a.id)));
  const kids = slot && s.profile.kids;
  return (
    <div className="full"><div className="page" style={{ paddingBottom: 30 }}>
      <div className="hero"><Photo r={r} /><div className="tools"><button className="icon-btn white" aria-label="Indietro" onClick={back}><ArrowLeft size={20} /></button><span className="row g8">{slot && !slot.cooked && <button className="icon-btn white" aria-label={slot.locked ? 'Sblocca il pasto' : 'Blocca il pasto'} onClick={() => { toggleLock(slot); toast(slot.locked ? 'Pasto sbloccato' : 'Pasto bloccato: non cambierà rimescolando'); }}>{slot.locked ? <Lock size={19} color="var(--green)" /> : <LockOpen size={19} />}</button>}<button className="icon-btn white" aria-label="Preferita" aria-pressed={fav} onClick={() => toggleFav(id)}><Heart size={20} fill={fav ? 'var(--tomato)' : 'none'} color={fav ? 'var(--tomato)' : 'currentColor'} /></button></span></div></div>
      <div className="col g8">
        <span className="row g6 wrap"><span className="tag">{CUISINES[r.cuisine].emoji} {CUISINES[r.cuisine].name}</span><span className="tag sand">⏱️ {r.time} min</span>{r.tools.map((t) => <span className="tag sand" key={t}>{TOOLS[t].emoji} {TOOLS[t].name}</span>)}</span>
        <h1>{r.name}</h1>
        {slot && <span className="muted">{MEALS[slot.meal].name} di {DAY[weekday(slot.date)].toLowerCase()} {short(slot.date)}</span>}
      </div>
      <div className="card grid3 c num" style={{ gridTemplateColumns: 'repeat(4,1fr)', gap: 4, padding: '14px 6px' }}>{[[cost ? eur(cost) : '—', 'a porzione'], [n.partial ? `${Math.round(n.kcal * f)}+` : Math.round(n.kcal * f), 'kcal'], [`${Math.round(n.prot * f)} g`, 'proteine'], [`${Math.round(n.carb * f)} g`, 'carboidrati']].map(([a, b]) => <div key={b as string}><b style={{ fontSize: 16.5 }}>{a}</b><br /><span className="faint xs">{b}</span></div>)}</div>
      {n.partial && <p className="faint xs">Alcuni ingredienti non sono nel database: calorie e proteine sono parziali.</p>}
      <section><div className="row between" style={{ marginBottom: 8 }}><h2>Ingredienti</h2>{slot ? <span className="muted sm">per {s.profile.adults} {s.profile.adults === 1 ? 'adulto' : 'adulti'}{kids ? ` e ${kids} ${kids === 1 ? 'bambino' : 'bambini'}` : ''}</span> : <Stepper label="porzioni" value={heads} set={setHeads} min={1} />}</div>
        <div className="card list" style={{ padding: '2px 16px' }}>{r.ings.map((x, k) => { const i = look(x.id); return i && <div className="row between" key={k} style={{ padding: '11px 0' }}><span>{i.name}</span><b className="num sm">{fmtQty(i, x.qty * mult)}</b></div>; })}</div>
        {kids ? <p className="faint xs" style={{ marginTop: 6 }}>Ai bambini basta circa il {KID_PORTION * 100}% di una porzione da adulto.</p> : null}
      </section>
      {allerg.length > 0 && <p className="muted sm">Contiene: {allerg.map((a) => `${a.emoji} ${a.name.toLowerCase()}`).join(', ')}. Controlla sempre le etichette.</p>}
      <section><h2 style={{ marginBottom: 8 }}>Preparazione</h2>{r.steps.length ? <ol style={{ listStyle: 'none', padding: 0 }} className="col">{r.steps.map((t, k) => <li className="row" key={k} style={{ alignItems: 'flex-start' }}><span className="round on" style={{ width: 30, height: 30, flex: 'none' }}>{k + 1}</span><span className="grow" style={{ paddingTop: 4 }}>{t}</span></li>)}</ol> : <p className="muted">Nessun passaggio salvato per questa ricetta.</p>}</section>
      {r.source && <button className="link" onClick={() => Browser.open({ url: r.source! })}><ExternalLink size={16} /> Apri la fonte originale</button>}
      {r.user && <div className="row g8"><button className="btn ghost sm grow" onClick={() => go({ t: 'edit', id, draft: null })}><Pencil size={16} /> Modifica</button><button className="btn danger sm grow" onClick={() => { if (!sure) return setSure(true); deleteRecipe(id); back(); toast('Ricetta eliminata'); }}><Trash2 size={16} /> {sure ? 'Confermi?' : 'Elimina'}</button></div>}
      {slot && !slot.cooked && <button className="link" style={{ color: 'var(--tomato)' }} onClick={() => { removeSlot(slot); back(); toast('Pasto tolto dal piano'); }}><X size={17} /> Togli dal piano</button>}
    </div>
      <div className="full-foot">
        {slot ? <>
          {!slot.cooked && <button className="btn ghost sm" style={{ minHeight: 52 }} onClick={() => go({ t: 'swap', slot })}><Repeat size={17} /> Cambia</button>}
          {r.steps.length > 0 && !slot.cooked && <button className="btn sm grow" style={{ minHeight: 52 }} onClick={() => go({ t: 'cook', id, slot })}><Play size={17} fill="currentColor" /> Cucina</button>}
          <button className={`btn sm ${slot.cooked ? 'ghost grow' : 'lime'}`} style={{ minHeight: 52 }} aria-label={slot.cooked ? undefined : 'Segna come cucinato'} onClick={() => { toggleCooked(slot); toast(slot.cooked ? 'Annullato: dispensa ripristinata' : 'Buon appetito! Dispensa aggiornata'); }}>{slot.cooked ? 'Cucinato. Tocca per annullare' : <Check size={20} strokeWidth={3} />}</button>
        </> : <><button className="btn ghost sm" style={{ minHeight: 52 }} disabled={!r.steps.length} onClick={() => go({ t: 'cook', id })}><Play size={17} /> Cucina</button><button className="btn sm grow" style={{ minHeight: 52 }} onClick={() => go({ t: 'addto', recipeId: id })}><CalendarPlus size={18} /> Aggiungi al piano</button></>}
      </div>
    </div>
  );
}

const beep = () => { try { const a = new AudioContext(); [0, 0.35, 0.7].forEach((t) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; o.connect(g).connect(a.destination); g.gain.setValueAtTime(0.25, a.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + t + 0.28); o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.3); }); } catch { /* audio non disponibile */ } navigator.vibrate?.([300, 150, 300]); };

export function Cook({ id, slot: s0 }: { id: string; slot?: Slot }) {
  const r = recipeById(id), slot = useSlot(s0), [k, setK] = useState(0);
  const [timer, setTimer] = useState<{ end: number; label: string } | null>(null), [now, setNow] = useState(Date.now());
  const rang = useRef(false);
  useEffect(() => { if (!timer) return; const h = setInterval(() => setNow(Date.now()), 300); return () => clearInterval(h); }, [timer]);
  useEffect(() => { let l: { release(): Promise<void> } | undefined, off = false; navigator.wakeLock?.request('screen').then((x) => { if (off) x.release(); else l = x; }).catch(() => {}); return () => { off = true; l?.release(); }; }, []);
  const rem = timer ? Math.max(0, Math.ceil((timer.end - now) / 1000)) : 0;
  useEffect(() => { if (timer && rem === 0 && !rang.current) { rang.current = true; beep(); } }, [timer, rem]);
  if (!r) return null;
  const step = r.steps[k], last = k === r.steps.length - 1;
  const mins = [...step.matchAll(/(\d+)(?:-(\d+))?\s*(?:minut[oi]|min\b)/g)].map((m) => +(m[2] ?? m[1]));
  const begin = (m: number) => { rang.current = false; setNow(Date.now()); setTimer({ end: Date.now() + m * 60000, label: `Passo ${k + 1}` }); };
  return (
    <div className="cook">
      <div className="row between"><button className="icon-btn" aria-label="Chiudi modalità cucina" onClick={back}><X size={20} /></button><b>{r.name}</b><span className="num sm" style={{ opacity: 0.7, minWidth: 44, textAlign: 'right' }}>{k + 1}/{r.steps.length}</span></div>
      <div className="txt" key={k}><p>{step}</p><span className="row g8 wrap">{[...new Set(mins)].map((m) => <button key={m} className="btn lime sm" onClick={() => begin(m)}><Timer size={17} /> Timer {m} min</button>)}</span></div>
      {timer && <div className="row between" style={{ background: rem ? 'rgba(255,255,255,.12)' : 'var(--tomato)', borderRadius: 18, padding: '10px 16px', marginBottom: 14 }}><span className="sm">{rem ? timer.label : 'Tempo scaduto!'}</span><b className="num" style={{ fontSize: 26 }}>{Math.floor(rem / 60)}:{String(rem % 60).padStart(2, '0')}</b><button className="icon-btn" aria-label="Ferma il timer" onClick={() => setTimer(null)}><X size={17} /></button></div>}
      <div className="row">
        <button className="icon-btn" style={{ width: 54, height: 54, opacity: k ? 1 : 0.35 }} disabled={!k} aria-label="Passo precedente" onClick={() => setK(k - 1)}><ArrowLeft /></button>
        <button className="btn lime grow" onClick={() => { if (!last) return setK(k + 1); if (slot && !slot.cooked) toggleCooked(slot); back(); toast('Buon appetito! 😋'); }}>{last ? 'Fatto, a tavola!' : <>Avanti <ArrowRight size={18} /></>}</button>
      </div>
    </div>
  );
}

export function Swap({ slot }: { slot: Slot }) {
  const [alts] = useState(() => altsFor(slot, 12)), s = useStore();
  const choose = (id: string) => { putRecipe(slot.date, slot.meal, id); useUI.setState((u) => ({ stack: u.stack.slice(0, -2) })); toast('Fatto! La spesa è già aggiornata'); };
  return (
    <Sheet title="Cambia piatto">
      <p className="muted sm" style={{ marginTop: -8 }}>In cima quelli che si incastrano meglio con la spesa e con quello che è già aperto.</p>
      <div className="card list" style={{ padding: 4 }}>{alts.map((a) => { const n = nutrition(a.recipe, (x) => ingById(x, s)); return (
        <button className="meal" key={a.recipe.id} onClick={() => choose(a.recipe.id)}><Photo r={a.recipe} className="thumb" /><span className="grow"><h3>{a.recipe.name}</h3><span className="muted xs num">{a.recipe.time} min · {Math.round(n.kcal * a.factor)} kcal</span>{a.saves.length > 0 && <><br /><span className="tag" style={{ whiteSpace: 'normal' }}>♻️ usa {a.saves.map((x) => ingById(x, s)?.name.toLowerCase()).join(', ')}</span></>}</span><b className={`num sm ${a.delta <= 0.005 ? 'green' : 'muted'}`} style={{ whiteSpace: 'nowrap' }}>{Math.abs(a.delta) < 0.01 ? '= spesa' : `${a.delta > 0 ? '+' : '−'}${eur(Math.abs(a.delta))}`}</b></button>); })}</div>
      {!alts.length && <p className="muted">Non ho altre ricette adatte alle tue preferenze per questo pasto.</p>}
      <button className="btn ghost" onClick={() => useUI.setState((u) => ({ stack: [...u.stack.slice(0, -2), { t: 'pick', date: slot.date, meal: slot.meal }] }))}>Scegli dal ricettario</button>
    </Sheet>
  );
}

export function AddTo({ recipeId }: { recipeId: string }) {
  const s = useStore(), r = recipeById(recipeId, s), t = today();
  const [date, setDate] = useState(t), [meal, setMeal] = useState<MealType>(r?.meals.at(-1) ?? 'C');
  const w = Object.values(s.plans).flatMap((p) => p.slots).find((x) => x.date === date && x.meal === meal), old = w && recipeById(w.recipeId, s);
  return (
    <Sheet title="Quando lo cuciniamo?">
      <div className="chips" style={{ margin: '0 -20px', padding: '2px 20px' }}>{Array.from({ length: 14 }, (_, k) => addDays(t, k)).map((d) => <button key={d} className={`chip ${d === date ? 'on' : ''}`} onClick={() => setDate(d)}>{d === t ? 'Oggi' : `${DAY[weekday(d)].slice(0, 3)} ${short(d)}`}</button>)}</div>
      <div className="grid3">{(['B', 'P', 'C'] as MealType[]).map((m) => <button key={m} className={`opt tile ${m === meal ? 'on' : ''}`} onClick={() => setMeal(m)}><span className="em">{MEALS[m].emoji}</span>{MEALS[m].name}</button>)}</div>
      {old && <p className="muted sm">Sostituirà <b>{old.name}</b>.</p>}
      <button className="btn" onClick={() => { putRecipe(date, meal, recipeId); back(); toast('Aggiunto alla tua settimana'); }}>Aggiungi al piano</button>
    </Sheet>
  );
}
export const Pick = ({ date, meal }: { date: string; meal: MealType }) => (
  <Full title={`${MEALS[meal].name} di ${DAY[weekday(date)].toLowerCase()}`}><Recipes meal={meal} onPick={(id) => { putRecipe(date, meal, id); back(); toast('Aggiunto alla tua settimana'); }} /></Full>
);
