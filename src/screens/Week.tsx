import { ChevronLeft, ChevronRight, Plus, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { MEALS, nutrition } from '../data/recipes';
import { addDays, DAY, DAY3, short, today } from '../lib/dates';
import { MEAL_SHARE, targets } from '../lib/nutrition';
import { eur } from '../lib/prices';
import { createPlan, ingById, recipeById, thisWeek, useStore, useWeek } from '../lib/store';
import { fmtQty } from '../ui/format';
import { Bar, Empty, go, home, toast, useUI } from '../ui/kit';
import { MealRow } from './Home';

export function WeekNav({ week }: { week: string }) {
  const tw = thisWeek(), set = (w: string) => useUI.setState({ week: w });
  const label = week === tw ? 'Questa settimana' : week === addDays(tw, 7) ? 'Prossima settimana' : `Settimana del ${short(week)}`;
  return <div className="row between"><button className="icon-btn white" aria-label="Settimana precedente" onClick={() => set(addDays(week, -7))}><ChevronLeft size={20} /></button><div className="c"><h2>{label}</h2><span className="muted sm">{short(week)} – {short(addDays(week, 6))}</span></div><button className="icon-btn white" aria-label="Settimana successiva" disabled={week >= addDays(tw, 21)} onClick={() => set(addDays(week, 7))}><ChevronRight size={20} /></button></div>;
}

export function Week({ week }: { week: string }) {
  const s = useStore(), v = useWeek(week), [busy, setBusy] = useState(false);
  const slots = s.plans[week]?.slots ?? [], p = s.profile, tg = targets(p), t = today();
  const make = () => { setBusy(true); setTimeout(() => { const miss = createPlan(week); setBusy(false); toast(miss.length ? `Non ho ricette adatte per: ${miss.map((m) => MEALS[m].name.toLowerCase()).join(', ')}` : 'Settimana pronta! 🎉'); }, 350); };
  const left = v.sim.leftovers;
  const past = week < thisWeek();
  const canPlan = !past && p.days.some((d) => addDays(week, d) >= t);
  return (
    <div className="page">
      <WeekNav week={week} />
      {!slots.length ? <Empty emoji={past ? '🗓️' : '🍳'} title={past ? 'Qui non avevi pianificato' : 'Nessun pasto pianificato'} text={past ? 'Torna alla settimana corrente per iniziare.' : canPlan ? 'Scelgo io i piatti giusti per budget, gusti e ciò che hai già in casa.' : 'Per questa settimana i tuoi giorni di cucina sono già passati: vai alla prossima.'}>{canPlan && <button className="btn" onClick={make} disabled={busy}>{busy ? <RefreshCw className="spin" size={18} /> : '✨'} Crea la settimana</button>}{!canPlan && !past && <button className="btn" onClick={() => useUI.setState({ week: addDays(week, 7) })}>Vai alla prossima</button>}</Empty> : <>
        <button className="card dark col g8" onClick={() => home('shop')}>
          <span className="row between"><span className="num"><b style={{ fontSize: 28 }}>{eur(v.total)}</b> <span style={{ opacity: 0.75 }}>su {eur(p.budget)}</span></span><span className={`tag ${v.total > p.budget ? 'peach' : 'lime'}`}>{v.total > p.budget ? `${eur(v.total - p.budget)} oltre` : `${eur(p.budget - v.total)} sotto`}</span></span>
          <Bar pct={(v.total / p.budget) * 100} over={v.total > p.budget} />
          <span className="xs" style={{ opacity: 0.75 }}>È il costo dello scontrino, a confezioni intere{v.sim.stockValue > 1 ? `. ${eur(v.sim.stockValue)} restano in dispensa per le prossime settimane` : ''}.</span>
        </button>
        {left.length > 0 && <div className="card honey col g6"><h3>♻️ Resterà un po’ di…</h3>{left.slice(0, 5).map((l) => { const i = ingById(l.id, s)!; return <span className="sm" key={l.id + l.opened}><b>{i.name}</b>, {fmtQty(i, l.qty)}: {l.freeze ? 'porziona e congela' : `da finire entro ${DAY3[(new Date(l.by + 'T12:00').getDay() + 6) % 7].toLowerCase()} ${short(l.by)}`}</span>; })}</div>}
        {!left.length && v.live.length > 1 && <div className="card mint row g8"><span style={{ fontSize: 24 }}>🌱</span><span className="sm grow"><b>Zero sprechi previsti.</b> Tutto il fresco che apri finisce in un piatto.</span></div>}
        {Array.from({ length: 7 }, (_, d) => {
          const date = addDays(week, d), xs = slots.filter((x) => x.date === date);
          if (!xs.length && (date < t || !p.days.includes(d))) return null;
          const n = xs.reduce((a, x) => { const r = recipeById(x.recipeId, s); if (!r) return a; const q = nutrition(r, (id) => ingById(id, s)); return { k: a.k + q.kcal * x.factor, p: a.p + q.prot * x.factor, s: a.s + MEAL_SHARE[x.meal] }; }, { k: 0, p: 0, s: 0 });
          const free = p.meals.filter((m) => !xs.some((x) => x.meal === m));
          return (
            <section key={date}>
              <div className="day-h"><h2>{DAY[d]} <span className="faint sm" style={{ fontWeight: 600 }}>{date === t ? 'oggi' : short(date)}</span></h2><span className="muted xs num">{Math.round(n.k)} / {Math.round(tg.kcal * (n.s || 1))} kcal · {Math.round(n.p)} g prot.</span></div>
              <div className="card list" style={{ padding: 4 }}>
                {xs.map((x) => <MealRow key={x.meal} x={x} reuse={v.reuseOf(x).map((u) => ingById(u.id, s)?.name.toLowerCase() ?? '')} />)}
                {date >= t && free.map((m) => <button key={m} className="row" style={{ padding: 14, width: '100%', color: 'var(--green)', fontWeight: 700 }} onClick={() => go({ t: 'pick', date, meal: m })}><Plus size={18} /> Aggiungi {MEALS[m].name.toLowerCase()}</button>)}
              </div>
            </section>
          );
        })}
        {canPlan && <><button className="btn ghost" onClick={make} disabled={busy}><RefreshCw size={18} className={busy ? 'spin' : ''} /> Rimescola la settimana</button><p className="faint xs c">I pasti bloccati con il lucchetto e quelli già cucinati restano dove sono.</p></>}
      </>}
    </div>
  );
}
