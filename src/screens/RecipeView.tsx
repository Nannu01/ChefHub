import { ArrowLeft, ArrowRight, CalendarPlus, Check, ExternalLink, Heart, Lock, LockOpen, Pencil, Play, Repeat, Timer, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Browser } from '@capacitor/browser';
import { CUISINES, MEALS, TOOLS, nutrition, type MealType } from '../data/recipes';
import { COUNTRY, flag, ingEmoji } from '../data/emoji';
import { tagsOf } from '../data/tags';
import { ALLERGENS, KID_PORTION, portions } from '../lib/planner';
import { addDays, DAY, short, today, weekday } from '../lib/dates';
import { eur, portionCost } from '../lib/prices';
import { altsFor, deleteRecipe, ingById, priceCtx, putRecipe, recipeById, removeSlot, toFreeze, toggleCooked, toggleFav, toggleLock, useStore } from '../lib/store';
import type { Slot } from '../lib/types';
import { fmtQty } from '../ui/format';
import { back, backBy, Full, go, Photo, PHOTOS, Pill, RTags, Sec, Sheet, Stepper, Tick, toast } from '../ui/kit';
import { Emo, Pot } from '../ui/emo';
import { burst, buzz } from '../ui/fx';
import { Recipes } from './Recipes';

/** Dopo aver cucinato: se qualcosa va congelato lo dico subito, prima che finisca dimenticato in frigo */
function cookedToast(x: Slot) {
  const f = toFreeze(x)[0];
  if (f) toast(`Porziona e congela: ${f.ing.name.toLowerCase()}${f.use ? `, lo usi ${DAY[weekday(f.use)].toLowerCase()}` : ''}`, '🧊'); else toast('Buon appetito! Gli avanzi li seguo io', '😋');
}
/** Lo slot aggiornato, perché quello nella pila di navigazione può essere vecchio */
const useSlot = (x?: Slot) => useStore((s) => (x ? Object.values(s.plans).flatMap((p) => p.slots).find((y) => y.date === x.date && y.meal === x.meal && y.recipeId === x.recipeId) : undefined));
const flip = (a: number[], k: number) => (a.includes(k) ? a.filter((x) => x !== k) : [...a, k]);

export function RecipeView({ id, slot: s0 }: { id: string; slot?: Slot }) {
  const s = useStore(), r = recipeById(id, s), slot = useSlot(s0);
  const [heads, setHeads] = useState(s.profile.adults), [sure, setSure] = useState(false), [got, setGot] = useState<number[]>([]), [did, setDid] = useState<number[]>([]);
  if (!r) return null;
  const look = (x: string) => ingById(x, s), f = slot?.factor ?? 1;
  const n = nutrition(r, look), mult = slot ? portions(s.profile, f) : heads, unit = portionCost(r.ings, priceCtx(s));
  const cost = unit * f, fav = s.favorites.includes(id);
  const tags = tagsOf(r, { look, cost: unit, today: slot?.date ?? today(), factor: f });
  const allerg = ALLERGENS.filter((a) => r.ings.some((x) => look(x.id)?.tags.includes(a.id)));
  const kids = slot && s.profile.kids;
  const cookIt = (el: Element) => { const was = slot!.cooked; toggleCooked(slot!); buzz(20); if (!was) burst(el, ['🎉', '😋', '🍽️', '💚', '⭐'], 20); if (was) toast('Annullato', '↩️'); else cookedToast(slot!); };
  return (
    <div className="full"><div className="page" style={{ paddingBottom: 30 }}>
      <div className="hero"><Photo r={r} /><div className="tools"><button className="icon-btn white" aria-label="Indietro" onClick={back}><ArrowLeft size={21} strokeWidth={2.8} /></button><span className="row g8">{slot && !slot.cooked && <button className="icon-btn white" aria-label={slot.locked ? 'Sblocca il pasto' : 'Blocca il pasto'} onClick={() => { buzz(); toggleLock(slot); toast(slot.locked ? 'Pasto sbloccato' : 'Fissato: non cambierà rimescolando', slot.locked ? '🔓' : '🔒'); }}>{slot.locked ? <Lock size={20} strokeWidth={2.8} color="var(--green)" /> : <LockOpen size={20} strokeWidth={2.6} />}</button>}<button className="icon-btn white" aria-label="Preferita" aria-pressed={fav} onClick={(e) => { buzz(); if (!fav) burst(e.currentTarget, ['❤️'], 9); toggleFav(id); }}><Heart size={21} strokeWidth={2.6} className={fav ? 'pop' : ''} key={String(fav)} fill={fav ? 'var(--tomato)' : 'none'} color={fav ? 'var(--tomato)' : 'currentColor'} /></button></span></div></div>
      <div className="panel">
        <div className="col g10">
          <span className="row g6 wrap">{slot && <span className={`tag big m-${slot.meal}`}><Emo e={MEALS[slot.meal].emoji} size={20} />{MEALS[slot.meal].name} di {DAY[weekday(slot.date)].toLowerCase()} {short(slot.date)}</span>}<Pill big e={r.from ? flag(r.from) : CUISINES[r.cuisine].emoji} color="sabbia">{r.from ? COUNTRY[r.from] : CUISINES[r.cuisine].name}</Pill></span>
          <h1>{r.name}</h1>
          <span className="row g6 wrap"><RTags ids={tags} />{r.tools.map((t) => <Pill e={TOOLS[t].emoji} color="sabbia" key={t}>{TOOLS[t].name}</Pill>)}</span>
        </div>
        <div className="stats num"><div className="t-lime"><b>{cost ? eur(cost) : '—'}</b><span className="xs b">a testa</span></div><div className="t-cielo"><b>{r.time}</b><span className="xs b">minuti</span></div><div className="t-sole"><b>{Math.round(n.kcal * f)}{n.partial && '+'}</b><span className="xs b">kcal</span></div><div className="t-corallo"><b>{Math.round(n.prot * f)} g</b><span className="xs b">proteine</span></div></div>
        {!n.partial && <Macro carb={n.carb * 4} fat={n.fat * 9} prot={n.prot * 4} g={[n.carb * f, n.prot * f, n.fat * f]} />}
        {n.partial && <p className="faint xs">Alcuni ingredienti non sono nel database: calorie e proteine sono parziali.</p>}
        <Sec e="🧺" title="Ingredienti" right={slot ? <span className="muted sm b">per {s.profile.adults} {s.profile.adults === 1 ? 'adulto' : 'adulti'}{kids ? ` e ${kids} ${kids === 1 ? 'bambino' : 'bambini'}` : ''}</span> : <Stepper label="porzioni" value={heads} set={setHeads} min={1} />}>
          <div className="card list" style={{ padding: '3px 14px' }}>{r.ings.map((x, k) => { const i = look(x.id), ok = got.includes(k); return i && <button className={`item ${ok ? 'struck' : ''}`} style={{ minHeight: 54, padding: '6px 0' }} aria-pressed={ok} key={k} onClick={() => { buzz(7); setGot(flip(got, k)); }}><Emo e={ingEmoji(i)} size={32} /><span className="grow b"><span className="nm">{i.name}</span></span><b className="num sm green">{fmtQty(i, x.qty * mult)}</b><Tick on={ok} round /></button>; })}</div>
          {kids ? <p className="faint xs">Ai bambini basta circa il {KID_PORTION * 100}% di una porzione da adulto.</p> : null}
          {allerg.length > 0 && <span className="row g6 wrap"><span className="muted sm b">Contiene</span>{allerg.map((a) => <Pill key={a.id} e={a.emoji} color="corallo">{a.name}</Pill>)}</span>}
          {allerg.length > 0 && <p className="faint xs" style={{ marginTop: -4 }}>Controlla sempre le etichette dei prodotti.</p>}
        </Sec>
        <Sec e="👩‍🍳" title="Preparazione">{r.steps.length ? r.steps.map((t, k) => <button className={`step ${did.includes(k) ? 'ok' : ''}`} key={k} aria-pressed={did.includes(k)} onClick={() => { buzz(7); setDid(flip(did, k)); }}><span className="n">{did.includes(k) ? <Check size={18} strokeWidth={4} /> : k + 1}</span><span className="grow" style={{ paddingTop: 4 }}>{t}</span></button>) : <p className="muted">Nessun passaggio salvato per questa ricetta.</p>}</Sec>
        {(r.source || PHOTOS[r.id]) && <div className="card flat col g6 sm">
          {r.source && <button className="row g8" onClick={() => Browser.open({ url: r.source! })}><Emo e="📖" size={24} /><span className="grow">{r.sourceName ? <>Tradotta e adattata da “{r.sourceName}”, <b>{r.source.includes('wikibooks') ? 'Wikibooks Cookbook, CC BY‑SA 4.0' : 'Public Domain Recipes'}</b></> : <b>Apri la fonte originale</b>}</span><ExternalLink size={16} color="var(--faint)" /></button>}
          {!r.user && PHOTOS[r.id] && <button className="row g8" onClick={() => Browser.open({ url: PHOTOS[r.id].page })}><Emo e="📷" size={24} /><span className="grow muted">Foto rappresentativa di {PHOTOS[r.id].by}, {PHOTOS[r.id].lic}</span><ExternalLink size={16} color="var(--faint)" /></button>}
        </div>}
        {r.user && <div className="row g8"><button className="btn ghost sm grow" onClick={() => go({ t: 'edit', id, draft: null })}><Pencil size={16} /> Modifica</button><button className="btn danger sm grow" onClick={() => { if (!sure) return setSure(true); deleteRecipe(id); back(); toast('Ricetta eliminata', '🗑️'); }}><Trash2 size={16} /> {sure ? 'Confermi?' : 'Elimina'}</button></div>}
        {slot && !slot.cooked && <button className="link" style={{ color: 'var(--tomato)', justifyContent: 'center' }} onClick={() => { removeSlot(slot); back(); toast('Tolto dal piano', '👋'); }}><X size={17} strokeWidth={3} /> Togli dal piano</button>}
      </div>
    </div>
      <div className="full-foot">
        {slot ? <>
          {!slot.cooked && <button className="btn ghost sm" style={{ minHeight: 56 }} onClick={() => go({ t: 'swap', slot })}><Repeat size={18} strokeWidth={2.8} /> Cambia</button>}
          {r.steps.length > 0 && !slot.cooked && <button className="btn sm grow" style={{ minHeight: 56 }} onClick={() => go({ t: 'cook', id, slot })}><Play size={18} fill="currentColor" /> Cucina</button>}
          <button className={`btn sm ${slot.cooked ? 'ghost grow' : 'lime'}`} style={{ minHeight: 56 }} aria-label={slot.cooked ? undefined : 'Segna come cucinato'} onClick={(e) => cookIt(e.currentTarget)}>{slot.cooked ? <><Emo e="✅" size={22} /> Cucinato. Tocca per annullare</> : <Check size={22} strokeWidth={4} />}</button>
        </> : <><button className="btn ghost sm" style={{ minHeight: 56 }} disabled={!r.steps.length} onClick={() => go({ t: 'cook', id })}><Play size={18} strokeWidth={2.8} /> Cucina</button><button className="btn sm grow" style={{ minHeight: 56 }} onClick={() => go({ t: 'addto', recipeId: id })}><CalendarPlus size={19} strokeWidth={2.6} /> Aggiungi al piano</button></>}
      </div>
    </div>
  );
}

/** Da dove arrivano le calorie */
function Macro({ carb, prot, fat, g }: { carb: number; prot: number; fat: number; g: number[] }) {
  const t = carb + prot + fat || 1, rows = [['Carboidrati', carb, '#F7B500', g[0]], ['Proteine', prot, '#EE6C4D', g[1]], ['Grassi', fat, '#8878E8', g[2]]] as const;
  return <div className="col g6"><div className="row" style={{ gap: 3, height: 14 }}>{rows.map(([n, v, c]) => <i key={n} style={{ width: `${(v / t) * 100}%`, height: '100%', background: c, borderRadius: 9, transition: 'width .5s' }} />)}</div><div className="row between xs b muted">{rows.map(([n, , c, x]) => <span key={n} className="row g4"><i style={{ width: 9, height: 9, borderRadius: 9, background: c }} />{n} {Math.round(x)} g</span>)}</div></div>;
}

const beep = () => { try { const a = new AudioContext(); [0, 0.35, 0.7].forEach((t) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; o.connect(g).connect(a.destination); g.gain.setValueAtTime(0.25, a.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + t + 0.28); o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.3); }); } catch { /* audio non disponibile */ } buzz([300, 150, 300]); };

export function Cook({ id, slot: s0 }: { id: string; slot?: Slot }) {
  const r = recipeById(id), slot = useSlot(s0), [k, setK] = useState(0);
  const [timer, setTimer] = useState<{ end: number; label: string } | null>(null), [now, setNow] = useState(Date.now());
  const rang = useRef(false), x0 = useRef<number | null>(null);
  useEffect(() => { if (!timer) return; const h = setInterval(() => setNow(Date.now()), 300); return () => clearInterval(h); }, [timer]);
  useEffect(() => { let l: { release(): Promise<void> } | undefined, off = false; navigator.wakeLock?.request('screen').then((x) => { if (off) void x.release(); else l = x; }).catch(() => {}); return () => { off = true; void l?.release(); }; }, []);
  const rem = timer ? Math.max(0, Math.ceil((timer.end - now) / 1000)) : 0;
  useEffect(() => { if (timer && rem === 0 && !rang.current) { rang.current = true; beep(); } }, [timer, rem]);
  if (!r) return null;
  const step = r.steps[k], last = k === r.steps.length - 1;
  const mins = [...step.matchAll(/(\d+)(?:-(\d+))?\s*(?:minut[oi]|min\b)/g)].map((m) => +(m[2] ?? m[1]));
  const begin = (m: number) => { rang.current = false; buzz(15); setNow(Date.now()); setTimer({ end: Date.now() + m * 60000, label: `Passo ${k + 1}` }); };
  const to = (n: number) => { if (n < 0 || n >= r.steps.length) return; buzz(); setK(n); };
  const finish = () => { buzz([15, 50, 25]); burst(null, ['🎉', '😋', '🍽️', '💚', '⭐'], 28); back(); if (slot && !slot.cooked) { toggleCooked(slot); cookedToast(slot); } else toast('Buon appetito!', '😋'); };
  return (
    <div className="cook" onPointerDown={(e) => { x0.current = e.clientX; }} onPointerUp={(e) => { const d = x0.current === null ? 0 : e.clientX - x0.current; x0.current = null; if (Math.abs(d) > 70) to(k + (d < 0 ? 1 : -1)); }}>
      <div className="row between"><button className="icon-btn" aria-label="Chiudi modalità cucina" onClick={back}><X size={21} strokeWidth={2.8} /></button><b className="trunc">{r.name}</b><span className="num sm b" style={{ opacity: 0.75, minWidth: 44, textAlign: 'right' }}>{k + 1}/{r.steps.length}</span></div>
      <div className="dots" style={{ marginTop: 18 }}>{r.steps.map((_, i) => <i key={i} className={i === k ? 'on' : i < k ? 'ok' : ''} />)}</div>
      <div className="txt" key={k}><Pot mood={last ? 'festa' : 'cuoce'} size={104} /><p>{step}</p><span className="row g8 wrap">{[...new Set(mins)].map((m) => <button key={m} className="btn lime sm" onClick={() => begin(m)}><Timer size={19} strokeWidth={2.8} /> {m} min</button>)}</span></div>
      {timer && <div className="row between" style={{ background: rem ? 'rgba(255,255,255,.13)' : 'var(--tomato)', borderRadius: 28, padding: '10px 18px', marginBottom: 14 }}><Emo e="⏰" size={30} className={rem ? '' : 'wob'} /><span className="sm b">{rem ? timer.label : 'Tempo scaduto!'}</span><b className="num" style={{ fontSize: 28 }}>{Math.floor(rem / 60)}:{String(rem % 60).padStart(2, '0')}</b><button className="icon-btn" aria-label="Ferma il timer" onClick={() => setTimer(null)}><X size={18} strokeWidth={3} /></button></div>}
      <div className="row">
        <button className="icon-btn" style={{ width: 58, height: 58, opacity: k ? 1 : 0.35 }} disabled={!k} aria-label="Passo precedente" onClick={() => to(k - 1)}><ArrowLeft strokeWidth={2.8} /></button>
        <button className="btn lime grow" style={{ width: 'auto' }} onClick={() => (last ? finish() : to(k + 1))}>{last ? 'Fatto, a tavola!' : <>Avanti <ArrowRight size={20} strokeWidth={3} /></>}</button>
      </div>
    </div>
  );
}

const SWAP = { tutti: ['Tutti', '✨'], riuso: ['Usa gli aperti', '♻️'], meno: ['Costa meno', '🪙'], veloce: ['Più veloce', '⚡'], leggero: ['Più leggero', '🪶'], prot: ['Più proteine', '💪'] } as const;
export function Swap({ slot }: { slot: Slot }) {
  const s = useStore(), [alts, setAlts] = useState<ReturnType<typeof altsFor> | null>(null), [f, setF] = useState<keyof typeof SWAP>('tutti');
  useEffect(() => { const h = setTimeout(() => setAlts(altsFor(slot, 60)), 260); return () => clearTimeout(h); }, [slot]);
  const cur = recipeById(slot.recipeId, s), look = (id: string) => ingById(id, s);
  const list = useMemo(() => {
    if (!alts) return [];
    const cn = cur && nutrition(cur, look);
    return alts.filter((a) => { const n = nutrition(a.recipe, look); return f === 'tutti' || (f === 'riuso' && a.saves.length) || (f === 'meno' && a.delta < -0.01) || (f === 'veloce' && a.recipe.time < (cur?.time ?? 99)) || (f === 'leggero' && cn && n.kcal * a.factor < cn.kcal * slot.factor - 20) || (f === 'prot' && cn && n.prot * a.factor > cn.prot * slot.factor + 2); }).slice(0, 16);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alts, f]);
  const choose = (id: string) => { putRecipe(slot.date, slot.meal, id); buzz(15); burst(null, undefined, 10); backBy(2); toast('Fatto! La spesa è già aggiornata', '🛒'); };
  return (
    <Sheet title="Cambia piatto" emoji="🔄">
      <div className="chips">{(Object.keys(SWAP) as (keyof typeof SWAP)[]).map((k) => <button key={k} className={`chip ${f === k ? 'on' : ''}`} onClick={() => { buzz(); setF(k); }}><Emo e={SWAP[k][1]} size={19} />{SWAP[k][0]}</button>)}</div>
      {!alts ? <div className="col c" style={{ alignItems: 'center', padding: 20 }}><Pot mood="cuoce" size={100} /><b>Cerco quelli che si incastrano meglio…</b></div>
        : list.length ? <div className="card list" style={{ padding: 5 }}>{list.map((a) => { const n = nutrition(a.recipe, look); return (
          <button className="meal" key={a.recipe.id} onClick={() => choose(a.recipe.id)}><Photo r={a.recipe} className="thumb" /><span className="grow"><h3 style={{ margin: 0 }}>{a.recipe.name}</h3><span className="muted xs num b" style={{ display: 'block', margin: '3px 0 5px' }}>{a.recipe.time} min · {Math.round(n.kcal * a.factor)} kcal · {Math.round(n.prot * a.factor)} g prot.</span>{a.saves.length > 0 && <span className="tag t-menta" style={{ whiteSpace: 'normal' }}><Emo e="♻️" size={15} />usa {a.saves.slice(0, 3).map((x) => ingById(x, s)?.name.toLowerCase()).join(', ')}</span>}</span><Pill color={a.delta <= 0.005 ? 'prato' : 'sabbia'}>{Math.abs(a.delta) < 0.01 ? '= spesa' : `${a.delta > 0 ? '+' : '−'}${eur(Math.abs(a.delta))}`}</Pill></button>); })}</div>
          : <p className="muted c">{f === 'tutti' ? 'Non ho altre ricette adatte alle tue preferenze per questo pasto.' : 'Nessuna alternativa così. Prova un altro filtro.'}</p>}
      <button className="btn ghost" onClick={() => backBy(2, { t: 'pick', date: slot.date, meal: slot.meal })}>Scegli dal ricettario</button>
    </Sheet>
  );
}

export function AddTo({ recipeId }: { recipeId: string }) {
  const s = useStore(), r = recipeById(recipeId, s), t = today();
  const [date, setDate] = useState(t), [meal, setMeal] = useState<MealType>(r?.meals.at(-1) ?? 'C');
  const w = Object.values(s.plans).flatMap((p) => p.slots).find((x) => x.date === date && x.meal === meal), old = w && recipeById(w.recipeId, s);
  return (
    <Sheet title="Quando lo cuciniamo?" emoji="📅">
      <div className="chips">{Array.from({ length: 14 }, (_, k) => addDays(t, k)).map((d) => <button key={d} className={`chip ${d === date ? 'on' : ''}`} onClick={() => { buzz(); setDate(d); }}>{d === t ? 'Oggi' : `${DAY[weekday(d)].slice(0, 3)} ${short(d)}`}</button>)}</div>
      <div className="grid3">{(['B', 'P', 'C'] as MealType[]).map((m) => <button key={m} className={`opt tile ${m === meal ? 'on' : ''}`} onClick={() => { buzz(); setMeal(m); }}><span className="em"><Emo e={MEALS[m].emoji} size={40} /></span>{MEALS[m].name}</button>)}</div>
      {old && <p className="muted sm">Prende il posto di <b>{old.name}</b>.</p>}
      <button className="btn" onClick={(e) => { burst(e.currentTarget); buzz(15); putRecipe(date, meal, recipeId); back(); toast('Aggiunto alla tua settimana', '📅'); }}>Aggiungi al piano</button>
    </Sheet>
  );
}
export const Pick = ({ date, meal }: { date: string; meal: MealType }) => (
  <Full title={`${MEALS[meal].name} di ${DAY[weekday(date)].toLowerCase()}`} emoji={MEALS[meal].emoji}><Recipes meal={meal} onPick={(id) => { buzz(15); putRecipe(date, meal, id); back(); toast('Aggiunto alla tua settimana', '📅'); }} /></Full>
);
