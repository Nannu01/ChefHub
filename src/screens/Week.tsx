import { ChevronLeft, ChevronRight, Plus, RefreshCw } from 'lucide-react';
import { create } from 'zustand';
import { MEALS, nutrition } from '../data/recipes';
import { ingEmoji } from '../data/emoji';
import { addDays, DAY, DAY3, short, today, weekday } from '../lib/dates';
import { MEAL_SHARE, targets } from '../lib/nutrition';
import { eur } from '../lib/prices';
import { createPlanSmooth, ingById, recipeById, thisWeek, useStore, useWeek } from '../lib/store';
import { fmtQty } from '../ui/format';
import { Bar, Count, Empty, go, home, Pill, toast, useUI } from '../ui/kit';
import { Emo, Pot } from '../ui/emo';
import { burst, buzz } from '../ui/fx';
import { MealRow } from './Home';

export function WeekNav({ week }: { week: string }) {
  const tw = thisWeek(), set = (w: string) => { buzz(); useUI.setState({ week: w }); };
  const label = week === tw ? 'Questa settimana' : week === addDays(tw, 7) ? 'Prossima settimana' : `Settimana del ${short(week)}`;
  return <div className="row between"><button className="icon-btn white" aria-label="Settimana precedente" onClick={() => set(addDays(week, -7))}><ChevronLeft size={22} strokeWidth={2.6} /></button><div className="c"><h2>{label}</h2><span className="muted sm b">{short(week)} – {short(addDays(week, 6))}</span></div><button className="icon-btn white" aria-label="Settimana successiva" disabled={week >= addDays(tw, 21)} style={{ opacity: week >= addDays(tw, 21) ? 0.4 : 1 }} onClick={() => set(addDays(week, 7))}><ChevronRight size={22} strokeWidth={2.6} /></button></div>;
}

const COOKING = ['Scelgo i piatti che ti piacciono…', 'Incastro gli ingredienti aperti…', 'Controllo il budget…', 'Un pizzico di stagione…'];
/** Attesa animata: Pentolino bolle mentre calcolo */
export function Cooking({ pct }: { pct: number }) {
  return <div className="card dark col c" style={{ alignItems: 'center', padding: '30px 20px' }} role="status"><Pot mood="cuoce" size={140} /><h2 key={Math.floor(pct * 4)} className="pop">{COOKING[Math.min(3, Math.floor(pct * 4))]}</h2><div style={{ width: '80%' }}><Bar pct={pct * 100} /></div></div>;
}

/** Crea il menù mostrando Pentolino al lavoro: si può chiamare da qualunque schermata */
const useMaking = create<{ week: string | null; pct: number }>(() => ({ week: null, pct: 0 }));
export async function makePlan(week: string) {
  if (useMaking.getState().week) return;
  buzz(15); useMaking.setState({ week, pct: 0 });
  try {
    const [miss] = await Promise.all([createPlanSmooth(week, {}, (pct) => useMaking.setState({ pct })), new Promise((ok) => setTimeout(ok, 1100))]);
    burst({ x: innerWidth / 2, y: innerHeight * 0.4 });
    toast(miss.length ? `Non ho ricette adatte per: ${miss.map((m) => MEALS[m].name.toLowerCase()).join(', ')}` : 'La tua settimana è pronta!', miss.length ? '🤔' : '🎉');
  } finally { useMaking.setState({ week: null }); }
}

export function Week({ week }: { week: string }) {
  const s = useStore(), v = useWeek(week), busy = useMaking((m) => m.week === week), pct = useMaking((m) => m.pct);
  const slots = s.plans[week]?.slots ?? [], p = s.profile, tg = targets(p), t = today();
  const make = () => void makePlan(week);
  const left = v.sim.leftovers;
  const past = week < thisWeek();
  const canPlan = !past && p.days.some((d) => addDays(week, d) >= t);
  const saved = new Set(slots.flatMap((x) => v.reuseOf(x).map((u) => u.id))).size;
  return (
    <div className="page">
      <WeekNav week={week} />
      <div className="days">{Array.from({ length: 7 }, (_, d) => { const date = addDays(week, d), xs = slots.filter((x) => x.date === date); return <button key={d} className={`${date === t ? 'now' : ''} ${xs.length ? '' : 'off'}`} disabled={!xs.length} aria-label={`Vai a ${DAY[d]}`} onClick={() => document.getElementById('g' + date)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{DAY3[d]}<b>{+date.slice(8)}</b><span>{xs.map((x) => <i key={x.meal} className={x.cooked ? 'x' : ''} style={{ background: x.cooked ? undefined : { B: '#F7B500', P: '#5DB56A', C: '#8878E8' }[x.meal] }} />)}</span></button>; })}</div>
      {busy ? <Cooking pct={pct} /> : !slots.length ? <Empty mood={past ? 'dorme' : 'ciao'} title={past ? 'Qui non avevi pianificato' : 'Settimana tutta da inventare'} text={past ? 'Torna alla settimana corrente per iniziare.' : canPlan ? 'Scelgo io i piatti giusti per budget, gusti e stagione.' : 'Per questa settimana i tuoi giorni di cucina sono già passati: vai alla prossima.'}>{canPlan && <button className="btn" onClick={make}><Emo e="✨" size={24} /> Crea la settimana</button>}{!canPlan && !past && <button className="btn" onClick={() => useUI.setState({ week: addDays(week, 7) })}>Vai alla prossima</button>}</Empty> : <>
        <button className="card dark col g10" onClick={() => home('shop')}>
          <span className="row between"><span className="num"><b style={{ fontSize: 32, lineHeight: 1 }}><Count value={v.total} fmt={eur} /></b> <span style={{ opacity: 0.78 }}>su {eur(p.budget)}</span></span>{v.total > p.budget ? <Pill e="😬" color="corallo">{eur(v.total - p.budget)} oltre</Pill> : <Pill e="😌" color="lime">{eur(p.budget - v.total)} sotto</Pill>}</span>
          <Bar pct={(v.total / p.budget) * 100} over={v.total > p.budget} />
          <span className="xs" style={{ opacity: 0.82 }}>È il costo dello scontrino, a confezioni intere{v.sim.stockValue > 1 ? `. Ti avanzano ${eur(v.sim.stockValue)} di scorte che uso nelle prossime settimane` : ''}.</span>
        </button>
        {(saved > 0 || left.length > 0) && <div className={`card ${left.length ? 'honey' : 'mint'} row`} style={{ alignItems: 'flex-start' }}><Emo e={left.length ? '♻️' : '🌍'} size={40} />
          <div className="grow col g6">{saved > 0 && <span className="sm"><b>{saved === 1 ? 'Una confezione aperta finisce' : `${saved} confezioni aperte finiscono`} in un altro piatto</b>, senza sprechi.</span>}
            {left.length > 0 ? <><span className="sm b">Resterà un po’ di:</span>{left.slice(0, 5).map((l) => { const i = ingById(l.id, s)!; return <span className="sm row g6" key={l.id + l.opened}><Emo e={ingEmoji(i)} size={20} /><span><b>{i.name}</b>, {fmtQty(i, l.qty)}: {l.freeze ? 'porziona e congela' : `da finire entro ${DAY3[weekday(l.by)].toLowerCase()} ${short(l.by)}`}</span></span>; })}</> : <span className="sm">Tutto il fresco che apri viene usato.</span>}</div></div>}
        {Array.from({ length: 7 }, (_, d) => {
          const date = addDays(week, d), xs = slots.filter((x) => x.date === date);
          if (!xs.length && (date < t || !p.days.includes(d))) return null;
          const n = xs.reduce((a, x) => { const r = recipeById(x.recipeId, s); if (!r) return a; const q = nutrition(r, (id) => ingById(id, s)); return { k: a.k + q.kcal * x.factor, p: a.p + q.prot * x.factor, s: a.s + MEAL_SHARE[x.meal] }; }, { k: 0, p: 0, s: 0 });
          const free = p.meals.filter((m) => !xs.some((x) => x.meal === m)), ok = Math.abs(n.k / (tg.kcal * (n.s || 1)) - 1) < 0.12;
          return (
            <section key={date} id={'g' + date} style={{ scrollMarginTop: 'calc(var(--sat) + 12px)' }}>
              <div className="day-h"><h2>{DAY[d]} {date === t ? <Pill color="lime">oggi</Pill> : <span className="faint sm">{short(date)}</span>}</h2><span className="row g4"><Pill e="🔥" color={ok ? 'prato' : 'sole'}>{Math.round(n.k)} kcal</Pill><Pill e="💪" color="corallo">{Math.round(n.p)} g</Pill></span></div>
              <div className="card list" style={{ padding: 5 }}>
                {xs.map((x) => <MealRow key={x.meal} x={x} reuse={v.reuseOf(x).map((u) => ingById(u.id, s)?.name.toLowerCase() ?? '')} />)}
                {date >= t && free.map((m) => <button key={m} className="row b green" style={{ padding: 14, width: '100%' }} onClick={() => go({ t: 'pick', date, meal: m })}><Plus size={19} strokeWidth={3} /> Aggiungi {MEALS[m].name.toLowerCase()}</button>)}
              </div>
            </section>
          );
        })}
        {canPlan && <><button className="btn ghost" onClick={make}><RefreshCw size={18} strokeWidth={2.8} /> Rimescola la settimana</button><p className="faint xs c">I piatti fissati con il lucchetto e quelli già cucinati restano dove sono.</p></>}
      </>}
    </div>
  );
}
