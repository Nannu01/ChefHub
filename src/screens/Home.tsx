import { ChevronRight, Settings, Sparkles } from 'lucide-react';
import { MEALS, nutrition } from '../data/recipes';
import { DAY, short, today, weekday } from '../lib/dates';
import { targets } from '../lib/nutrition';
import { eur, STORES } from '../lib/prices';
import { createPlan, currentWeek, expiring, ingById, recipeById, thisWeek, useStore, useWeek } from '../lib/store';
import { fits, sortSlots } from '../lib/planner';
import { RECIPES } from '../data/recipes';
import type { Slot } from '../lib/types';
import { fmtQty, relDay } from '../ui/format';
import { Bar, Empty, go, home, Photo, useUI } from '../ui/kit';

export function MealRow({ x, reuse, day }: { x: Slot; reuse?: string[]; day?: boolean }) {
  const s = useStore(), r = recipeById(x.recipeId, s);
  if (!r) return null;
  const n = nutrition(r, (id) => ingById(id, s));
  return (
    <button className={`meal ${x.cooked ? 'done' : ''}`} onClick={() => go({ t: 'recipe', id: r.id, slot: x })}>
      <Photo r={r} className="thumb" />
      <span className="grow">
        <span className="xs b green">{day && `${DAY[weekday(x.date)]} · `}{MEALS[x.meal].name}{x.cooked && ' · cucinato ✓'}{x.locked && ' · bloccato'}</span>
        <h3 className="nm">{r.name}</h3>
        <span className="muted xs num">{r.time} min · {Math.round(n.kcal * x.factor)} kcal · {Math.round(n.prot * x.factor)} g proteine</span>
        {!!reuse?.length && <span className="tag" style={{ marginTop: 5, whiteSpace: 'normal' }}>♻️ Finisce: {reuse.join(', ')}</span>}
      </span>
      <ChevronRight size={18} color="var(--faint)" style={{ flex: 'none' }} />
    </button>
  );
}

export function Home() {
  const s = useStore();
  const week = thisWeek(), next = currentWeek(s.profile);
  const v = useWeek(week);
  const t = today(), h = new Date().getHours();
  const plan = s.plans[week], todays = sortSlots(plan?.slots.filter((x) => x.date === t) ?? []);
  const upcoming = sortSlots([...(plan?.slots ?? []), ...(s.plans[next]?.slots ?? [])].filter((x, i, a) => x.date > t && !x.cooked && a.findIndex((y) => y.date === x.date && y.meal === x.meal) === i)).slice(0, 2);
  const exp = expiring(s, 3), tg = targets(s.profile);
  const shown = s.plans[next] ? next : week, vv = useWeek(shown);
  const todayN = todays.reduce((a, x) => { const r = recipeById(x.recipeId, s); if (!r) return a; const n = nutrition(r, (id) => ingById(id, s)); return { k: a.k + n.kcal * x.factor, p: a.p + n.prot * x.factor }; }, { k: 0, p: 0 });
  const inspire = RECIPES.filter((r) => fits(r, s.profile, (id) => ingById(id, s))).filter((_, i) => (i + new Date().getDate()) % 6 === 0).slice(0, 8);
  const hasAny = s.plans[week]?.slots.length || s.plans[next]?.slots.length;
  return (
    <div className="page">
      <div className="row between"><div><h1>{h < 12 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera'} 👋</h1><span className="muted">{DAY[weekday(t)]} {short(t)}</span></div><button className="icon-btn white" aria-label="Profilo e impostazioni" onClick={() => go({ t: 'profile' })}><Settings size={20} /></button></div>

      {!hasAny ? <Empty emoji="🍲" title="La tua settimana è ancora vuota" text="Bastano pochi secondi per riempirla di piatti nel tuo budget."><button className="btn" onClick={() => { createPlan(next); useUI.setState({ week: next }); home('week'); }}><Sparkles size={18} /> Crea la mia settimana</button></Empty> : <>
        {!!exp.length && (
          <div className="card honey col g8">
            <h3>♻️ Da usare presto</h3>
            {exp.slice(0, 4).map(({ lot, ing, days }) => {
              const used = v.live.find((x) => x.date >= t && recipeById(x.recipeId, s)?.ings.some((i) => i.id === ing.id));
              return <button className="row between" style={{ minHeight: 44 }} key={lot.uid} onClick={() => go({ t: 'lot', uid: lot.uid })}><span className="grow"><b>{ing.name}</b> <span className="muted sm">{fmtQty(ing, lot.qty)}</span><br /><span className={`xs ${days < 0 ? 'red b' : 'muted'}`}>{relDay(days)}{used ? ` · in menù ${used.date === t ? 'oggi' : DAY[weekday(used.date)].toLowerCase()}` : ''}</span></span><ChevronRight size={17} /></button>;
            })}
          </div>)}
        <section className="col g8">
          <h2>Oggi in tavola</h2>
          {todays.length ? <div className="card list" style={{ padding: 4 }}>{todays.map((x) => <MealRow key={x.meal} x={x} reuse={v.reuseOf(x).map((u) => ingById(u.id, s)?.name.toLowerCase() ?? '')} />)}</div>
            : <div className="card flat row"><span style={{ fontSize: 28 }}>🛋️</span><span className="grow"><b>Oggi non si cucina</b><br /><span className="muted sm">Goditi il giorno libero.</span></span><button className="link" onClick={() => go({ t: 'pick', date: t, meal: s.profile.meals.at(-1) ?? 'C' })}>Aggiungi</button></div>}
          {todays.length > 0 && <span className="muted sm num">Oggi dal piano: {Math.round(todayN.k)} kcal e {Math.round(todayN.p)} g di proteine, su un obiettivo di {tg.kcal.toLocaleString('it-IT')} kcal e {tg.prot} g.</span>}
        </section>
        {!!upcoming.length && <section className="col g8"><h2>In arrivo</h2><div className="card list" style={{ padding: 4 }}>{upcoming.map((x) => <MealRow key={x.date + x.meal} x={x} day />)}</div></section>}
        <button className="card dark col g8" onClick={() => { useUI.setState({ week: shown }); home('shop'); }}>
          <span className="row between"><span className="sm" style={{ opacity: 0.8 }}>Spesa {shown === week ? 'di questa settimana' : 'della prossima settimana'} da {STORES[s.profile.store].name}</span><ChevronRight size={18} /></span>
          <span className="num"><b style={{ fontSize: 30 }}>{eur(vv.total)}</b> <span style={{ opacity: 0.75 }}>su {eur(s.profile.budget)}</span></span>
          <Bar pct={(vv.total / s.profile.budget) * 100} over={vv.total > s.profile.budget} />
        </button>
      </>}
      <section className="col g8"><h2>Idee per te</h2><div className="chips" style={{ gap: 12 }}>{inspire.map((r) => <button key={r.id} className="rcard" style={{ width: 164, flex: 'none' }} onClick={() => go({ t: 'recipe', id: r.id })}><Photo r={r} /><span className="bd"><h3>{r.name}</h3><span className="muted xs">{r.time} min</span></span></button>)}</div></section>
      <button className="card mint row" onClick={() => go({ t: 'fridge' })}><span style={{ fontSize: 32 }}>📸</span><span className="grow"><h3>Fotografa il frigo</h3><span className="muted sm">Ti propongo piatti per svuotarlo</span></span><ChevronRight size={18} /></button>
    </div>
  );
}
