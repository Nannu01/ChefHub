import { ExternalLink } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ingEmoji } from '../data/emoji';
import type { Ingredient } from '../data/ingredients';
import { short } from '../lib/dates';
import { isNative, Native } from '../lib/native';
import { eur, priceOf, STORE_LIST, STORES } from '../lib/prices';
import { clearUserPrice, compareStores, ingById, priceCtx, saveUserPrice, setProfile, useStore, weekView } from '../lib/store';
import { fmtQty } from '../ui/format';
import { back, Bar, Empty, Full, Pill, Sheet, StoreLogo, toast } from '../ui/kit';
import { Emo } from '../ui/emo';
import { burst, buzz } from '../ui/fx';
import { SourceTag } from './Shop';

const num = (s: string) => parseFloat(s.replace(',', '.'));
const unit = (i: Ingredient) => (i.unit === 'pz' ? 'pezzi' : i.unit);
const size = (i: Ingredient, n: number) => fmtQty({ ...i, dept: 'D' }, n) + (i.unit === 'pz' ? ' pezzi' : '');

/** Cerca sul sito della catena e porta qui il prezzo; oppure lo si scrive a mano */
function PriceForm({ i, onSave, label = 'Salva prezzo verificato' }: { i: Ingredient; onSave: () => void; label?: string }) {
  const s = useStore(), st = STORES[s.profile.store], now = priceOf(i, priceCtx(s));
  const [p, setP] = useState(now.source === 'verificato' ? String(now.price).replace('.', ',') : ''), [k, setK] = useState(String(now.pack));
  const ok = num(p) > 0 && num(p) < 500 && num(k) > 0, per = ok && i.unit !== 'pz' ? (num(p) / num(k)) * 1000 : 0, was = i.price ? (i.price / i.pack) * 1000 : 0;
  // un errore di battitura si vede subito dal prezzo al chilo
  const odd = per > 0 && was > 0 && (per > was * 3 || per < was / 3);
  const open = async () => {
    const url = st.search(i.name);
    if (!isNative) return void window.open(url, '_blank', 'noopener');
    try { const r = await Native.pickPrice({ url, title: `${i.name} da ${st.name}` }); if (r.price) { setP(r.price.toFixed(2).replace('.', ',')); buzz(20); toast('Prezzo preso! Controlla il formato e salva', '🎯'); } } catch { toast('Non riesco ad aprire il sito', '📡'); }
  };
  return (<>
    <button className="btn lime" onClick={open}><ExternalLink size={19} strokeWidth={2.6} /> Cerca su {st.name}</button>
    <p className="muted sm" style={{ marginTop: -6 }}>{isNative ? 'Si apre il sito: se serve accedi o scegli il negozio, poi tocca il prezzo giusto per portarlo qui.' : 'Leggi il prezzo sul sito e scrivilo qui sotto.'}</p>
    <div className="grid2"><label className="f">Prezzo (€)<input className="input num" inputMode="decimal" placeholder="1,29" value={p} onChange={(e) => setP(e.target.value)} /></label><label className="f">Confezione ({unit(i)})<input className="input num" inputMode="decimal" value={k} onChange={(e) => setK(e.target.value)} /></label></div>
    {per > 0 && <span className={`sm b ${odd ? 'red' : 'muted'}`}>{eur(per)} al {i.unit === 'g' ? 'chilo' : 'litro'}{odd ? ': mi sembra strano, controlla prezzo e formato.' : ''}</span>}
    <button className="btn" disabled={!ok} onClick={(e) => { saveUserPrice(st.id, i.id, Math.round(num(p) * 100) / 100, num(k)); burst(e.currentTarget, ['🪙', '✨'], 8); buzz(15); onSave(); }}>{label}</button>
  </>);
}

export function Price({ id }: { id: string }) {
  const s = useStore(), i = ingById(id, s), st = STORES[s.profile.store];
  if (!i) return null;
  const now = priceOf(i, priceCtx(s)), obs = (s.observed[id] ?? []).slice(0, 4);
  return (
    <Sheet title={i.name} emoji={ingEmoji(i)}>
      <div className="row"><StoreLogo id={st.id} size={48} /><span className="grow"><b className="num" style={{ fontSize: 25 }}>{now.source === 'mancante' ? 'Senza prezzo' : eur(now.price)}</b> <span className="muted sm">per {size(i, now.pack)}</span><br /><SourceTag s={now.source} /> <span className="faint xs">{now.date ? `${short(now.date)}${now.note ? `, ${now.note}` : ''}` : now.source === 'stima' ? 'media di mercato corretta per questa catena' : ''}</span></span></div>
      <PriceForm i={i} onSave={() => { back(); toast('Prezzo verificato salvato', '🪙'); }} />
      {now.source === 'verificato' && <button className="link" style={{ justifyContent: 'center' }} onClick={() => { clearUserPrice(st.id, id); back(); }}>Torna alla stima</button>}
      {obs.length > 0 && <div className="card flat col g6"><h3>Visti di recente nei negozi</h3>{obs.map((o, x) => <span key={x} className="row between sm"><span className="trunc grow">{o.place} <span className="faint">{short(o.date)}</span></span><b className="num">{eur(o.unit * i.pack)}</b></span>)}<span className="faint xs">Dati aperti di Open Prices, riportati al formato {size(i, i.pack)}.</span></div>}
    </Sheet>
  );
}

/** Verifica guidata: parte dai prodotti stimati che pesano di più sul totale */
export function Verify({ week }: { week: string }) {
  const s = useStore(), st = STORES[s.profile.store];
  const [queue] = useState(() => weekView(week, useStore.getState()).sim.shop.filter((x) => x.price.source === 'stima' || x.price.source === 'mancante').sort((a, b) => b.total - a.total || Number(b.price.source === 'mancante') - Number(a.price.source === 'mancante')).map((x) => x.id));
  const [k, setK] = useState(0), [done, setDone] = useState(0), v = weekView(week, s);
  const sure = v.sim.shop.filter((x) => x.price.source === 'verificato' || x.price.source === 'rilevato').reduce((t, x) => t + x.total, 0), pct = v.sim.cost ? (sure / v.sim.cost) * 100 : 100;
  const i = queue[k] ? ingById(queue[k], s) : undefined, it = i && v.sim.shop.find((x) => x.id === i.id);
  return (
    <Full title="Verifica i prezzi" emoji="🔎">
      <div className="card dark col g8"><span className="row between"><b>Totale basato su prezzi reali</b><b className="num" style={{ fontSize: 22 }}>{Math.round(pct)}%</b></span><Bar pct={pct} /><span className="xs" style={{ opacity: 0.82 }}>Comincio dai prodotti che pesano di più: bastano pochi tocchi per avere un totale affidabile.</span></div>
      {i ? <div className="card col" key={i.id} style={{ animation: 'pop .4s var(--spring)' }}>
        <div className="row"><Emo e={ingEmoji(i)} size={60} className="wob" /><span className="grow"><h2>{i.name}</h2><span className="muted sm">{it?.price.source === 'mancante' ? 'Senza prezzo' : `Stima ${eur(it?.price.price ?? 0)} per ${size(i, i.pack)}`}</span></span><Pill color="sabbia">{k + 1} di {queue.length}</Pill></div>
        <PriceForm i={i} label="Salva e avanti" onSave={() => { setDone(done + 1); setK(k + 1); }} />
        <button className="link" style={{ justifyContent: 'center' }} onClick={() => setK(k + 1)}>Salta questo</button>
      </div> : <Empty mood="festa" title={done ? `${done} ${done === 1 ? 'prezzo verificato' : 'prezzi verificati'}!` : queue.length ? 'Per ora basta così' : 'Tutti i prezzi sono già reali'} text={`Li riuso ogni volta che fai la spesa da ${st.name}.`}><button className="btn" onClick={back}>Torna alla lista</button></Empty>}
    </Full>
  );
}

export function Compare({ week }: { week: string }) {
  const s = useStore();
  const rows = useMemo(() => compareStores(week, s, STORE_LIST.map((x) => x.id)), [week, s]);
  return (
    <Sheet title="Dove conviene?" emoji="⚖️">
      <p className="muted sm" style={{ marginTop: -8 }}>La stessa lista, da ognuno. Più prezzi verifichi, più il confronto è preciso.</p>
      {rows.map((r, k) => <button key={r.store} className={`opt ${s.profile.store === r.store ? 'on' : ''}`} onClick={() => { buzz(); setProfile({ store: r.store }); toast(`Ora i prezzi sono di ${STORES[r.store].name}`, '🏪'); }}><StoreLogo id={r.store} /><span className="grow"><h3>{STORES[r.store].name} {k === 0 && (rows.every((x) => x.real) ? <Pill e="🏆" color="lime">più conveniente</Pill> : <Pill color="sabbia">stima più bassa</Pill>)}</h3><span className="muted xs">{r.real} {r.real === 1 ? 'prezzo reale' : 'prezzi reali'} su {r.count}</span></span><b className="num" style={{ fontSize: 19 }}>{eur(r.total)}</b></button>)}
      <p className="faint xs">Senza prezzi reali la differenza deriva solo dagli indici dell’indagine Altroconsumo 2026 sui prodotti di marca: vale come orientamento, non come preventivo.</p>
    </Sheet>
  );
}
