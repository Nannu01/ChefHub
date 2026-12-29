import { ArrowLeft, Heart, Undo2, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { CUISINES, MEALS, TOOLS, RECIPES, type Cuisine, type MealType, type Tool } from '../data/recipes';
import { ALLERGENS, DISLIKES, factorFor, fits } from '../lib/planner';
import { GOALS, targets } from '../lib/nutrition';
import { DAY, DAY2 } from '../lib/dates';
import { eur, portionCost, STORE_LIST, STORES } from '../lib/prices';
import { createPlan, currentWeek, ingById, priceCtx, setProfile, useStore } from '../lib/store';
import type { Goal, Profile } from '../lib/types';
import { home, Opt, Photo, Range, Stepper, StoreLogo, useUI } from '../ui/kit';

const MOTIVES = [['risparmio', '💸', 'Spendere meno per la spesa', 'Restare nel budget ogni settimana'], ['piano', '📅', 'Pianificare la settimana', 'Basta decidere ogni sera'], ['famiglia', '👨‍👩‍👧', 'Far mangiare bene la famiglia', 'Pasti che mettono tutti d’accordo'], ['sano', '🥗', 'Mangiare più sano', 'Raggiungere calorie e proteine'], ['spreco', '♻️', 'Smettere di buttare cibo', 'Finire quello che apro']];
const BLOCKERS = [['tempo', '⏱️', 'Poco tempo'], ['stanchezza', '😴', 'Troppa stanchezza dopo il lavoro'], ['voglia', '🤔', 'Cucinare mi pesa'], ['idee', '💭', 'A corto di idee'], ['costo', '💸', 'La spesa costa troppo']];
const TASTE: [Cuisine, string][] = [['it', 'amatriciana'], ['me', 'greca_pollo'], ['mx', 'tacos_manzo'], ['as', 'noodles_verdure'], ['in', 'curry_pollo'], ['mo', 'buddha_quinoa']];
const by = Object.fromEntries(RECIPES.map((r) => [r.id, r]));
const flip = <T,>(a: T[], x: T) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);

export const KcalNote = ({ p }: { p: Profile }) => {
  const t = targets(p);
  return (
    <div className="card mint col g8 c" style={{ alignItems: 'center' }}>
      <span className="muted sm b">Il tuo obiettivo giornaliero</span>
      <b className="num green" style={{ fontSize: 34, lineHeight: 1 }}>{t.kcal.toLocaleString('it-IT')} kcal</b>
      <span className="sm num">{t.prot} g proteine · {t.carb} g carboidrati · {t.fat} g grassi</span>
      {t.floored && <span className="tag honey">Non scendiamo sotto la soglia di sicurezza</span>}
    </div>
  );
};
export function BodyForm({ p }: { p: Profile }) {
  const b = p.body ?? { sex: 'd' as const, age: 35, height: 168, weight: 65, activity: 'media' as const };
  const up = (x: Partial<typeof b>) => setProfile({ body: { ...b, ...x }, kcalManual: null });
  const F = ({ k, l, min, max }: { k: 'age' | 'height' | 'weight'; l: string; min: number; max: number }) => (
    <label className="f">{l}<input className="input num" type="number" inputMode="numeric" defaultValue={b[k]} key={k} onBlur={(e) => { const v = Math.min(max, Math.max(min, +e.target.value || b[k])); e.target.value = String(v); up({ [k]: v }); }} /></label>
  );
  return (
    <div className="card col">
      <div className="seg">{([['d', 'Donna'], ['u', 'Uomo']] as const).map(([k, n]) => <button key={k} className={b.sex === k ? 'on' : ''} onClick={() => up({ sex: k })}>{n}</button>)}</div>
      <div className="grid3">{F({ k: 'age', l: 'Età', min: 18, max: 100 })}{F({ k: 'height', l: 'Altezza (cm)', min: 130, max: 220 })}{F({ k: 'weight', l: 'Peso (kg)', min: 35, max: 220 })}</div>
      <div className="seg">{([['bassa', 'Poco attivo'], ['media', 'Attivo'], ['alta', 'Molto attivo']] as const).map(([k, n]) => <button key={k} className={b.activity === k ? 'on' : ''} onClick={() => up({ activity: k })}>{n}</button>)}</div>
    </div>
  );
}

const STEPS = ['motive', 'blockers', 'intro', 'who', 'store', 'meals', 'days', 'goal', 'budget', 'diet', 'allergies', 'dislikes', 'kitchen', 'taste'] as const;

export function Wizard({ onDone }: { onDone: () => void }) {
  const s = useStore();
  const p = s.profile;
  const [i, setI] = useState(0);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const step = STEPS[i];
  const next = () => setI((x) => x + 1);
  const touch = () => setTouched((t) => ({ ...t, [step]: true }));

  // il "pasto medio" si aggiorna a ogni risposta, come in un preventivo dal vivo
  const live = useMemo(() => {
    const ms = p.meals.length ? p.meals : (['C'] as MealType[]);
    const ctx = priceCtx(s), kcal = targets(p).kcal;
    const ok = RECIPES.filter((r) => r.meals.some((m) => ms.includes(m)) && fits(r, p, (id) => ingById(id, s), { time: false }));
    const c = ok.map((r) => ({ r, c: portionCost(r.ings, ctx) * factorFor(r, r.meals.find((m) => ms.includes(m))!, kcal, (id) => ingById(id, s)) })).sort((a, b) => a.c - b.c);
    return { price: c.length ? c.reduce((t, x) => t + x.c, 0) / c.length : 0, show: c.filter((_, k) => k % Math.max(1, Math.floor(c.length / 3)) === 1).slice(0, 3).map((x) => x.r), n: c.length };
  }, [s, p]);

  const nMeals = p.days.length * p.meals.length;
  const heads = p.adults + p.kids * 0.6;
  const perHead = p.budget / Math.max(1, nMeals * heads);
  const ratio = perHead / Math.max(0.5, live.price);
  const mood = ratio < 0.95 ? ['😬', 'Molto stretto', 'Farò miracoli, ma potrei sforare'] : ratio < 1.35 ? ['🙂', 'Attento', 'Fattibile con ricette furbe'] : ratio < 2.2 ? ['😌', 'Comodo', `Hai margine da ${STORES[p.store].name}`] : ['🤩', 'Generoso', 'Puoi permetterti anche piatti speciali'];

  const finish = () => {
    setBusy(true);
    setTimeout(() => {
      const w = currentWeek(useStore.getState().profile);
      createPlan(w, { keepLocked: false });
      useStore.setState({ onboarded: true });
      useUI.setState({ week: w });
      home('week'); onDone();
    }, 1500);
  };

  if (busy) return (
    <div className="wiz night"><div className="wiz-body" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 22 }}>
      <span className="pot">🍲</span><h1>Sto creando la tua settimana…</h1>
      <p style={{ opacity: 0.8 }}>Incastro {nMeals} pasti nel tuo budget, facendo in modo che quello che apri venga finito.</p>
    </div></div>
  );
  if (step === 'intro') return (
    <div className="wiz night">
      <div className="wiz-body" style={{ paddingTop: 'calc(var(--sat) + 34px)', gap: 24 }}>
        <div className="col g6"><h1 style={{ fontSize: 33 }}>La tua settimana a tavola, <span style={{ color: 'var(--lime)' }}>sistemata.</span></h1><p style={{ opacity: 0.8 }}>Ecco cosa faccio per te.</p></div>
        <div style={{ margin: '0 -20px', overflow: 'hidden' }}><div className="marquee">{[0, 1].flatMap((k) => ['carbonara', 'tacos_manzo', 'riso_cantonese', 'curry_ceci', 'greca_pollo', 'risotto_zucca', 'pizza_casa', 'fajitas_pollo'].map((id) => (
          <div className="rcard" key={id + k}><Photo r={by[id]} /><div style={{ padding: '8px 2px' }}><span className="xs b" style={{ color: 'var(--lime)' }}>{eur(portionCost(by[id].ings, priceCtx(s)))}</span><div className="sm b">{by[id].name}</div></div></div>)))}</div></div>
        <div className="col">{[['📅', 'Pianifico. Tu cucini.', 'Una settimana intera in pochi secondi.'], ['♻️', 'Niente a metà nel frigo.', 'Mezza ricotta aperta lunedì? Torna nel menù entro mercoledì.'], ['🧾', 'La spesa si scrive da sola.', 'Divisa per reparto e tenuta sotto il tuo budget.']].map(([e, a, b]) => <div className="row" key={a}><span style={{ fontSize: 30 }}>{e}</span><div><h3 style={{ fontSize: 17 }}>{a}</h3><span className="sm" style={{ opacity: 0.75 }}>{b}</span></div></div>)}</div>
      </div>
      <div className="wiz-foot"><button className="btn lime" onClick={next}>Andiamo</button></div>
    </div>
  );

  const T = ({ t, h }: { t: string; h: string }) => <div className="col g6 c"><h1>{t}</h1><p className="muted">{h}</p></div>;
  let ok = true, label = 'Continua', act = next, body;
  switch (step) {
    case 'motive': ok = !!p.motive; body = <><T t="Cosa cerchi di più nei tuoi pasti?" h="Scegline una. Costruiamo la settimana intorno a questa." />{MOTIVES.map(([id, e, t, h]) => <Opt key={id} emoji={e} title={t} hint={h} on={p.motive === id} onClick={() => { setProfile({ motive: id }); setTimeout(next, 180); }} right={<span />} />)}</>; break;
    case 'blockers': label = p.blockers.length ? 'Continua' : 'Niente di tutto questo'; body = <><T t="Cosa ti impedisce di cucinare?" h="Scegli tutte quelle che vuoi." />{BLOCKERS.map(([id, e, t]) => <Opt key={id} emoji={e} title={t} on={p.blockers.includes(id)} onClick={() => setProfile({ blockers: flip(p.blockers, id) })} />)}</>; break;
    case 'who': body = <><T t="Chi mangia?" h="Le porzioni e la lista della spesa si adattano a questo." /><div className="opt"><span className="em">🧑</span><h3 className="grow">Adulti</h3><Stepper label="adulti" value={p.adults} min={1} set={(adults) => setProfile({ adults })} /></div><div className="opt"><span className="em">🧒</span><span className="grow"><h3>Bambini</h3><span className="muted sm">Porzioni più piccole</span></span><Stepper label="bambini" value={p.kids} set={(kids) => setProfile({ kids })} /></div><div className="c" style={{ fontSize: 34, letterSpacing: 4 }}>{'🧑'.repeat(p.adults)}{'🧒'.repeat(p.kids)}</div></>; break;
    case 'store': ok = !!touched.store || s.onboarded; body = <><T t="Dove fai di solito la spesa?" h="Ogni pasto è calcolato su questo supermercato." /><div className="grid2">{STORE_LIST.map((x) => <Opt key={x.id} tile on={(touched.store || s.onboarded) && p.store === x.id} emoji={<StoreLogo id={x.id} />} title={x.name} onClick={() => { setProfile({ store: x.id }); touch(); }} />)}</div><p className="faint xs c">I prezzi partono da stime e diventano reali man mano che li verifichi. I nomi delle catene appartengono ai rispettivi proprietari.</p></>; break;
    case 'meals': ok = p.meals.length > 0; body = <><T t="Quali pasti pianifichiamo?" h="Scegline uno o più." />{(['B', 'P', 'C'] as MealType[]).map((m) => <Opt key={m} emoji={MEALS[m].emoji} title={MEALS[m].name} hint={MEALS[m].hint} on={p.meals.includes(m)} onClick={() => setProfile({ meals: (['B', 'P', 'C'] as MealType[]).filter((x) => flip(p.meals, m).includes(x)) })} />)}</>; break;
    case 'days': ok = p.days.length > 0; body = <><T t="Quando cucini?" h="Pianifichiamo i pasti solo per questi giorni." /><b className="c num green" style={{ fontSize: 58, lineHeight: 1 }}>{p.days.length}</b><span className="c muted" style={{ marginTop: -10 }}>{p.days.length === 1 ? 'giorno' : 'giorni'} a settimana</span><div className="row between" style={{ gap: 4 }}>{DAY2.map((d, k) => <button key={d} className={`round ${p.days.includes(k) ? 'on' : ''}`} aria-label={DAY[k]} aria-pressed={p.days.includes(k)} onClick={() => setProfile({ days: flip(p.days, k).sort() })}>{d}</button>)}</div><div className="row g8 wrap" style={{ justifyContent: 'center' }}><button className="chip" onClick={() => setProfile({ days: [0, 1, 2, 3, 4] })}>Lun–Ven</button><button className="chip" onClick={() => setProfile({ days: [0, 1, 2, 3, 4, 5, 6] })}>Tutti i giorni</button></div></>; break;
    case 'goal': body = <><T t="Che stile vuoi seguire?" h="Calorie e proteine di ogni piatto si regolano di conseguenza." />{(Object.keys(GOALS) as Goal[]).map((g) => <Opt key={g} emoji={GOALS[g].emoji} title={GOALS[g].name} hint={GOALS[g].hint} on={p.goal === g} onClick={() => setProfile({ goal: g })} />)}{p.body ? <BodyForm p={p} /> : <button className="btn ghost" onClick={() => setProfile({ body: { sex: 'd', age: 35, height: 168, weight: 65, activity: 'media' } })}>Calcola sul mio corpo</button>}<KcalNote p={p} /><p className="faint xs c">{p.body ? '' : 'Partiamo da 2.000 kcal, il fabbisogno medio di un adulto. '}È una guida per pianificare, non un consiglio medico. In gravidanza, con patologie o per diete importanti senti il tuo medico.</p></>; break;
    case 'budget': { const max = Math.max(60, Math.ceil((nMeals * heads * 6) / 10) * 10); const val = Math.min(p.budget, max); body = <><T t="Qual è il tuo budget settimanale?" h={nMeals === 1 ? 'Per un pasto a settimana.' : `Per tutti i ${nMeals} pasti. Ogni settimana cercherò di restare sotto questa cifra.`} /><div className="card col" style={{ alignItems: 'center', padding: '26px 20px' }}><span style={{ fontSize: 52 }}>💶</span><div className="num"><b className="green" style={{ fontSize: 48, letterSpacing: '-.04em' }}>{val} €</b> <span className="muted b">a settimana</span></div><Range label="Budget settimanale" min={10} max={max} step={5} value={val} set={(budget) => setProfile({ budget })} /><div className="row between faint xs num" style={{ width: '100%', marginTop: -10 }}><span>10 €</span><span>{max} €</span></div><span className={`tag ${ratio < 0.95 ? 'peach' : ''}`} style={{ fontSize: 14, padding: '6px 14px' }}>{mood[0]} {mood[1]}</span><span className="muted sm">{mood[2]}</span><span className="faint sm num">{eur(perHead)} a persona, a pasto</span></div></>; act = () => { setProfile({ budget: val }); next(); }; break; }
    case 'diet': body = <><T t="Segui una dieta?" h="Ti proporrò solo ricette adatte." /><div className="grid2">{([['tutto', '🍽️', 'Nessuna dieta', 'Mangio di tutto'], ['vegetariana', '🥕', 'Vegetariana', 'Niente carne né pesce'], ['vegana', '🌱', 'Vegana', '100% vegetale'], ['pescetariana', '🐟', 'Pescetariana', 'Pesce, niente carne']] as const).map(([id, e, t, h]) => <Opt v key={id} emoji={e} title={t} hint={h} on={p.diet === id} onClick={() => setProfile({ diet: id })} />)}</div></>; break;
    case 'allergies': label = p.allergies.length ? 'Continua' : 'Nessuna allergia'; body = <><T t="C’è qualcosa che non puoi mangiare?" h="Lo toglierò da ogni ricetta." /><div className="grid3">{ALLERGENS.map((a) => <Opt tile key={a.id} emoji={a.emoji} title={a.name} on={p.allergies.includes(a.id)} onClick={() => setProfile({ allergies: flip(p.allergies, a.id) })} />)}</div><p className="faint xs c">Controlla sempre le etichette: i produttori a volte cambiano gli ingredienti e possono esserci contaminazioni. Queste scelte restano solo sul tuo telefono.</p></>; break;
    case 'dislikes': label = p.dislikes.length ? 'Continua' : 'Mangio di tutto'; body = <><T t="C’è qualcosa che non ti piace?" h="Lo terrò fuori dal tuo piano." /><div className="grid3">{DISLIKES.map((d) => <Opt tile key={d.id} emoji={d.emoji} title={d.name} on={p.dislikes.includes(d.id)} onClick={() => setProfile({ dislikes: flip(p.dislikes, d.id) })} />)}</div></>; break;
    case 'kitchen': body = <><T t="Com’è la tua cucina?" h="Il piano cottura lo do per scontato." /><div className="grid2">{(Object.keys(TOOLS) as Tool[]).filter((t) => t !== 'm').map((t) => <Opt v key={t} emoji={TOOLS[t].emoji} title={TOOLS[t].name} on={p.tools.includes(t)} onClick={() => setProfile({ tools: flip(p.tools, t) })} />)}</div><h2 style={{ marginTop: 6 }}>Quanto tempo hai per cucinare?</h2><div className="row g8 wrap">{[20, 30, 45, 90].map((m) => <button key={m} className={`chip ${p.maxTime === m ? 'on' : ''}`} onClick={() => setProfile({ maxTime: m })}>{m === 90 ? 'Senza fretta' : `Max ${m} min`}</button>)}</div>{live.n < 12 && <div className="card honey sm">Con queste scelte restano poche ricette: qualche piatto potrebbe ripetersi.</div>}</>; break;
    case 'taste': return <Frame i={i} back={() => setI(i - 1)}><Taste onDone={(cuisines) => { setProfile({ cuisines }); finish(); }} /></Frame>;
  }
  return (
    <Frame i={i} back={i ? () => setI(STEPS[i - 1] === 'intro' ? i - 2 : i - 1) : s.onboarded ? onDone : undefined}
      pill={i > 2 && live.n > 0 ? <div className="meal-pill"><span className="stack">{live.show.map((r) => <Photo r={r} key={r.id} />)}</span><span className="grow" style={{ textAlign: 'right', lineHeight: 1.2 }}><span className="xs muted b">Il tuo pasto medio</span><br /><b className="num green" style={{ fontSize: 17 }}>{eur(live.price)}</b> <span className="xs">a persona</span></span></div> : undefined}
      foot={step !== 'motive' && <button className="btn" disabled={!ok} onClick={act}>{label}</button>}>
      {body}
    </Frame>
  );
}
function Frame({ i, back, pill, children, foot }: { i: number; back?: () => void; pill?: React.ReactNode; children: React.ReactNode; foot?: React.ReactNode }) {
  return (
    <div className="wiz">
      <div className="wiz-top">
        <div className="row between" style={{ minHeight: 44 }}>{back ? <button className="icon-btn" aria-label="Indietro" onClick={back}><ArrowLeft size={20} /></button> : <span style={{ width: 44 }} />}<span className="row g8"><img src="./icon.svg" width={26} height={26} alt="" style={{ borderRadius: 7 }} /><b>ChefHub</b></span><span style={{ width: 44 }} /></div>
        <div className="prog"><i style={{ width: `${((i + 1) / STEPS.length) * 100}%` }} /></div>{pill}
      </div>
      <div className="wiz-body" key={i}>{children}</div>{foot && <div className="wiz-foot">{foot}</div>}
    </div>
  );
}

function Taste({ onDone }: { onDone: (c: Partial<Record<Cuisine, boolean>>) => void }) {
  const [k, setK] = useState(0);
  const [ans, setAns] = useState<Partial<Record<Cuisine, boolean>>>({});
  const [dx, setDx] = useState(0);
  const start = useRef<number | null>(null);
  const [c, rid] = TASTE[k];
  const say = (v: boolean) => { const a = { ...ans, [c]: v }; setAns(a); setDx(0); if (k + 1 < TASTE.length) setK(k + 1); else onDone(a); };
  const end = () => { if (start.current == null) return; start.current = null; if (Math.abs(dx) > 85) say(dx > 0); else setDx(0); };
  return (<>
    <div className="col g6 c"><h1>Che sapore deve avere la tua settimana?</h1><p className="muted">Scorri a destra ciò che mangeresti, a sinistra ciò che eviteresti.</p></div>
    <div className="swipe" style={{ transform: `translateX(${dx}px) rotate(${dx / 22}deg)`, transition: start.current == null ? 'transform .2s' : 'none' }}
      onPointerDown={(e) => { start.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => start.current != null && setDx(e.clientX - start.current)} onPointerUp={end} onPointerCancel={end}>
      <Photo r={by[rid]} />
      <div className="cap"><h1>{CUISINES[c].emoji} {CUISINES[c].name}</h1><span>{CUISINES[c].ex}</span></div>
      {Math.abs(dx) > 30 && <span className={`tag ${dx > 0 ? 'lime' : 'peach'}`} style={{ position: 'absolute', top: 22, [dx > 0 ? 'left' : 'right']: 22, fontSize: 22, padding: '8px 18px' }}>{dx > 0 ? 'SÌ' : 'NO'}</span>}
    </div>
    <div className="row g20" style={{ justifyContent: 'center' }}>
      <button className="icon-btn white" style={{ width: 62, height: 62, color: 'var(--tomato)' }} aria-label="No" onClick={() => say(false)}><X size={28} strokeWidth={3} /></button>
      <button className="icon-btn" aria-label="Torna indietro" disabled={!k} style={{ opacity: k ? 1 : 0.35 }} onClick={() => setK(k - 1)}><Undo2 size={19} /></button>
      <button className="icon-btn" style={{ width: 62, height: 62, background: 'var(--deep)', color: 'var(--lime)' }} aria-label="Sì" onClick={() => say(true)}><Heart size={28} fill="currentColor" /></button>
    </div>
    <span className="c muted b sm num">{k + 1} di {TASTE.length}</span>
  </>);
}
