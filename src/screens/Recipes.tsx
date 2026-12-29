import { Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CUISINES, MEALS, nutrition, recipeTags, type Cuisine, type MealType } from '../data/recipes';
import { fits } from '../lib/planner';
import { norm } from '../lib/parse';
import { eur, portionCost } from '../lib/prices';
import { allRecipes, ingById, priceCtx, useStore } from '../lib/store';
import { Empty, go, Photo } from '../ui/kit';

type F = 'tutte' | 'mie' | 'fav' | 'veloci' | 'eco' | 'prot' | 'veg' | `m:${MealType}` | `c:${Cuisine}`;
export function Recipes({ onPick, meal }: { onPick?: (id: string) => void; meal?: MealType }) {
  const s = useStore(), [q, setQ] = useState(''), [f, setF] = useState<F>(meal ? `m:${meal}` : 'tutte'), [all, setAll] = useState(false);
  const rows = useMemo(() => {
    const look = (id: string) => ingById(id, s), ctx = priceCtx(s);
    return allRecipes(s).map((r) => ({ r, n: nutrition(r, look), c: portionCost(r.ings, ctx), ok: r.user || fits(r, s.profile, look, { time: false }), t: recipeTags(r, look), txt: norm(r.name + ' ' + r.ings.map((x) => look(x.id)?.name).join(' ')) }));
  }, [s]);
  const list = rows.filter(({ r, n, c, ok, t, txt }) => (all || ok || f === 'mie' || f === 'fav') && norm(q).split(' ').every((w) => txt.includes(w)) && (
    f === 'tutte' || (f === 'mie' && r.user) || (f === 'fav' && s.favorites.includes(r.id)) || (f === 'veloci' && r.time <= 20) || (f === 'eco' && c > 0 && c <= 1.6) || (f === 'prot' && n.prot >= 30) || (f === 'veg' && !['carne', 'pesce', 'crostacei'].some((x) => t.has(x))) || (f.startsWith('m:') && r.meals.includes(f.slice(2) as MealType)) || (f.startsWith('c:') && r.cuisine === f.slice(2))));
  const hidden = rows.filter((x) => !x.ok).length;
  const fs: [F, string][] = [['tutte', 'Tutte'], ['fav', '♥ Preferite'], ['mie', 'Le mie'], ['veloci', '⏱️ Veloci'], ['eco', '💸 Economiche'], ['prot', '💪 Proteiche'], ['veg', '🥕 Vegetariane'], ...(['B', 'P', 'C'] as MealType[]).map((m) => [`m:${m}`, `${MEALS[m].emoji} ${MEALS[m].name}`] as [F, string]), ...(Object.keys(CUISINES) as Cuisine[]).map((c) => [`c:${c}`, `${CUISINES[c].emoji} ${CUISINES[c].name}`] as [F, string])];
  const body = <>
    <div style={{ position: 'relative' }}><Search size={18} style={{ position: 'absolute', left: 15, top: 16, color: 'var(--faint)' }} /><input className="input" style={{ paddingLeft: 42 }} placeholder="Cerca un piatto o un ingrediente" aria-label="Cerca" value={q} onChange={(e) => setQ(e.target.value)} /></div>
    <div className="chips">{fs.map(([k, n]) => <button key={k} className={`chip ${f === k ? 'on' : ''}`} aria-pressed={f === k} onClick={() => setF(k)}>{n}</button>)}</div>
    {list.length ? <div className="grid2">{list.map(({ r, n, c }) => <button key={r.id} className="rcard" onClick={() => (onPick ? onPick(r.id) : go({ t: 'recipe', id: r.id }))}><Photo r={r}>{s.favorites.includes(r.id) && <span className="tag peach" style={{ position: 'absolute', top: 8, right: 8 }}>♥</span>}</Photo><span className="bd"><h3>{r.name}</h3><span className="muted xs num" style={{ marginTop: 'auto' }}>{r.time} min{n.partial ? '' : ` · ${Math.round(n.kcal)} kcal`}</span><b className="green num sm">{c ? `${eur(c)} a porzione` : 'prezzo da completare'}</b></span></button>)}</div>
      : <Empty emoji={f === 'mie' ? '👩‍🍳' : '🔍'} title={f === 'mie' ? 'Non hai ancora ricette tue' : f === 'fav' ? 'Nessun preferito, per ora' : 'Qui non c’è niente che corrisponda'} text={f === 'mie' ? 'Importa da un sito, da Instagram, da TikTok o scrivila a mano.' : f === 'fav' ? 'Tocca il cuore su una ricetta per ritrovarla qui.' : 'Prova con un’altra parola o un altro filtro.'}>{f === 'mie' && <button className="btn" onClick={() => go({ t: 'create' })}>Aggiungi una ricetta</button>}</Empty>}
    {hidden > 0 && <button className="link" style={{ justifyContent: 'center' }} onClick={() => setAll(!all)}>{all ? 'Nascondi quelle non adatte a me' : `Mostra anche le ${hidden} escluse da dieta, allergie e gusti`}</button>}
  </>;
  return onPick ? body : <div className="page"><div className="row between"><h1>Ricette</h1><button className="icon-btn" style={{ background: 'var(--lime)' }} aria-label="Aggiungi ricetta" onClick={() => go({ t: 'create' })}><Plus size={21} /></button></div>{body}</div>;
}
