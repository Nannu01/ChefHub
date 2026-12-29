import { ArrowLeftRight, Copy, Plus, RefreshCw, Share2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Share } from '@capacitor/share';
import { DEPTS, type Dept } from '../data/ingredients';
import { diffDays, short, today } from '../lib/dates';
import { lotExpiry, type ShopItem } from '../lib/planner';
import { eur, STORES } from '../lib/prices';
import { refreshObserved } from '../lib/observed';
import { addManual, buy, dropManual, ingById, toggleManual, unbuy, useStore, useWeek } from '../lib/store';
import { fmtPack, fmtQty, relDay } from '../ui/format';
import { Bar, Empty, go, home, Seg, StoreLogo, Tick, toast } from '../ui/kit';
import { WeekNav } from './Week';

const SRC = { verificato: ['', 'verificato'], rilevato: ['', 'rilevato'], stima: ['sand', 'stima'], mancante: ['peach', 'prezzo?'] } as const;
export const SourceTag = ({ s }: { s: keyof typeof SRC }) => <span className={`tag ${SRC[s][0]}`} style={{ fontSize: 10.5, padding: '1px 7px' }}>{s === 'verificato' ? '✓ ' : s === 'rilevato' ? '◉ ' : ''}{SRC[s][1]}</span>;

export function Shop({ week }: { week: string }) {
  const [tab, setTab] = useState<'lista' | 'dispensa'>('lista');
  return <div className="page"><Seg value={tab} set={setTab} opts={[['lista', 'Lista della spesa'], ['dispensa', 'Dispensa e frigo']]} />{tab === 'lista' ? <List week={week} /> : <Pantry />}</div>;
}

function List({ week }: { week: string }) {
  const s = useStore(), v = useWeek(week), [txt, setTxt] = useState(''), [busy, setBusy] = useState(false);
  const st = STORES[s.profile.store], manual = s.manual[week] ?? [], t = today();
  const got = Object.entries(v.bought), total = v.sim.shop.length + got.length;
  const byDept = (Object.keys(DEPTS) as Dept[]).map((d) => ({ d, items: v.sim.shop.filter((x) => ingById(x.id, s)?.dept === d) })).filter((x) => x.items.length);
  const text = () => [`🛒 Spesa ${short(week)} (${st.name})`, ...byDept.map(({ d, items }) => `\n${DEPTS[d].name}\n${items.map((x) => { const i = ingById(x.id, s)!; return `☐ ${i.name}: ${fmtPack(i, x.packs, x.price.pack)}`; }).join('\n')}`), manual.length ? `\nAltro\n${manual.filter((m) => !m.done).map((m) => `☐ ${m.name}`).join('\n')}` : '', `\nTotale previsto: ${eur(v.sim.cost)}`].join('\n');
  const share = async () => { try { await Share.share({ title: 'Lista della spesa', text: text() }); } catch { copy(); } };
  const copy = async () => { try { await navigator.clipboard.writeText(text()); toast('Lista copiata'); } catch { toast('Non riesco a copiare la lista'); } };
  const refresh = async () => { setBusy(true); try { const n = await refreshObserved(true); toast(`${n} prezzi reali aggiornati da Open Prices`); } catch { toast('Prezzi non aggiornati: controlla la connessione'); } setBusy(false); };
  const real = v.sim.shop.filter((x) => x.price.source === 'verificato' || x.price.source === 'rilevato').length;
  const missing = v.sim.shop.filter((x) => x.price.source === 'mancante').length;
  return (<>
    <WeekNav week={week} />
    {!total && !manual.length ? <Empty emoji="🧾" title="La lista è vuota" text="Appena pianifichi dei pasti, qui trovi tutto ciò che ti serve."><button className="btn" onClick={() => home('week')}>Vai alla settimana</button></Empty> : <>
      <div className="card dark col g8">
        <div className="row"><StoreLogo id={st.id} /><span className="grow num"><b style={{ fontSize: 28, lineHeight: 1.1 }}>{eur(v.total)}</b><br /><span className="sm" style={{ opacity: 0.8 }}>budget {eur(s.profile.budget)} · {got.length} di {total} presi</span></span><button className="icon-btn" style={{ background: 'rgba(255,255,255,.14)' }} aria-label="Condividi la lista" onClick={share}><Share2 size={18} /></button><button className="icon-btn" style={{ background: 'rgba(255,255,255,.14)' }} aria-label="Copia la lista" onClick={copy}><Copy size={18} /></button></div>
        <Bar pct={(v.total / s.profile.budget) * 100} over={v.total > s.profile.budget} />
        <span className="xs" style={{ opacity: 0.8 }}>{real} {real === 1 ? 'prezzo reale' : 'prezzi reali'} su {v.sim.shop.length}, gli altri sono stime. Tocca un prezzo per verificarlo.{missing ? ` ${missing} senza prezzo, esclusi dal totale.` : ''}</span>
      </div>
      <div className="row g8"><button className="btn ghost sm grow" onClick={() => go({ t: 'compare', week })}><ArrowLeftRight size={16} /> Confronta</button><button className="btn ghost sm grow" disabled={busy} onClick={refresh}><RefreshCw size={16} className={busy ? 'spin' : ''} /> Aggiorna prezzi</button></div>
      {byDept.map(({ d, items }) => <section key={d}><h2 style={{ marginBottom: 6 }}>{DEPTS[d].emoji} {DEPTS[d].name}</h2><div className="card list" style={{ padding: '2px 14px' }}>{items.map((x) => <Row key={x.id} x={x} week={week} t={t} />)}</div></section>)}
      <section><h2 style={{ marginBottom: 6 }}>✍️ Altro</h2><div className="card list" style={{ padding: '2px 14px' }}>
        {manual.map((m) => <div key={m.uid} className={`item ${m.done ? 'done' : ''}`}><button className="row grow" onClick={() => toggleManual(week, m.uid)} aria-pressed={m.done}><Tick on={m.done} /><span className="nm b">{m.name}</span></button><button className="icon-btn plain" aria-label={`Elimina ${m.name}`} onClick={() => dropManual(week, m.uid)}><Trash2 size={17} color="var(--faint)" /></button></div>)}
        <form className="item" onSubmit={(e) => { e.preventDefault(); if (txt.trim()) { addManual(week, txt.trim()); setTxt(''); } }}><input className="grow" style={{ border: 0, background: 'none', outline: 'none', minHeight: 44, fontSize: 16 }} placeholder="Aggiungi qualcosa…" value={txt} onChange={(e) => setTxt(e.target.value)} aria-label="Nuovo prodotto" /><button className="icon-btn" aria-label="Aggiungi"><Plus size={19} /></button></form>
      </div></section>
      {got.length > 0 && <section><h2 style={{ marginBottom: 6 }}>🛒 Nel carrello</h2><div className="card list" style={{ padding: '2px 14px' }}>{got.map(([id, b]) => { const i = ingById(id, s); return i && <button key={id} className="item done" onClick={() => unbuy(week, id)} aria-pressed><Tick on /><span className="grow nm">{i.name} <span className="muted sm">{fmtPack(i, b.packs, b.pack)}</span></span><span className="num sm">{eur(b.total)}</span></button>; })}</div></section>}
      {v.sim.staples.length > 0 && <div className="card flat col g6"><h3>🧂 Probabilmente li hai già</h3><p className="muted sm">{v.sim.staples.map((id) => ingById(id, s)?.name).join(', ')}. Non sono nel totale: se manca qualcosa aggiungilo in “Altro”.</p></div>}
    </>}
  </>);
}

function Row({ x, week, t }: { x: ShopItem; week: string; t: string }) {
  const s = useStore(), i = ingById(x.id, s)!;
  return (
    <div className="item">
      <button className="row grow" style={{ minHeight: 48 }} onClick={() => { buy(week, x.id); toast(`${i.name} in dispensa`); }} aria-label={`Segna ${i.name} come preso`}>
        <Tick on={false} />
        <span className="grow"><b>{i.name}</b> <span className="muted sm">{fmtPack(i, x.packs, x.price.pack)}</span><br />
          <span className="faint xs">te ne servono {fmtQty(i, x.need)}{x.have > 1 ? `, ${fmtQty(i, x.have)} li hai` : ''}</span>
          {x.freeze && <span className="tag sand" style={{ marginLeft: 6 }}>🧊 congela le porzioni</span>}
          {x.buyFrom && x.buyFrom > t && <span className="tag honey" style={{ marginLeft: 6 }}>meglio dal {short(x.buyFrom)}</span>}
        </span>
      </button>
      <button className="num" style={{ textAlign: 'right', minHeight: 48 }} onClick={() => go({ t: 'price', id: x.id })} aria-label={`Prezzo di ${i.name}`}><b>{x.price.source === 'mancante' ? '—' : eur(x.total)}</b><br /><SourceTag s={x.price.source} /></button>
    </div>
  );
}

function Pantry() {
  const s = useStore(), t = today();
  const lots = s.pantry.filter((l) => l.qty > 0).map((l) => ({ l, i: ingById(l.id, s)! })).filter((x) => x.i).map((x) => ({ ...x, d: diffDays(t, lotExpiry(x.i, x.l)) })).sort((a, b) => a.d - b.d);
  const open = lots.filter((x) => x.l.opened), rest = lots.filter((x) => !x.l.opened);
  const Block = ({ title, xs }: { title: string; xs: typeof lots }) => xs.length ? <section><h2 style={{ marginBottom: 6 }}>{title}</h2><div className="card list" style={{ padding: '2px 14px' }}>{xs.map(({ l, i, d }) => <button key={l.uid} className="item" onClick={() => go({ t: 'lot', uid: l.uid })}><span style={{ fontSize: 22 }}>{DEPTS[i.dept].emoji}</span><span className="grow"><b>{i.name}</b><br /><span className="muted xs">{l.opened ? `aperto il ${short(l.opened)}` : `comprato il ${short(l.bought)}`}</span></span><span style={{ textAlign: 'right' }}><b className="num sm">{fmtQty(i, l.qty)}</b><br /><span className={`xs ${d < 0 ? 'red b' : d <= 2 ? 'b' : 'faint'}`} style={d >= 0 && d <= 2 ? { color: '#8A5B00' } : undefined}>{d > 30 ? 'si conserva' : relDay(d)}</span></span></button>)}</div></section> : null;
  return (<>
    <div><h1>Cosa hai in casa</h1><p className="muted">Quello che è già aperto finisce per primo nei tuoi menù.</p></div>
    <div className="row g8"><button className="btn sm grow" onClick={() => go({ t: 'lot' })}><Plus size={17} /> Aggiungi</button><button className="btn ghost sm grow" onClick={() => go({ t: 'fridge' })}>📸 Fotografa</button></div>
    {!lots.length && <Empty emoji="🧺" title="La dispensa è vuota" text="Si riempie da sola quando spunti la spesa. Puoi anche aggiungere a mano quello che hai già." />}
    <Block title="♻️ Già aperti" xs={open} /><Block title="Ancora chiusi" xs={rest} />
  </>);
}
