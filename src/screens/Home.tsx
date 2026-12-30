import { Check, ChevronRight, RotateCcw, Settings, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { MEALS, nutrition, RECIPES } from '../data/recipes';
import { flag, ingEmoji } from '../data/emoji';
import { monthOf, recipeSeason } from '../data/season';
import { cardTags, tagsOf } from '../data/tags';
import { DAY, short, today, weekday } from '../lib/dates';
import { targets } from '../lib/nutrition';
import { eur, portionCost, STORES } from '../lib/prices';
import { allRecipes, currentWeek, expiring, forget, freeze, ingById, pending, priceCtx, recipeById, skipMeal, thisWeek, toConfirm, toggleCooked, useStore, useWeek } from '../lib/store';
import { canFreeze, fits, sortSlots } from '../lib/planner';
import type { Recipe, Slot } from '../lib/types';
import { fmtQty, relDay } from '../ui/format';
import { Bar, Count, Empty, Full, go, hasPhoto, home, Photo, Pill, Ring, RTags, Say, Sec, Sheet, swapView, toast, useUI } from '../ui/kit';
import { makePlan } from './Week';
import { Emo, Pot } from '../ui/emo';
import { burst, buzz } from '../ui/fx';

/** Riga di un pasto pianificato */
export function MealRow({ x, reuse, day }: { x: Slot; reuse?: string[]; day?: boolean }) {
  const s = useStore(), r = recipeById(x.recipeId, s);
  if (!r) return null;
  const look = (id: string) => ingById(id, s), n = nutrition(r, look);
  const tags = cardTags(tagsOf(r, { look, cost: portionCost(r.ings, priceCtx(s)), today: x.date, factor: x.factor }), reuse?.length ? 1 : 2);
  return (
    <button className={`meal ${x.cooked || x.skipped ? 'done' : ''}`} onClick={() => go({ t: 'recipe', id: r.id, slot: x })}>
      <Photo r={r} className="thumb">{x.cooked && <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(44,130,82,.45)' }}><Check color="#fff" strokeWidth={4} size={34} /></span>}</Photo>
      <span className="grow">
        <span className="row g6 wrap"><span className={`tag m-${x.meal}`}><Emo e={MEALS[x.meal].emoji} size={15} />{day ? `${DAY[weekday(x.date)]}, ${MEALS[x.meal].name.toLowerCase()}` : MEALS[x.meal].name}</span>{x.cooked ? <Pill e="✅" color="prato">Cucinato</Pill> : x.skipped ? <Pill color="sabbia">Saltato</Pill> : x.locked && <Pill e="🔒" color="sabbia">Fisso</Pill>}</span>
        <h3 className="nm" style={{ display: 'inline' }}>{r.name}</h3>
        <span className="muted xs num b" style={{ display: 'block', margin: '3px 0 5px' }}>{r.time} min · {Math.round(n.kcal * x.factor)} kcal · {Math.round(n.prot * x.factor)} g prot.</span>
        <span className="row g4 wrap">{!!reuse?.length && <span className="tag t-menta" style={{ whiteSpace: 'normal' }}><Emo e="♻️" size={15} />finisce {reuse.slice(0, 2).join(' e ')}</span>}<RTags ids={tags} /></span>
      </span>
      <ChevronRight size={19} color="var(--faint)" style={{ flex: 'none' }} />
    </button>
  );
}

export function RecipeCard({ r, onClick, width, fav, cost, kcal }: { r: Recipe; onClick: () => void; width?: number; fav?: boolean; cost: number; kcal?: number }) {
  const s = useStore.getState(), look = (id: string) => ingById(id, s);
  const tags = cardTags(tagsOf(r, { look, cost, today: today() }));
  return (
    <button className="rcard" style={{ width }} onClick={onClick}>
      <Photo r={r}>{r.from && <span className="fl"><Emo e={flag(r.from)} size={20} /></span>}{fav && <span className="fl" style={{ right: r.from ? 44 : 9 }}><Emo e="❤️" size={18} /></span>}{cost > 0 && <span className="price num">{eur(cost)}</span>}</Photo>
      <span className="bd"><h3>{r.name}</h3><span className="muted xs num b">{r.time} min{kcal ? ` · ${Math.round(kcal)} kcal` : ''}</span><span className="row g4 wrap" style={{ marginTop: 'auto' }}><RTags ids={tags} /></span></span>
    </button>
  );
}

/** Ordine casuale ma stabile per tutta la giornata */
export const daily = (id: string, salt = today()) => { let h = 2166136261; for (const c of salt + id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };

export function Home() {
  const s = useStore();
  const week = thisWeek(), next = currentWeek(s.profile);
  const v = useWeek(week);
  const t = today(), h = new Date().getHours();
  const plan = s.plans[week], todays = sortSlots(plan?.slots.filter((x) => x.date === t) ?? []);
  const upcoming = sortSlots([...(plan?.slots ?? []), ...(s.plans[next]?.slots ?? [])].filter((x, i, a) => x.date > t && pending(x) && a.findIndex((y) => y.date === x.date && y.meal === x.meal) === i)).slice(0, 2);
  const exp = expiring(s, 3).filter((x) => x.lot.opened || x.days <= 1), tg = targets(s.profile), ask = toConfirm(s);
  const shown = s.plans[next] ? next : week, vv = useWeek(shown);
  const look = (id: string) => ingById(id, s);
  const todayN = todays.reduce((a, x) => { const r = recipeById(x.recipeId, s); if (!r) return a; const n = nutrition(r, look); return { k: a.k + n.kcal * x.factor, p: a.p + n.prot * x.factor }; }, { k: 0, p: 0 });
  const inspire = useMemo(() => {
    const m = monthOf(t);
    return RECIPES.filter((r) => fits(r, s.profile, (id) => ingById(id, s)) && recipeSeason(r, m).sold).map((r) => ({ r, k: daily(r.id) - (hasPhoto(r) ? 0.5 : 0) - recipeSeason(r, m).best * 0.12 })).sort((a, b) => a.k - b.k).slice(0, 10).map((x) => x.r);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.profile, t]);
  const hasAny = s.plans[week]?.slots.length || s.plans[next]?.slots.length;
  const nextMeal = todays.find(pending), nr = nextMeal && recipeById(nextMeal.recipeId, s);
  const allDone = todays.length > 0 && !nextMeal;
  const slots = plan?.slots ?? [], cooked = slots.filter((x) => x.cooked).length;
  return (
    <div className="page">
      <div className="row between"><div><h1>{h < 5 ? 'Ancora in piedi?' : h < 12 ? 'Buongiorno!' : h < 18 ? 'Buon pomeriggio!' : 'Buonasera!'}</h1><span className="muted b">{DAY[weekday(t)]} {short(t)}</span></div><button className="icon-btn white" aria-label="Profilo e impostazioni" onClick={() => go({ t: 'profile' })}><Settings size={21} /></button></div>

      {!hasAny ? <Empty title="Cosa mangiamo questa settimana?" text="Ci penso io: piatti che ti piacciono, dentro il tuo budget."><button className="btn" onClick={() => { useUI.setState({ week: next }); home('week'); void makePlan(next); }}><Sparkles size={19} /> Crea la mia settimana</button></Empty> : <>
        <Say mood={allDone ? 'festa' : !todays.length ? 'dorme' : h >= 11 ? 'cuoce' : 'ciao'} onClick={() => (nr ? go({ t: 'recipe', id: nr.id, slot: nextMeal }) : go({ t: 'surprise' }))}>
          {allDone ? 'Oggi hai cucinato tutto. Che bravura!' : nr ? <>{MEALS[nextMeal.meal].name}: <span className="green">{nr.name}</span>. {nr.time <= 20 ? 'Un attimo ed è pronto.' : nr.tags.includes('anticipo') ? 'Puoi prepararlo prima.' : `Ci vogliono ${nr.time} minuti.`}</> : 'Oggi non si cucina. Vuoi un’idea a sorpresa?'}
        </Say>

        {ask.map((x) => { const r = recipeById(x.recipeId, s); return r && (
          <div className="card sky col g10" key={x.meal}><div className="row"><Photo r={r} className="thumb" /><span className="grow"><h3>Com’è andata ieri?</h3><span className="muted sm">{MEALS[x.meal].name}: {r.name}</span></span></div>
            <div className="row g8"><button className="btn sm grow" onClick={(e) => { burst(e.currentTarget); buzz(20); toggleCooked(x); toast('Segnato. Gli avanzi li tengo d’occhio io', '😋'); }}><Check size={18} strokeWidth={3.4} /> Cucinato</button><button className="btn ghost sm grow" onClick={() => { skipMeal(x); toast('Ok! Quello che hai comprato resta per i prossimi piatti', '👍'); }}><X size={18} strokeWidth={3.4} /> Saltato</button></div></div>); })}

        <Sec e="🍽️" title="Oggi in tavola" right={todays.length > 0 && <Pill e="🔥" color="pesca">{Math.round(todayN.k)} kcal</Pill>}>
          {todays.length ? <div className="card list" style={{ padding: 5 }}>{todays.map((x) => <MealRow key={x.meal} x={x} reuse={v.reuseOf(x).map((u) => ingById(u.id, s)?.name.toLowerCase() ?? '')} />)}</div>
            : <div className="card flat row"><Emo e="🛋️" size={44} /><span className="grow"><b>Giorno libero</b><br /><span className="muted sm">Oppure cuciniamo qualcosa lo stesso?</span></span><button className="link" onClick={() => go({ t: 'pick', date: t, meal: s.profile.meals.at(-1) ?? 'C' })}>Aggiungi</button></div>}
        </Sec>

        {!!exp.length && <Sec e="♻️" title="Da finire presto"><div className="hbar">{exp.slice(0, 8).map(({ lot, ing, days, by }) => {
          const used = v.live.find((x) => x.date >= t && recipeById(x.recipeId, s)?.ings.some((i) => i.id === ing.id));
          return <button className="card honey col g6" style={{ width: 158, padding: 14 }} key={lot.uid} onClick={() => go({ t: 'use', id: ing.id })}><Emo e={ingEmoji(ing)} size={44} /><span><b>{ing.name}</b><br /><span className="muted xs b">{fmtQty(ing, lot.qty)}</span></span>{canFreeze(ing) && !(used && used.date <= by) ? <Pill e="🧊" color="cielo">{used ? `congela, serve ${DAY[weekday(used.date)].slice(0, 3).toLowerCase()}` : 'porziona e congela'}</Pill> : used ? <Pill e="✅" color="prato">{used.date === t ? 'nel menù di oggi' : `in menù ${DAY[weekday(used.date)].slice(0, 3).toLowerCase()}`}</Pill> : <Pill e="⏳" color={days <= 1 ? 'corallo' : 'sole'}>{relDay(days).replace('da usare ', '')}</Pill>}</button>;
        })}</div></Sec>}

        {!!upcoming.length && <Sec e="⏭️" title="In arrivo"><div className="card list" style={{ padding: 5 }}>{upcoming.map((x) => <MealRow key={x.date + x.meal} x={x} day />)}</div></Sec>}

        <button className="card dark col g10" onClick={() => { useUI.setState({ week: shown }); home('shop'); }}>
          <span className="row between"><span className="sm b" style={{ opacity: 0.85 }}>Spesa {shown === week ? 'di questa settimana' : 'della prossima settimana'} da {STORES[s.profile.store].name}</span><ChevronRight size={18} /></span>
          <span className="row"><Emo e="🛒" size={46} /><span className="num grow"><b style={{ fontSize: 32, lineHeight: 1 }}><Count value={vv.total} fmt={eur} /></b> <span style={{ opacity: 0.78 }}>su {eur(s.profile.budget)}</span></span></span>
          <Bar pct={(vv.total / s.profile.budget) * 100} over={vv.total > s.profile.budget} />
        </button>
        {slots.length > 0 && <div className="grid2">
          <div className="card col c g6" style={{ alignItems: 'center' }}><Ring pct={(cooked / slots.length) * 100}><b style={{ fontSize: 18 }}>{cooked}/{slots.length}</b></Ring><span className="sm b">piatti cucinati</span></div>
          <div className="card col c g6" style={{ alignItems: 'center' }}><Ring pct={todays.length ? (todayN.p / tg.prot) * 100 : 0} color="#EE6C4D" track="#FFE1D8"><b style={{ fontSize: 18 }}>{Math.round(todayN.p)}<span className="xs"> g</span></b></Ring><span className="sm b">proteine oggi su {tg.prot} g</span></div>
        </div>}
      </>}
      <div className="grid2">
        <button className="card lilla col g6" onClick={() => go({ t: 'surprise' })}><Emo e="🎲" size={46} className="wob" /><span><h3>Sorprendimi</h3><span className="muted sm">Un piatto a caso, giusto per te</span></span></button>
        <button className="card sky col g6" onClick={() => go({ t: 'fridge' })}><Emo e="📸" size={46} /><span><h3>Foto del frigo</h3><span className="muted sm">Idee con quello che hai</span></span></button>
      </div>
      <Sec e="💡" title="Idee di oggi" right={<button className="link sm" onClick={() => home('recipes')}>Tutte</button>}><div className="hbar">{inspire.map((r) => <RecipeCard key={r.id} r={r} width={176} cost={portionCost(r.ings, priceCtx(s))} onClick={() => go({ t: 'recipe', id: r.id })} />)}</div></Sec>
    </div>
  );
}

/** Ricette per finire un ingrediente aperto */
export function UseUp({ id }: { id: string }) {
  const s = useStore(), i = ingById(id, s), lots = s.pantry.filter((l) => l.id === id && l.qty > 0);
  const t = today(), list = useMemo(() => {
    const other = new Set(s.pantry.filter((l) => l.qty > 0).map((l) => l.id)), m = monthOf(t);
    return allRecipes(s).filter((r) => r.ings.some((x) => x.id === id) && r.meals.some((x) => x !== 'B' || s.profile.meals.includes('B')) && fits(r, s.profile, (x) => ingById(x, s)))
      .map((r) => ({ r, k: r.ings.filter((x) => other.has(x.id)).length + recipeSeason(r, m).best * 0.3 - recipeSeason(r, m).out + daily(r.id) })).sort((a, b) => b.k - a.k).slice(0, 14).map((x) => x.r);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  if (!i) return null;
  return (
    <Sheet title={i.name} emoji={ingEmoji(i)}>
      {lots.length > 0 && <p className="muted" style={{ marginTop: -8 }}>Ne restano circa {fmtQty(i, lots.reduce((a, l) => a + l.qty, 0))}. Ecco come finirla in bellezza.</p>}
      <div className="card list" style={{ padding: 5 }}>{list.map((r) => <button className="meal" key={r.id} onClick={() => swapView({ t: 'recipe', id: r.id })}><Photo r={r} className="thumb" /><span className="grow"><h3>{r.name}</h3><span className="muted xs b">{r.time} min · {eur(portionCost(r.ings, priceCtx(s)))} a porzione</span></span><ChevronRight size={18} color="var(--faint)" /></button>)}</div>
      {!list.length && <p className="muted">Non ho ricette adatte ai tuoi gusti con questo ingrediente.</p>}
      {canFreeze(i) && lots.some((l) => !l.frozen) && <button className="btn" onClick={() => { freeze(id); useUI.setState((u) => ({ stack: u.stack.slice(0, -1) })); toast('Perfetto, ora dura fino a due mesi', '🧊'); }}><Emo e="🧊" size={24} /> L’ho messo in freezer</button>}
      <button className="btn ghost" onClick={() => { forget(id); useUI.setState((u) => ({ stack: u.stack.slice(0, -1) })); toast('Fatto, non lo conto più', '👍'); }}>L’ho già finito</button>
    </Sheet>
  );
}

/** Il dado delle ricette: gira qualche piatto e si ferma su uno */
export function Surprise() {
  const s = useStore.getState();
  const pool = useMemo(() => { const m = monthOf(today()), h = new Date().getHours(); return RECIPES.filter((r) => (h < 10 ? r.meals.includes('B') : r.meals.includes('P') || r.meals.includes('C')) && fits(r, s.profile, (id) => ingById(id, s)) && recipeSeason(r, m).sold); }, [s]);
  const any = () => pool[Math.floor(Math.random() * pool.length)];
  const [r, setR] = useState<Recipe | undefined>(any), [spin, setSpin] = useState(true), [round, setRound] = useState(0);
  useEffect(() => {
    if (!pool.length) return;
    let k = 0, h: ReturnType<typeof setTimeout>;
    const roll = () => { setR(any()); buzz(5); if (++k < 9) h = setTimeout(roll, 70 + k * k * 3); else { setSpin(false); buzz(25); burst(document.querySelector('.big-art')); } };
    setSpin(true); h = setTimeout(roll, 60);
    return () => clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, pool]);
  if (!r) return <Full title="Sorprendimi"><Empty mood="pensa" title="Non trovo piatti adatti" text="Prova ad allargare un po’ gusti e tempo nel profilo." /></Full>;
  const look = (id: string) => ingById(id, s), cost = portionCost(r.ings, priceCtx(s));
  return (
    <Full title="Sorprendimi" emoji="🎲" foot={<><button className="btn ghost sm" style={{ minHeight: 56 }} disabled={spin} onClick={() => setRound(round + 1)}><RotateCcw size={18} strokeWidth={3} /> Un’altra</button><button className="btn grow" style={{ width: 'auto' }} disabled={spin} onClick={() => swapView({ t: 'recipe', id: r.id })}>Mi piace!</button></>}>
      <div className="card col c" style={{ padding: 14, alignItems: 'center', gap: 14 }}>
        <Photo r={r} className="big-art" key={spin ? 'x' : r.id}><span style={{ display: 'none' }} /></Photo>
        <div style={{ filter: spin ? 'blur(2px)' : undefined, transition: 'filter .2s', minHeight: 116 }} className="col g8"><h1 style={{ fontSize: 25 }}>{r.name}</h1><span className="row g6 wrap" style={{ justifyContent: 'center' }}>{r.from && <Pill e={flag(r.from)} color="sabbia">{r.time} min</Pill>}<Pill e="🪙" color="lime">{eur(cost)}</Pill>{!spin && <RTags ids={cardTags(tagsOf(r, { look, cost, today: today() }), 3)} />}</span></div>
      </div>
      <div className="row" style={{ justifyContent: 'center' }}><Pot mood={spin ? 'cuoce' : 'festa'} size={92} /></div>
    </Full>
  );
}
