import { ArrowLeftRight, ChevronDown, Copy, Plus, RefreshCw, Share2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Share } from '@capacitor/share';
import { DEPTS, type Dept } from '../data/ingredients';
import { ingEmoji } from '../data/emoji';
import { short, today } from '../lib/dates';
import type { ShopItem } from '../lib/planner';
import { eur, STORES } from '../lib/prices';
import { refreshObserved } from '../lib/observed';
import { addManual, buy, dropManual, forget, ingById, toggleManual, unbuy, useStore, useWeek, weekView } from '../lib/store';
import { fmtPack, fmtQty } from '../ui/format';
import { Bar, Count, Empty, go, home, Icon, Pill, Ring, Tick, toast } from '../ui/kit';
import { Emo } from '../ui/emo';
import { burst, buzz } from '../ui/fx';
import { WeekNav } from './Week';

const SRC = { verificato: ['menta', '✓ verificato'], rilevato: ['cielo', '◉ rilevato'], stima: ['sabbia', 'stima'], mancante: ['corallo', 'prezzo?'] } as const;
export const SourceTag = ({ s }: { s: keyof typeof SRC }) => <span className={`tag t-${SRC[s][0]}`} style={{ fontSize: 10.5, padding: '1px 7px' }}>{SRC[s][1]}</span>;
const TONE: Record<Dept, string> = { V: 'prato', C: 'corallo', P: 'cielo', S: 'rosa', L: 'sole', F: 'miele', D: 'pesca', G: 'cielo', K: 'viola' };

export function Shop({ week }: { week: string }) {
  const s = useStore(), v = useWeek(week), [txt, setTxt] = useState(''), [busy, setBusy] = useState(false), [shut, setShut] = useState<string[]>([]);
  const st = STORES[s.profile.store], manual = s.manual[week] ?? [], t = today();
  const got = Object.entries(v.bought), total = v.sim.shop.length + got.length;
  const byDept = (Object.keys(DEPTS) as Dept[]).map((d) => ({ d, items: v.sim.shop.filter((x) => ingById(x.id, s)?.dept === d) })).filter((x) => x.items.length);
  const text = () => [`🛒 Spesa ${short(week)} (${st.name})`, ...byDept.map(({ d, items }) => `\n${DEPTS[d].name}\n${items.map((x) => { const i = ingById(x.id, s)!; return `☐ ${i.name}: ${fmtPack(i, x.packs, x.price.pack)}`; }).join('\n')}`), manual.length ? `\nAltro\n${manual.filter((m) => !m.done).map((m) => `☐ ${m.name}`).join('\n')}` : '', `\nTotale previsto: ${eur(v.sim.cost)}`].join('\n');
  const copy = async () => { try { await navigator.clipboard.writeText(text()); toast('Lista copiata', '📋'); } catch { toast('Non riesco a copiare la lista', '😕'); } };
  const share = async () => { try { await Share.share({ title: 'Lista della spesa', text: text() }); } catch { void copy(); } };
  const refresh = async () => { setBusy(true); try { const n = await refreshObserved(true); toast(`${n} prezzi reali aggiornati da Open Prices`, '🪙'); } catch { toast('Prezzi non aggiornati: controlla la connessione', '📡'); } setBusy(false); };
  const real = v.sim.shop.filter((x) => x.price.source === 'verificato' || x.price.source === 'rilevato').length;
  const missing = v.sim.shop.filter((x) => x.price.source === 'mancante').length;
  // ciò che è in casa da prima e che il piano usa: resta visibile, così se non c'è più si può rimettere in lista
  const home0 = v.sim.atHome.filter((h) => !v.bought[h.id] && ingById(h.id, s));
  // si guarda lo stato di adesso, non quello del disegno: spuntando in fretta l'ultimo prodotto può non essere l'ultimo toccato
  const party = (el: Element | null) => { const n = useStore.getState(); if (weekView(week, n).sim.shop.length || (n.manual[week] ?? []).some((m) => !m.done)) return; burst(el, undefined, 26); buzz([20, 60, 30]); toast('Spesa finita. Ottimo lavoro!', '🎉'); };
  const take = (x: ShopItem, el: Element) => { buy(week, x.id); buzz(12); party(el); };
  return (
    <div className="page">
      <WeekNav week={week} />
      {!total && !manual.length ? <Empty title="La lista è vuota" text="Appena pianifichi dei pasti, qui trovi tutto ciò che ti serve."><button className="btn" onClick={() => home('week')}>Vai alla settimana</button></Empty> : <>
        <div className="card dark col g10">
          <div className="row"><Ring pct={total ? (got.length / total) * 100 : 0} size={78} color="var(--lime)" track="rgba(255,255,255,.16)"><b style={{ fontSize: 17 }}>{got.length}/{total}</b></Ring>
            <span className="grow num"><b style={{ fontSize: 33, lineHeight: 1.05 }}><Count value={v.total} fmt={eur} /></b><br /><span className="sm" style={{ opacity: 0.82 }}>da {st.name}, budget {eur(s.profile.budget)}</span></span>
            <span className="col g8"><button className="icon-btn" style={{ background: 'rgba(255,255,255,.14)' }} aria-label="Condividi la lista" onClick={share}><Share2 size={18} /></button><button className="icon-btn" style={{ background: 'rgba(255,255,255,.14)' }} aria-label="Copia la lista" onClick={copy}><Copy size={18} /></button></span></div>
          <Bar pct={(v.total / s.profile.budget) * 100} over={v.total > s.profile.budget} />
        </div>
        {v.sim.shop.length > 0 && <div className="card sky col g10">
          <div className="row"><Emo e="🪙" size={38} /><span className="grow sm"><b>{real === v.sim.shop.length ? 'Tutti i prezzi sono reali' : `${real} ${real === 1 ? 'prezzo reale' : 'prezzi reali'} su ${v.sim.shop.length}`}</b><br /><span className="muted">{real === v.sim.shop.length ? 'Il totale è quello vero.' : `Gli altri sono stime.${missing ? ` ${missing} senza prezzo, fuori dal totale.` : ''}`}</span></span></div>
          <div className="row g8">{real < v.sim.shop.length && <button className="btn sm grow" onClick={() => go({ t: 'verify', week })}>Verifica i prezzi</button>}<button className="btn ghost sm" aria-label="Confronta supermercati" onClick={() => go({ t: 'compare', week })}><ArrowLeftRight size={18} strokeWidth={2.6} />{real === v.sim.shop.length && ' Confronta'}</button><button className="btn ghost sm" aria-label="Aggiorna i prezzi reali" disabled={busy} onClick={refresh}><RefreshCw size={18} strokeWidth={2.6} className={busy ? 'spin' : ''} /></button></div>
        </div>}
        {byDept.map(({ d, items }) => { const open = !shut.includes(d); return (
          <section key={d}><button className="row g10" style={{ width: '100%', marginBottom: 8, minHeight: 44 }} aria-expanded={open} onClick={() => setShut(open ? [...shut, d] : shut.filter((x) => x !== d))}><Icon e={DEPTS[d].emoji} size={27} tone={TONE[d]} /><h2 className="grow">{DEPTS[d].name}</h2><Pill color={TONE[d]}>{items.length}</Pill><ChevronDown size={20} color="var(--faint)" style={{ transition: 'transform .25s', transform: open ? 'none' : 'rotate(-90deg)' }} /></button>
            {open && <div className="card list" style={{ padding: '3px 14px' }}>{items.map((x) => <Row key={x.id} x={x} t={t} take={take} />)}</div>}</section>); })}
        <section><div className="row g10" style={{ marginBottom: 8 }}><Icon e="✍️" size={27} tone="viola" /><h2>Altro</h2></div><div className="card list" style={{ padding: '3px 14px' }}>
          {manual.map((m) => <div key={m.uid} className={`item ${m.done ? 'done' : ''}`}><button className="row grow" onClick={(e) => { buzz(); toggleManual(week, m.uid); if (!m.done) party(e.currentTarget); }} aria-pressed={m.done}><Tick on={m.done} /><span className="nm b">{m.name}</span></button><button className="icon-btn plain" aria-label={`Elimina ${m.name}`} onClick={() => dropManual(week, m.uid)}><Trash2 size={18} color="var(--faint)" /></button></div>)}
          <form className="item" onSubmit={(e) => { e.preventDefault(); if (txt.trim()) { addManual(week, txt.trim()); setTxt(''); } }}><input className="grow b" style={{ border: 0, background: 'none', outline: 'none', minHeight: 44, fontSize: 16 }} placeholder="Aggiungi qualcosa…" value={txt} onChange={(e) => setTxt(e.target.value)} aria-label="Nuovo prodotto" /><button className="icon-btn" style={{ background: 'var(--lime)' }} aria-label="Aggiungi"><Plus size={20} strokeWidth={3} /></button></form>
        </div></section>
        {home0.length > 0 && <section><div className="row g10" style={{ marginBottom: 8 }}><Icon e="♻️" size={27} tone="menta" /><h2>Già aperti, li riuso io</h2></div><div className="card mint col g8"><span className="sm">Non li ricomprare: finiscono nei piatti di questa settimana. Se qualcosa non c’è più, toccalo e torna in lista.</span><div className="row g6 wrap">{home0.map((h) => { const i = ingById(h.id, s)!; return <button key={h.id} className="chip" aria-label={`Non ho più ${i.name}`} onClick={() => { forget(h.id); buzz(); toast(`${i.name} torna in lista se serve`, '🛒'); }}><Emo e={ingEmoji(i)} size={20} />{i.name} <span className="muted">{fmtQty(i, h.qty)}{h.frozen && ', dal freezer'}</span> ✕</button>; })}</div></div></section>}
        {got.length > 0 && <section><div className="row g10" style={{ marginBottom: 8 }}><Icon e="🛒" size={27} tone="lime" /><h2 className="grow">Nel carrello</h2><Pill color="lime">{got.length}</Pill></div><div className="card list" style={{ padding: '3px 14px' }}>{got.map(([id, b]) => { const i = ingById(id, s); return i && <button key={id} className="item done" onClick={() => { buzz(); unbuy(week, id); }} aria-pressed><Tick on /><Emo e={ingEmoji(i)} size={28} /><span className="grow"><span className="nm b">{i.name}</span> <span className="muted sm">{fmtPack(i, b.packs, b.pack)}</span></span><span className="num sm b">{eur(b.total)}</span></button>; })}</div></section>}
        {v.sim.staples.length > 0 && <div className="card flat row" style={{ alignItems: 'flex-start' }}><Emo e="🧂" size={36} /><div className="grow col g4"><h3>Probabilmente li hai già</h3><p className="muted sm">{v.sim.staples.map((id) => ingById(id, s)?.name).join(', ')}. Non sono nel totale: se manca qualcosa aggiungilo in “Altro”.</p></div></div>}
      </>}
    </div>
  );
}

function Row({ x, t, take }: { x: ShopItem; t: string; take: (x: ShopItem, el: Element) => void }) {
  const s = useStore(), i = ingById(x.id, s)!, [going, setGoing] = useState(false);
  const pick = (el: Element) => { if (going) return; setGoing(true); buzz(12); setTimeout(() => take(x, el), 330); };
  return (
    <div className={`item ${going ? 'struck' : ''}`}>
      <button className="row grow" style={{ minHeight: 52 }} onClick={(e) => pick(e.currentTarget.firstElementChild!)} aria-label={`Segna ${i.name} come preso`}>
        <Tick on={going} /><Emo e={ingEmoji(i)} size={34} />
        <span className="grow"><b className="nm">{i.name}</b> <span className="muted sm b">{fmtPack(i, x.packs, x.price.pack)}</span><br />
          <span className="faint xs">te ne servono {fmtQty(i, x.need)}{x.have > 1 ? `, ${fmtQty(i, x.have)} li hai` : ''}</span>
          {(x.freeze || (x.buyFrom && x.buyFrom > t)) && <span className="row g4 wrap" style={{ marginTop: 3 }}>{x.freeze && <Pill e="🧊" color="cielo">congela le porzioni</Pill>}{x.buyFrom && x.buyFrom > t && <Pill e="📅" color="sole">meglio dal {short(x.buyFrom)}</Pill>}</span>}
        </span>
      </button>
      <button className="num" style={{ textAlign: 'right', minHeight: 50 }} onClick={() => go({ t: 'price', id: x.id })} aria-label={`Prezzo di ${i.name}`}><b>{x.price.source === 'mancante' ? '—' : eur(x.total)}</b><br /><SourceTag s={x.price.source} /></button>
    </div>
  );
}
