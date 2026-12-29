import { ChevronRight, Download, ExternalLink, Loader2, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Browser } from '@capacitor/browser';
import { Share } from '@capacitor/share';
import { INGREDIENTS } from '../data/ingredients';
import { RECIPES } from '../data/recipes';
import { probe, cleanUrl, type AiConfig } from '../lib/ai';
import { short, today } from '../lib/dates';
import { GOALS, targets } from '../lib/nutrition';
import { isNative, Native } from '../lib/native';
import { norm } from '../lib/parse';
import { eur, priceOf, STORE_LIST, STORES } from '../lib/prices';
import { addLot, clearUserPrice, compareStores, dropLot, editLot, exportData, importData, ingById, priceCtx, resetAll, saveUserPrice, setProfile, useStore } from '../lib/store';
import { checkUpdate, VERSION, type Release } from '../lib/update';
import { fmtQty } from '../ui/format';
import { back, Full, go, PHOTOS, Seg, Sheet, StoreLogo, toast } from '../ui/kit';
import { BodyForm, KcalNote } from './Wizard';
import { SourceTag } from './Shop';
import type { Goal } from '../lib/types';

const num = (s: string) => parseFloat(s.replace(',', '.'));

export function Price({ id }: { id: string }) {
  const s = useStore(), i = ingById(id, s), st = STORES[s.profile.store];
  const now = i && priceOf(i, priceCtx(s));
  const [p, setP] = useState(now?.source === 'verificato' ? String(now.price).replace('.', ',') : ''), [k, setK] = useState(String(now?.pack ?? 0));
  if (!i || !now) return null;
  const obs = (s.observed[id] ?? []).slice(0, 4), u = i.unit === 'pz' ? 'pezzi' : i.unit;
  const ok = num(p) > 0 && num(p) < 500 && num(k) > 0;
  const open = async () => {
    const url = st.search(i.name);
    if (!isNative) return void window.open(url, '_blank', 'noopener');
    try { const r = await Native.pickPrice({ url, title: `${i.name} da ${st.name}` }); if (r.price) { setP(r.price.toFixed(2).replace('.', ',')); toast('Prezzo preso! Controlla il formato e salva'); } } catch { toast('Non riesco ad aprire il sito'); }
  };
  return (
    <Sheet title={i.name}>
      <div className="row"><StoreLogo id={st.id} size={40} /><span className="grow"><b className="num" style={{ fontSize: 22 }}>{now.source === 'mancante' ? 'Senza prezzo' : eur(now.price)}</b> <span className="muted sm">per {fmtQty({ ...i, dept: 'D' }, now.pack)}{i.unit === 'pz' ? ' pezzi' : ''}</span><br /><SourceTag s={now.source} /> <span className="faint xs">{now.date ? `${short(now.date)}${now.note ? `, ${now.note}` : ''}` : now.source === 'stima' ? 'media di mercato corretta per questa catena' : ''}</span></span></div>
      <button className="btn lime" onClick={open}><ExternalLink size={18} /> Cerca su {st.name}</button>
      <p className="muted sm" style={{ marginTop: -6 }}>{isNative ? 'Si apre il sito: se serve accedi o scegli il negozio, poi tocca il prezzo giusto per portarlo qui.' : 'Leggi il prezzo sul sito e scrivilo qui sotto.'}</p>
      <div className="grid2"><label className="f">Prezzo (€)<input className="input num" inputMode="decimal" placeholder="1,29" value={p} onChange={(e) => setP(e.target.value)} /></label><label className="f">Confezione ({u})<input className="input num" inputMode="decimal" value={k} onChange={(e) => setK(e.target.value)} /></label></div>
      <button className="btn" disabled={!ok} onClick={() => { saveUserPrice(st.id, id, Math.round(num(p) * 100) / 100, num(k)); back(); toast('Prezzo verificato salvato'); }}>Salva prezzo verificato</button>
      {now.source === 'verificato' && <button className="link" style={{ justifyContent: 'center' }} onClick={() => { clearUserPrice(st.id, id); back(); }}>Torna alla stima</button>}
      {obs.length > 0 && <div className="card flat col g6"><h3>Visti di recente nei negozi</h3>{obs.map((o, x) => <span key={x} className="row between sm"><span className="trunc grow">{o.place} <span className="faint">{short(o.date)}</span></span><b className="num">{eur(o.unit * i.pack)}</b></span>)}<span className="faint xs">Dati aperti di Open Prices, riportati al formato {fmtQty({ ...i, dept: 'D' }, i.pack)}.</span></div>}
    </Sheet>
  );
}

export function Compare({ week }: { week: string }) {
  const s = useStore();
  const rows = useMemo(() => compareStores(week, s, STORE_LIST.map((x) => x.id)), [week, s]);
  return (
    <Sheet title="Confronta supermercati">
      <p className="muted sm" style={{ marginTop: -8 }}>La stessa lista, da ognuno. Più prezzi verifichi, più il confronto è preciso.</p>
      {rows.map((r, k) => <button key={r.store} className={`opt ${s.profile.store === r.store ? 'on' : ''}`} onClick={() => { setProfile({ store: r.store }); toast(`Ora i prezzi sono di ${STORES[r.store].name}`); }}><StoreLogo id={r.store} /><span className="grow"><h3>{STORES[r.store].name} {k === 0 && <span className="tag lime">più conveniente</span>}</h3><span className="muted xs">{r.real} {r.real === 1 ? 'prezzo reale' : 'prezzi reali'} su {r.count}</span></span><b className="num" style={{ fontSize: 18 }}>{eur(r.total)}</b></button>)}
      <p className="faint xs">Senza prezzi reali la differenza deriva solo dagli indici dell’indagine Altroconsumo 2026 sui prodotti di marca: vale come orientamento, non come preventivo.</p>
    </Sheet>
  );
}

export function LotSheet({ uid }: { uid?: string }) {
  const s = useStore(), lot = s.pantry.find((l) => l.uid === uid);
  const [q, setQ] = useState(''), [id, setId] = useState(lot?.id ?? ''), i = ingById(id, s);
  const [qty, setQty] = useState(lot ? String(Math.round(lot.qty)) : ''), [open, setOpen] = useState<'chiuso' | 'aperto'>(lot?.opened ? 'aperto' : 'chiuso');
  const hits = INGREDIENTS.filter((x) => norm([x.name, ...x.aliases].join(' ')).includes(norm(q))).slice(0, 24);
  if (!i) return <Sheet title="Cosa hai in casa?"><input className="input" autoFocus placeholder="Cerca: ricotta, uova…" aria-label="Cerca un alimento" value={q} onChange={(e) => setQ(e.target.value)} /><div className="row g6 wrap">{hits.map((x) => <button key={x.id} className="chip" onClick={() => { setId(x.id); setQty(String(x.pack)); }}>{x.name}</button>)}</div></Sheet>;
  const save = () => {
    const v = num(qty);
    if (lot) editLot(lot.uid, { qty: v, opened: open === 'aperto' ? lot.opened ?? today() : null }); else addLot(i.id, v, open === 'aperto');
    back(); toast('Dispensa aggiornata');
  };
  return (
    <Sheet title={i.name}>
      <Seg value={open} set={setOpen} opts={[['chiuso', 'Ancora chiuso'], ['aperto', 'Già aperto']]} />
      <p className="muted sm">{open === 'aperto' ? `Una volta aperto va usato entro ${i.open > 30 ? 'molto tempo' : `circa ${i.open} ${i.open === 1 ? 'giorno' : 'giorni'}`}${i.open <= 7 ? ': lo metterò presto nel menù' : ''}.` : 'Finché è chiuso fa fede la data sulla confezione.'}</p>
      <label className="f">Quantità ({i.unit === 'pz' ? 'pezzi' : i.unit})<input className="input num" inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} /></label>
      <button className="btn" disabled={!(num(qty) > 0)} onClick={save}>Salva</button>
      {lot && <button className="btn danger" onClick={() => { dropLot(lot.uid); back(); toast('Tolto dalla dispensa'); }}><Trash2 size={17} /> Finito o buttato</button>}
    </Sheet>
  );
}

export function Profile() {
  const s = useStore(), p = s.profile, [sure, setSure] = useState(false);
  const Row = ({ e, a, b, on }: { e: string; a: string; b: string; on: () => void }) => <button className="item" onClick={on}><span style={{ fontSize: 23 }}>{e}</span><span className="grow"><b>{a}</b><br /><span className="muted sm">{b}</span></span><ChevronRight size={18} color="var(--faint)" /></button>;
  const load = (f?: File) => f?.text().then((t) => { importData(t); toast('Dati ripristinati'); }).catch(() => toast('Questo file non è un backup di ChefHub'));
  return (
    <Full title="Profilo">
      <section className="col g8"><h2>Il tuo stile</h2><Seg value={p.goal} set={(goal: Goal) => setProfile({ goal })} opts={[['dieta', 'Dieta'], ['mantenimento', 'Mantenim.'], ['massa', 'Muscoli']]} /><span className="muted sm">{GOALS[p.goal].hint}</span>{p.body ? <BodyForm p={p} /> : <button className="btn ghost" onClick={() => setProfile({ body: { sex: 'd', age: 35, height: 168, weight: 65, activity: 'media' } })}>Calcola sul mio corpo</button>}<KcalNote p={p} />
        <label className="f">Oppure imposta tu le calorie<input className="input num" inputMode="numeric" placeholder={`${targets(p).kcal}`} defaultValue={p.kcalManual ?? ''} onBlur={(e) => { const v = Math.round(num(e.target.value)); setProfile({ kcalManual: v >= 1000 && v <= 6000 ? v : null }); }} /></label><p className="faint xs">Una guida per pianificare, non un consiglio medico. Le modifiche valgono dal prossimo “Rimescola”.</p></section>
      <div className="card list" style={{ padding: '2px 16px' }}>
        <Row e="📝" a="Rivedi tutte le risposte" b={`${p.adults} adulti${p.kids ? `, ${p.kids} bambini` : ''} · ${STORES[p.store].name} · ${eur(p.budget)} a settimana`} on={() => useStore.getState().ready && go({ t: 'wizard' })} />
        <Row e="🖥️" a="AI locale sul PC" b={s.ai.model ? `Collegata: ${s.ai.model}` : 'Non collegata. Serve per foto e testi liberi'} on={() => go({ t: 'ai' })} />
        <Row e="⬇️" a="Aggiornamenti" b={`Versione ${VERSION}`} on={() => go({ t: 'update' })} />
        <Row e="📷" a="Crediti e fonti" b="Foto, prezzi e metodo di calcolo" on={() => go({ t: 'credits' })} />
      </div>
      <section className="col g8"><h2>I tuoi dati</h2><p className="muted sm">Restano solo su questo telefono. Fai una copia prima di cambiarlo.</p>
        <button className="btn ghost" onClick={async () => { try { await Share.share({ title: 'Backup ChefHub', text: exportData() }); } catch { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportData()], { type: 'application/json' })); a.download = `chefhub-${today()}.json`; a.click(); } }}><Download size={17} /> Esporta una copia</button>
        <label className="btn ghost">Ripristina da un file<input type="file" hidden accept=".json,.txt,application/json,text/plain" onChange={(e) => load(e.target.files?.[0])} /></label>
        <button className="btn danger" onClick={() => { if (!sure) return setSure(true); resetAll(); }}>{sure ? 'Tocca ancora per cancellare tutto' : 'Cancella tutto e ricomincia'}</button></section>
    </Full>
  );
}

export function Ai() {
  const cur = useStore((s) => s.ai), [url, setUrl] = useState(cur.url), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [list, setList] = useState<{ kind: AiConfig['kind']; models: string[] } | null>(null);
  const VISION = /vl|vision|llava|gemma-?3|gemma-?4|minicpm|pixtral|moondream|mistral-small|llama-?4/i;
  const test = async () => {
    setBusy(true); setErr(''); setList(null);
    try { const r = await probe(url); if (!r.models.length) throw new Error('Il server risponde ma non ha modelli installati.'); setList(r); const pick = r.models.includes(cur.model) ? cur.model : r.models.find((m) => VISION.test(m)) ?? r.models[0]; useStore.setState({ ai: { url: cleanUrl(url), kind: r.kind, model: pick } }); toast('PC collegato! 🎉'); }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };
  return (
    <Full title="AI locale sul PC">
      <p className="muted">Le foto e i testi vengono letti da un modello che gira sul <b>tuo</b> computer: nessun costo e niente che esca da casa. Telefono e PC devono essere sulla stessa rete Wi‑Fi.</p>
      <label className="f">Indirizzo del PC<input className="input" inputMode="url" autoCapitalize="off" autoCorrect="off" placeholder="192.168.1.20" value={url} onChange={(e) => setUrl(e.target.value)} /></label>
      <button className="btn" disabled={busy || !url.trim()} onClick={test}>{busy && <Loader2 size={18} className="spin" />} Collega e verifica</button>
      {err && <div className="card peach sm" role="alert">{err}</div>}
      {(list || cur.model) && <section className="col g8"><h2>Modello</h2>{(list?.models ?? [cur.model]).map((m) => <button key={m} className={`opt ${m === cur.model ? 'on' : ''}`} style={{ minHeight: 52 }} onClick={() => useStore.setState((s) => ({ ai: { ...s.ai, model: m } }))}><span className="grow b trunc">{m}</span>{VISION.test(m) ? <span className="tag">👁️ vede le foto</span> : <span className="tag sand">solo testo</span>}</button>)}{cur.model && <button className="link" style={{ color: 'var(--tomato)' }} onClick={() => { useStore.setState({ ai: { url: '', model: '', kind: 'ollama' } }); setList(null); }}>Scollega</button>}</section>}
      <div className="card flat col sm"><h3>Come si prepara il PC con Ollama</h3><span>1. Installa Ollama da <b>ollama.com</b>.</span><span>2. Nel terminale scarica un modello che vede le foto:<br /><code>ollama pull qwen2.5vl:7b</code><br /><span className="faint">Con meno di 8 GB di memoria video prova <code>gemma3:4b</code>.</span></span><span>3. Nelle impostazioni di Ollama attiva l’accesso dalla rete (“Expose Ollama to the network”), oppure avvialo con la variabile <code>OLLAMA_HOST=0.0.0.0</code>.</span><span>4. Scrivi qui sopra l’indirizzo IP del PC. Su Windows lo trovi con <code>ipconfig</code>, su Mac e Linux nelle impostazioni di rete.</span><span className="faint">Usi LM Studio? Avvia il server locale con “Serve on local network” e scrivi anche la porta, per esempio 192.168.1.20:1234.</span></div>
    </Full>
  );
}

export function Update() {
  const [rel, setRel] = useState<Release | null>(null), [st, setSt] = useState<'cerco' | 'ok' | 'nuovo' | 'scarico' | 'errore'>('cerco'), [msg, setMsg] = useState(''), [pct, setPct] = useState(0);
  const look = () => { setSt('cerco'); checkUpdate().then((r) => { setRel(r); setSt(r ? 'nuovo' : 'ok'); }).catch((e: Error) => { setMsg(e.message.startsWith('Nessuna') || e.message.startsWith('GitHub') ? e.message : 'Non riesco a contattare GitHub. Controlla la connessione.'); setSt('errore'); }); };
  useEffect(look, []);
  const install = async () => {
    if (!rel) return;
    if (!isNative) return void window.open(rel.page, '_blank', 'noopener');
    setSt('scarico'); setPct(0);
    const h = await Native.addListener('progress', (d) => setPct(d.pct));
    try { const r = await Native.installUpdate({ url: rel.url, sha256: rel.sha256, name: `ChefHub-${rel.version}.apk` }); setSt('nuovo'); if (r.status === 'permesso') toast('Consenti a ChefHub di installare app, poi tocca di nuovo Aggiorna'); }
    catch (e) { setMsg((e as Error).message || 'Scaricamento non riuscito. Riprova.'); setSt('errore'); }
    await h.remove();
  };
  return (
    <Full title="Aggiornamenti">
      <div className="card col c" style={{ alignItems: 'center', padding: 26 }}><img src="./icon.svg" width={74} alt="" style={{ borderRadius: 20 }} /><h2>{st === 'nuovo' || st === 'scarico' ? `È uscita la ${rel?.version}` : st === 'ok' ? 'Hai già l’ultima versione' : st === 'errore' ? 'Controllo non riuscito' : 'Controllo…'}</h2><span className="muted sm">Installata: {VERSION}</span>
        {st === 'errore' && <span className="sm red" role="alert">{msg}</span>}
        {st === 'nuovo' && <button className="btn" onClick={install}><Download size={18} /> Aggiorna ora ({((rel?.size ?? 0) / 1048576).toFixed(1).replace('.', ',')} MB)</button>}
        {st === 'scarico' && <div style={{ width: '100%' }}><div className="bar"><i style={{ width: `${pct}%` }} /></div><span className="muted sm num">Scarico… {pct}%</span></div>}
        {(st === 'ok' || st === 'errore') && <button className="btn ghost" onClick={look}>Controlla di nuovo</button>}</div>
      {rel?.notes && <div className="card flat col g8"><h3>Novità</h3><div className="sm" style={{ whiteSpace: 'pre-line' }}>{rel.notes.replace(/^#+\s*/gm, '').replace(/\*\*/g, '').replace(/^[-*]\s/gm, '• ')}</div></div>}
      <p className="faint xs">Gli aggiornamenti arrivano dalle release di ChefHub su GitHub. Prima di installare verifico l’impronta del file, e Android controlla che sia firmato dalla stessa mano. Ricette, piani e dispensa restano al loro posto.</p>
    </Full>
  );
}

export function Credits() {
  const names = Object.fromEntries(RECIPES.map((r) => [r.id, r.name]));
  const open = (url: string) => Browser.open({ url });
  return (
    <Full title="Crediti e fonti">
      <div className="card flat col g8 sm"><h3>Da dove vengono i prezzi</h3><span><b>✓ Verificato:</b> l’hai controllato tu sul sito o in negozio.</span><span><b>◉ Rilevato:</b> visto in un negozio della stessa catena nell’ultimo anno, dai dati aperti di <button className="link" style={{ minHeight: 0 }} onClick={() => open('https://prices.openfoodfacts.org')}>Open Prices</button> (Open Food Facts, licenza ODbL).</span><span><b>Stima:</b> prezzo medio indicativo, corretto con i rilevamenti e con l’indice di convenienza 2026 di Altroconsumo per la catena.</span><span>Esselunga, Coop, Conad e Carrefour non pubblicano i prezzi per le app. ChefHub non è affiliata a nessuna di loro.</span></div>
      <div className="card flat col g8 sm"><h3>Calorie e porzioni</h3><span>Fabbisogno con la formula di Mifflin‑St Jeor. Valori nutrizionali medi indicativi per 100 g di alimento crudo.</span></div>
      {Object.keys(PHOTOS).length > 0 && <section><h2 style={{ marginBottom: 8 }}>Foto da Wikimedia Commons</h2><p className="muted sm" style={{ marginBottom: 8 }}>Ridimensionate e ritagliate. Le foto sono rappresentative: il tuo piatto può essere diverso.</p><div className="card list" style={{ padding: '2px 16px' }}>{Object.entries(PHOTOS).map(([id, c]) => <button key={id} className="item" onClick={() => open(c.page)}><span className="grow"><b className="sm">{names[id]}</b><br /><span className="muted xs">{c.by}, {c.lic}</span></span><ExternalLink size={15} color="var(--faint)" /></button>)}</div></section>}
    </Full>
  );
}
