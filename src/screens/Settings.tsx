import { ChevronRight, Download, ExternalLink, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Browser } from '@capacitor/browser';
import { Share } from '@capacitor/share';
import { RECIPES } from '../data/recipes';
import { probe, cleanUrl, type AiConfig } from '../lib/ai';
import { today } from '../lib/dates';
import { GOALS, targets } from '../lib/nutrition';
import { isNative, Native } from '../lib/native';
import { eur, STORES } from '../lib/prices';
import { exportData, importData, resetAll, setProfile, useStore } from '../lib/store';
import { checkUpdate, VERSION, type Release } from '../lib/update';
import { Full, go, Icon, PHOTOS, Pill, Sec, Seg, toast } from '../ui/kit';
import { Emo, Pot } from '../ui/emo';
import { burst } from '../ui/fx';
import { BodyForm, KcalNote } from './Wizard';
import type { Goal } from '../lib/types';

const num = (s: string) => parseFloat(s.replace(',', '.'));

export function Profile() {
  const s = useStore(), p = s.profile, [sure, setSure] = useState(false);
  const Row = ({ e, tone, a, b, on }: { e: string; tone: string; a: string; b: string; on: () => void }) => <button className="item" onClick={on}><Icon e={e} size={27} tone={tone} /><span className="grow"><b>{a}</b><br /><span className="muted sm">{b}</span></span><ChevronRight size={19} color="var(--faint)" /></button>;
  const load = (f?: File) => f?.text().then((t) => { importData(t); toast('Dati ripristinati', '📦'); }).catch(() => toast('Questo file non è un backup di ChefHub', '🤔'));
  const cooked = Object.values(s.plans).flatMap((x) => x.slots).filter((x) => x.cooked), world = new Set(cooked.map((x) => RECIPES.find((r) => r.id === x.recipeId)?.from).filter(Boolean)).size;
  return (
    <Full title="Il tuo profilo" emoji="🧑‍🍳">
      <div className="grid3">{([['🍳', cooked.length, 'piatti cucinati', 'sole'], ['🌍', world, 'paesi assaggiati', 'cielo'], ['❤️', s.favorites.length, 'preferiti', 'rosa']] as const).map(([e, n, t, c]) => <div key={t} className={`card flat col c g4 t-${c}`} style={{ alignItems: 'center', background: 'var(--b)', borderColor: 'transparent', color: 'var(--c)', padding: '14px 6px' }}><Emo e={e} size={34} /><b style={{ fontSize: 24, lineHeight: 1 }}>{n}</b><span className="xs b">{t}</span></div>)}</div>
      <Sec e="🎯" title="Il tuo stile"><Seg value={p.goal} set={(goal: Goal) => setProfile({ goal })} opts={[['dieta', 'Dieta'], ['mantenimento', 'Mantenimento'], ['massa', 'Muscoli']]} /><span className="muted sm">{GOALS[p.goal].hint}</span>{p.body ? <BodyForm p={p} /> : <button className="btn ghost" onClick={() => setProfile({ body: { sex: 'd', age: 35, height: 168, weight: 65, activity: 'media' } })}>Calcola sul mio corpo</button>}<KcalNote p={p} />
        <label className="f">Oppure imposta tu le calorie<input className="input num" inputMode="numeric" placeholder={`${targets(p).kcal}`} defaultValue={p.kcalManual ?? ''} onBlur={(e) => { const v = Math.round(num(e.target.value)); setProfile({ kcalManual: v >= 1000 && v <= 6000 ? v : null }); }} /></label><p className="faint xs">Una guida per pianificare, non un consiglio medico. Le modifiche valgono dal prossimo “Rimescola”.</p></Sec>
      <div className="card list" style={{ padding: '3px 16px' }}>
        <Row e="📝" tone="lime" a="Rivedi tutte le risposte" b={`${p.adults} ${p.adults === 1 ? 'adulto' : 'adulti'}${p.kids ? `, ${p.kids} ${p.kids === 1 ? 'bambino' : 'bambini'}` : ''} · ${STORES[p.store].name} · ${eur(p.budget)} a settimana`} on={() => useStore.getState().ready && go({ t: 'wizard' })} />
        <Row e="🖥️" tone="viola" a="AI locale sul PC" b={s.ai.model ? `Collegata: ${s.ai.model}` : 'Non collegata. Serve per foto e testi liberi'} on={() => go({ t: 'ai' })} />
        <Row e="🎁" tone="rosa" a="Aggiornamenti" b={`Versione ${VERSION}`} on={() => go({ t: 'update' })} />
        <Row e="📖" tone="miele" a="Crediti e fonti" b="Ricette, foto, prezzi e metodo di calcolo" on={() => go({ t: 'credits' })} />
      </div>
      <Sec e="📦" title="I tuoi dati"><p className="muted sm">Restano solo su questo telefono. Fai una copia prima di cambiarlo.</p>
        <button className="btn ghost" onClick={async () => { try { await Share.share({ title: 'Backup ChefHub', text: exportData() }); } catch { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportData()], { type: 'application/json' })); a.download = `chefhub-${today()}.json`; a.click(); } }}><Download size={18} strokeWidth={2.6} /> Esporta una copia</button>
        <label className="btn ghost">Ripristina da un file<input type="file" hidden accept=".json,.txt,application/json,text/plain" onChange={(e) => load(e.target.files?.[0])} /></label>
        <button className="btn danger" onClick={() => { if (!sure) return setSure(true); resetAll(); }}>{sure ? 'Tocca ancora per cancellare tutto' : 'Cancella tutto e ricomincia'}</button></Sec>
    </Full>
  );
}

export function Ai() {
  const cur = useStore((s) => s.ai), [url, setUrl] = useState(cur.url), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [list, setList] = useState<{ kind: AiConfig['kind']; models: string[] } | null>(null);
  const VISION = /vl|vision|llava|gemma-?3|gemma-?4|minicpm|pixtral|moondream|mistral-small|llama-?4/i;
  const test = async () => {
    setBusy(true); setErr(''); setList(null);
    try { const r = await probe(url); if (!r.models.length) throw new Error('Il server risponde ma non ha modelli installati.'); setList(r); const pick = r.models.includes(cur.model) ? cur.model : r.models.find((m) => VISION.test(m)) ?? r.models[0]; useStore.setState({ ai: { url: cleanUrl(url), kind: r.kind, model: pick } }); toast('PC collegato!', '🎉'); burst(null); }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };
  return (
    <Full title="AI locale sul PC" emoji="🖥️">
      <p className="muted">Le foto e i testi vengono letti da un modello che gira sul <b>tuo</b> computer: nessun costo e niente che esca da casa. Telefono e PC devono essere sulla stessa rete Wi‑Fi.</p>
      <label className="f">Indirizzo del PC<input className="input" inputMode="url" autoCapitalize="off" autoCorrect="off" placeholder="192.168.1.20" value={url} onChange={(e) => setUrl(e.target.value)} /></label>
      <button className="btn" disabled={busy || !url.trim()} onClick={test}>{busy && <Loader2 size={18} className="spin" />} Collega e verifica</button>
      {err && <div className="card peach sm" role="alert">{err}</div>}
      {(list || cur.model) && <section className="col g8"><h2>Modello</h2>{(list?.models ?? [cur.model]).map((m) => <button key={m} className={`opt ${m === cur.model ? 'on' : ''}`} style={{ minHeight: 52 }} onClick={() => useStore.setState((s) => ({ ai: { ...s.ai, model: m } }))}><span className="grow b trunc">{m}</span>{VISION.test(m) ? <Pill e="👀" color="menta">vede le foto</Pill> : <Pill color="sabbia">solo testo</Pill>}</button>)}{cur.model && <button className="link" style={{ color: 'var(--tomato)' }} onClick={() => { useStore.setState({ ai: { url: '', model: '', kind: 'ollama' } }); setList(null); }}>Scollega</button>}</section>}
      <div className="card flat col sm"><h3>Come si prepara il PC con Ollama</h3><span>1. Installa Ollama da <b>ollama.com</b>.</span><span>2. Nel terminale scarica un modello che vede le foto:<br /><code>ollama pull qwen2.5vl:7b</code><br /><span className="faint">Con meno di 8 GB di memoria video prova <code>gemma3:4b</code>.</span></span><span>3. Nelle impostazioni di Ollama attiva l’accesso dalla rete (“Expose Ollama to the network”), oppure avvialo con la variabile <code>OLLAMA_HOST=0.0.0.0</code>.</span><span>4. Scrivi qui sopra l’indirizzo IP del PC. Su Windows lo trovi con <code>ipconfig</code>, su Mac e Linux nelle impostazioni di rete.</span><span className="faint">Usi LM Studio? Avvia il server locale con “Serve on local network” e scrivi anche la porta, per esempio 192.168.1.20:1234.</span></div>
    </Full>
  );
}

export function Update() {
  const [rel, setRel] = useState<Release | null>(null), [st, setSt] = useState<'cerco' | 'ok' | 'nuovo' | 'scarico' | 'errore'>('cerco'), [msg, setMsg] = useState(''), [pct, setPct] = useState(0);
  const look = () => { setSt('cerco'); checkUpdate().then((r) => { setRel(r); setSt(r ? 'nuovo' : 'ok'); }).catch((e: Error) => { setMsg(e.message.startsWith('Non trovo') || e.message.startsWith('GitHub') ? e.message : 'Non riesco a contattare GitHub. Controlla la connessione.'); setSt('errore'); }); };
  useEffect(look, []);
  const install = async () => {
    if (!rel) return;
    if (!isNative) return void window.open(rel.page, '_blank', 'noopener');
    setSt('scarico'); setPct(0);
    const h = await Native.addListener('progress', (d) => setPct(d.pct));
    try { const r = await Native.installUpdate({ url: rel.url, sha256: rel.sha256, name: `ChefHub-${rel.version}.apk` }); setSt('nuovo'); if (r.status === 'permesso') toast('Consenti a ChefHub di installare app, poi tocca di nuovo Aggiorna', '🔓'); }
    catch (e) { setMsg((e as Error).message || 'Scaricamento non riuscito. Riprova.'); setSt('errore'); }
    await h.remove();
  };
  return (
    <Full title="Aggiornamenti" emoji="🎁">
      <div className="card col c" style={{ alignItems: 'center', padding: 26 }}><Pot size={120} mood={st === 'nuovo' ? 'festa' : st === 'cerco' || st === 'scarico' ? 'cuoce' : st === 'errore' ? 'pensa' : 'ciao'} /><h2>{st === 'nuovo' || st === 'scarico' ? `È uscita la ${rel?.version}` : st === 'ok' ? 'Hai già l’ultima versione' : st === 'errore' ? 'Controllo non riuscito' : 'Controllo…'}</h2><span className="muted sm">Installata: {VERSION}</span>
        {st === 'errore' && <span className="sm red" role="alert">{msg}</span>}
        {st === 'nuovo' && <button className="btn" onClick={install}><Download size={18} /> Aggiorna ora ({((rel?.size ?? 0) / 1048576).toFixed(1).replace('.', ',')} MB)</button>}
        {st === 'scarico' && <div style={{ width: '100%' }}><div className="bar"><i style={{ width: `${pct}%` }} /></div><span className="muted sm num">Scarico… {pct}%</span></div>}
        {(st === 'ok' || st === 'errore') && <button className="btn ghost" onClick={look}>Controlla di nuovo</button>}</div>
      {rel?.notes && <div className="card flat col g8"><h3>Novità</h3><div className="sm" style={{ whiteSpace: 'pre-line' }}>{rel.notes.replace(/^#+\s*/gm, '').replace(/\*\*/g, '').replace(/^[-*]\s/gm, '• ')}</div></div>}
      <p className="faint xs">Gli aggiornamenti arrivano dal repository di ChefHub su GitHub. Prima di installare verifico l’impronta del file, e Android controlla che sia firmato dalla stessa mano. Ricette, piani e prezzi restano al loro posto.</p>
    </Full>
  );
}

export function Credits() {
  const names = Object.fromEntries(RECIPES.map((r) => [r.id, r.name])), [n, setN] = useState(40);
  const open = (url: string) => Browser.open({ url });
  const from = (k: string) => RECIPES.filter((r) => r.source?.includes(k)).length, wb = from('wikibooks'), pd = from('publicdomainrecipes'), ph = Object.entries(PHOTOS);
  const L = ({ u, children }: { u: string; children: React.ReactNode }) => <button className="link" style={{ minHeight: 0 }} onClick={() => open(u)}>{children}</button>;
  return (
    <Full title="Crediti e fonti" emoji="📖">
      <div className="card flat col g8 sm"><h3>Le ricette</h3><span><b>{wb}</b> sono tradotte e adattate dal <L u="https://en.wikibooks.org/wiki/Cookbook:Table_of_Contents">Cookbook di Wikibooks</L>, scritto dai suoi contributori e distribuito con licenza <L u="https://creativecommons.org/licenses/by-sa/4.0/deed.it">CC BY‑SA 4.0</L>: anche le nostre versioni si possono riusare con la stessa licenza.</span><span><b>{pd}</b> vengono da <L u="https://publicdomainrecipes.com">Public Domain Recipes</L>, in pubblico dominio.</span><span><b>{RECIPES.length - wb - pd}</b> sono scritte per ChefHub.</span><span>Dosi, tempi e ingredienti sono stati rivisti per una porzione e per quello che si trova nei supermercati italiani. In fondo a ogni ricetta trovi il link alla fonte.</span></div>
      <div className="card flat col g8 sm"><h3>Da dove vengono i prezzi</h3><span><b>✓ Verificato:</b> l’hai controllato tu sul sito o in negozio.</span><span><b>◉ Rilevato:</b> visto in un negozio della stessa catena nell’ultimo anno, dai dati aperti di <L u="https://prices.openfoodfacts.org">Open Prices</L> (Open Food Facts, licenza ODbL).</span><span><b>Stima:</b> prezzo medio indicativo, tarato anche sulle rilevazioni pubbliche dell’<L u="https://osservaprezzi.mise.gov.it/">Osservatorio prezzi del Ministero</L> e corretto con i rilevamenti e con l’indice di convenienza 2026 di Altroconsumo per la catena.</span><span>Esselunga, Coop, Conad e Carrefour non pubblicano i prezzi per le app. ChefHub non è affiliata a nessuna di loro.</span></div>
      <div className="card flat col g8 sm"><h3>Calorie, porzioni e stagioni</h3><span>Fabbisogno con la formula di Mifflin‑St Jeor. Valori nutrizionali medi indicativi per 100 g di alimento crudo. Le stagioni sono quelle tipiche dei banchi italiani.</span></div>
      <div className="card flat col g8 sm"><h3>Icone e caratteri</h3><span><L u="https://github.com/microsoft/fluentui-emoji">Fluent Emoji</L> di Microsoft (licenza MIT), nel pacchetto di LobeHub. Carattere <L u="https://github.com/googlefonts/nunito">Nunito</L> (SIL Open Font License).</span></div>
      <Sec e="📷" title={`${ph.length} foto da Wikimedia Commons`}><p className="muted sm">Ridimensionate e ritagliate. Le foto sono rappresentative: il tuo piatto può essere diverso.</p><div className="card list" style={{ padding: '3px 16px' }}>{ph.slice(0, n).map(([id, c]) => <button key={id} className="item" onClick={() => open(c.page)}><span className="grow"><b className="sm">{names[id]}</b><br /><span className="muted xs">{c.by}, {c.lic}</span></span><ExternalLink size={15} color="var(--faint)" /></button>)}</div>{n < ph.length && <button className="btn ghost" onClick={() => setN(ph.length)}>Mostrale tutte</button>}</Sec>
    </Full>
  );
}
