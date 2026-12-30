import { ArrowDownUp, Plus, Search, X } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { CUISINES, MEALS, nutrition, recipeTags, type Cuisine, type MealType } from '../data/recipes';
import { COUNTRY, flag } from '../data/emoji';
import { monthOf, recipeSeason } from '../data/season';
import { TAGS, tagsOf, type TagId } from '../data/tags';
import { fits } from '../lib/planner';
import { today } from '../lib/dates';
import { norm } from '../lib/parse';
import { portionCost } from '../lib/prices';
import { allRecipes, ingById, priceCtx, useStore, type State } from '../lib/store';
import { Empty, go, hasPhoto, Pill } from '../ui/kit';
import { Emo } from '../ui/emo';
import { buzz } from '../ui/fx';
import { daily, RecipeCard } from './Home';

type Special = 'fav' | 'mie' | 'senzacarne';
type F = `t:${TagId}` | `m:${MealType}` | `c:${Cuisine}` | `p:${string}` | `s:${Special}`;
const SORT = { consigliate: 'Consigliate', tempo: 'Più veloci', costo: 'Più economiche', prot: 'Più proteiche', kcal: 'Più leggere', az: 'Dalla A alla Z' } as const;
type Sort = keyof typeof SORT;
const QUICK: TagId[] = ['stagione', 'veloce', 'economico', 'proteico', 'leggero', 'classico', 'creativo', 'comfort', 'bambini', 'vegano', 'senza-glutine', 'senza-lattosio', 'piccante', 'anticipo'];
const PAGE = 24;
/** Filtri dell'ultima visita: tornando dal dettaglio si ritrova tutto com'era */
const memory: { q: string; on: F[]; sort: Sort; n: number; y: number } = { q: '', on: [], sort: 'consigliate', n: PAGE, y: 0 };

const build = (s: State) => {
  const look = (id: string) => ingById(id, s), ctx = priceCtx(s), t = today(), m = monthOf(t);
  return allRecipes(s).map((r) => {
    const c = portionCost(r.ings, ctx), n = nutrition(r, look), se = recipeSeason(r, m), v = s.profile.cuisines[r.cuisine];
    const rank = (r.user ? -3 : 0) + daily(r.id) * 1.4 - (hasPhoto(r) ? 0.45 : 0) - Math.min(2, se.best) * 0.12 + se.out * 0.25 + (se.sold ? 0 : 0.8) + (v === false ? 0.5 : v ? -0.25 : 0);
    return { r, n, c, rank, ok: r.user || fits(r, s.profile, look, { time: false }), tags: new Set(tagsOf(r, { look, cost: c, today: t })), meat: ['carne', 'pesce', 'crostacei'].some((x) => recipeTags(r, look).has(x)), txt: norm([r.name, CUISINES[r.cuisine].name, r.from ? COUNTRY[r.from] : '', ...r.ings.map((x) => look(x.id)?.name)].join(' ')) };
  });
};

export function Recipes({ onPick, meal }: { onPick?: (id: string) => void; meal?: MealType }) {
  const s = useStore();
  const [q, setQ] = useState(meal ? '' : memory.q), [on, setOn] = useState<F[]>(meal ? [`m:${meal}`] : memory.on), [sort, setSort] = useState<Sort>(meal ? 'consigliate' : memory.sort), [all, setAll] = useState(false), [n, setN] = useState(meal ? PAGE : memory.n);
  const dq = useDeferredValue(q);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rows = useMemo(() => build(s), [s.userRecipes, s.customIngs, s.profile, s.userPrices, s.observed]);
  const list = useMemo(() => {
    const words = norm(dq).split(' ').filter(Boolean), ex = on.includes('s:mie') || on.includes('s:fav');
    const by = (p: string) => on.filter((f) => f.startsWith(p)).map((f) => f.slice(2));
    const ts = by('t:') as TagId[], ms = by('m:') as MealType[], cs = by('c:') as Cuisine[], ps = by('p:');
    const out = rows.filter((x) => (all || ex || x.ok) && words.every((w) => x.txt.includes(w)) && ts.every((t) => x.tags.has(t)) && (!ms.length || ms.some((m) => x.r.meals.includes(m))) && (!cs.length || cs.includes(x.r.cuisine)) && (!ps.length || ps.includes(x.r.from ?? ''))
      && (!on.includes('s:mie') || x.r.user) && (!on.includes('s:fav') || s.favorites.includes(x.r.id)) && (!on.includes('s:senzacarne') || !x.meat));
    // cercando una parola, prima chi ce l'ha nel nome
    const inName = (x: (typeof rows)[number]) => (words.length && words.every((w) => norm(x.r.name).includes(w)) ? 0 : 1);
    const key: Record<Sort, (x: (typeof rows)[number]) => number> = { consigliate: (x) => x.rank, tempo: (x) => x.r.time, costo: (x) => x.c || 99, prot: (x) => -x.n.prot, kcal: (x) => x.n.kcal, az: () => 0 };
    return out.sort((a, b) => inName(a) - inName(b) || key[sort](a) - key[sort](b) || a.r.name.localeCompare(b.r.name, 'it'));
  }, [rows, dq, on, sort, all, s.favorites]);
  const hidden = rows.length - rows.filter((x) => x.ok).length;
  const flip = (f: F) => { buzz(); setN(PAGE); setOn((o) => (o.includes(f) ? o.filter((x) => x !== f) : [...o.filter((x) => x.slice(0, 2) !== f.slice(0, 2) || f[0] === 't' || f[0] === 's'), f])); };
  const countries = useMemo(() => { const c = new Map<string, number>(); for (const { r } of rows) if (r.from) c.set(r.from, (c.get(r.from) ?? 0) + 1); return [...c].sort((a, b) => b[1] - a[1]).map((x) => x[0]); }, [rows]);

  const end = useRef<HTMLDivElement>(null), page = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = end.current; if (!el) return; const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) setN((x) => x + PAGE); }, { rootMargin: '600px' }); o.observe(el); return () => o.disconnect(); }, [list.length, n]);
  useEffect(() => { if (!meal) Object.assign(memory, { q, on, sort, n }); }, [q, on, sort, n, meal]);
  useEffect(() => { const el = page.current; if (!el) return; el.scrollTop = memory.y; const f = () => { memory.y = el.scrollTop; }; el.addEventListener('scroll', f, { passive: true }); return () => el.removeEventListener('scroll', f); }, []);

  const body = <>
    <div className={onPick ? 'col g10' : 'fab-top'}>
      <div style={{ position: 'relative' }}><Search size={20} strokeWidth={2.8} style={{ position: 'absolute', left: 18, top: 17, color: 'var(--green)' }} /><input className="input" style={{ paddingLeft: 48, paddingRight: 48, borderRadius: 99 }} placeholder="Un piatto, un ingrediente, un paese…" aria-label="Cerca" value={q} onChange={(e) => { setQ(e.target.value); setN(PAGE); }} />{q && <button className="icon-btn plain" style={{ position: 'absolute', right: 4, top: 4 }} aria-label="Cancella la ricerca" onClick={() => setQ('')}><X size={18} strokeWidth={3} /></button>}</div>
      <div className="chips">
        {!meal && (['B', 'P', 'C'] as MealType[]).map((m) => <button key={m} className={`chip t-${{ B: 'sole', P: 'prato', C: 'viola' }[m]} ${on.includes(`m:${m}`) ? 'on' : ''}`} aria-pressed={on.includes(`m:${m}`)} onClick={() => flip(`m:${m}`)}><Emo e={MEALS[m].emoji} size={20} />{MEALS[m].name}</button>)}
        <button className={`chip t-rosa ${on.includes('s:fav') ? 'on' : ''}`} aria-pressed={on.includes('s:fav')} onClick={() => flip('s:fav')}><Emo e="❤️" size={18} />Preferite</button>
        <button className={`chip t-miele ${on.includes('s:mie') ? 'on' : ''}`} aria-pressed={on.includes('s:mie')} onClick={() => flip('s:mie')}><Emo e="👩‍🍳" size={20} />Le mie</button>
        {QUICK.map((t) => <button key={t} className={`chip t-${TAGS[t].color} ${on.includes(`t:${t}`) ? 'on' : ''}`} aria-pressed={on.includes(`t:${t}`)} onClick={() => flip(`t:${t}`)}><Emo e={TAGS[t].emoji} size={19} />{TAGS[t].name}</button>)}
        <button className={`chip t-menta ${on.includes('s:senzacarne') ? 'on' : ''}`} aria-pressed={on.includes('s:senzacarne')} onClick={() => flip('s:senzacarne')}><Emo e="🥕" size={19} />Senza carne e pesce</button>
      </div>
    </div>
    {!q && <div className="col g8"><h2 className="row g8"><Emo e="🌍" size={26} />Giro del mondo</h2><div className="hbar" style={{ gap: 6 }}>{countries.map((c) => <button key={c} className={`flagb ${on.includes(`p:${c}`) ? 'on' : ''}`} aria-pressed={on.includes(`p:${c}`)} onClick={() => flip(`p:${c}`)}><span><Emo e={flag(c)} size={34} /></span>{COUNTRY[c]}</button>)}</div></div>}
    <div className="row between" style={{ marginBottom: -8 }}><span className="b"><span className="pop" key={list.length} style={{ display: 'inline-block' }}>{list.length.toLocaleString('it-IT')}</span> {list.length === 1 ? 'ricetta' : 'ricette'}{on.length > 0 && <button className="link sm" style={{ minHeight: 36, marginLeft: 10 }} onClick={() => { setOn(meal ? [`m:${meal}`] : []); setN(PAGE); }}>Togli i filtri</button>}</span>
      <label className="row g4 sm b" style={{ color: 'var(--green)' }}><ArrowDownUp size={16} strokeWidth={2.8} /><select aria-label="Ordina" value={sort} onChange={(e) => { setSort(e.target.value as Sort); setN(PAGE); }} style={{ border: 0, background: 'none', fontWeight: 800, minHeight: 40, outline: 'none', textAlign: 'right', fieldSizing: 'content' } as React.CSSProperties}>{(Object.keys(SORT) as Sort[]).map((k) => <option key={k} value={k}>{SORT[k]}</option>)}</select></label></div>
    {list.length ? <><div className="grid2">{list.slice(0, n).map(({ r, n: nu, c }) => <RecipeCard key={r.id} r={r} cost={c} kcal={nu.partial ? undefined : nu.kcal} fav={s.favorites.includes(r.id)} onClick={() => (onPick ? onPick(r.id) : go({ t: 'recipe', id: r.id }))} />)}</div>{n < list.length && <div ref={end} style={{ height: 30 }} />}</>
      : on.includes('s:mie') ? <Empty title="Non hai ancora ricette tue" text="Importa da un sito, da Instagram, da TikTok o scrivila a mano."><button className="btn" onClick={() => go({ t: 'create' })}>Aggiungi una ricetta</button></Empty>
        : on.includes('s:fav') ? <Empty title="Nessun preferito, per ora" text="Tocca il cuore su una ricetta per ritrovarla qui." />
          : <Empty mood="pensa" title="Qui non trovo niente" text="Prova con un’altra parola o togli qualche filtro." />}
    {hidden > 0 && <button className="link" style={{ justifyContent: 'center' }} onClick={() => setAll(!all)}>{all ? 'Nascondi quelle non adatte a me' : `Mostra anche le ${hidden} escluse da dieta, allergie e gusti`}</button>}
  </>;
  if (onPick) return body;
  return <div className="page" ref={page}><div className="row between"><div><h1>Ricettario</h1><span className="row g6" style={{ marginTop: 4 }}><Pill e="📖" color="lime">{rows.length.toLocaleString('it-IT')} ricette</Pill><Pill e="🌍" color="cielo">{countries.length} paesi</Pill></span></div><button className="icon-btn" style={{ background: 'var(--lime)' }} aria-label="Aggiungi ricetta" onClick={() => go({ t: 'create' })}><Plus size={23} strokeWidth={3} /></button></div>{body}</div>;
}
