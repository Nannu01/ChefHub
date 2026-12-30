import { Camera, ChevronRight, ClipboardPaste, ImagePlus, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, useMemo } from 'react';
import { CUISINES, MEALS, type Cuisine, type MealType, type Recipe } from '../data/recipes';
import { INGREDIENTS, isStaple, type Ingredient } from '../data/ingredients';
import { aiFridge, aiRecipe, type FridgeItem } from '../lib/ai';
import { importFrom, ImportError } from '../lib/import';
import { norm, parseIngredient, type ParsedRecipe } from '../lib/parse';
import { fits } from '../lib/planner';
import { ingEmoji } from '../data/emoji';
import { allRecipes, customIng, ingById, recipeById, saveRecipe, uid, useStore } from '../lib/store';
import { back, Empty, Full, go, Photo, Pill, Sec, Sheet, Stepper, swapView, toast } from '../ui/kit';
import { Emo, Pot } from '../ui/emo';
import { burst, buzz } from '../ui/fx';

/** Riduce la foto: basta e avanza per l'AI e pesa poco */
export function shrink(file: Blob | string, max = 1280): Promise<string> {
  return new Promise((res, rej) => {
    const im = new Image(), u = typeof file === 'string' ? file : URL.createObjectURL(file);
    im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height); if (typeof file !== 'string') URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', 0.82)); };
    im.onerror = () => rej(new Error('foto')); im.src = u;
  });
}
export function PhotoButton({ onImage, camera, children, className = 'btn' }: { onImage: (d: string) => void; camera?: boolean; children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  return <><button className={className} onClick={() => ref.current?.click()}>{children}</button><input ref={ref} type="file" accept="image/*" capture={camera ? 'environment' : undefined} hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) try { onImage(await shrink(f)); } catch { toast('Non riesco ad aprire questa foto'); } }} /></>;
}

export const CreateMenu = () => (
  <Sheet title="Cosa aggiungiamo?" emoji="✨">
    {([['🔗', 'Importa una ricetta', 'Da un sito, da Instagram, da TikTok o da un testo', { t: 'import' }], ['📸', 'Fotografa il frigo', 'Ispirazione con quello che hai già', { t: 'fridge' }], ['✍️', 'Scrivila tu', 'La ricetta di famiglia, passo passo', { t: 'edit', draft: null }], ['🎲', 'Sorprendimi', 'Lascia scegliere al caso', { t: 'surprise' }]] as const).map(([e, a, b, v]) =>
      <button key={a} className="opt" onClick={() => { buzz(); swapView(v); }}><span className="em"><Emo e={e} size={42} /></span><span className="grow"><h3>{a}</h3><span className="muted sm">{b}</span></span><ChevronRight size={20} color="var(--faint)" /></button>)}
  </Sheet>
);

const AiHint = () => <button className="card lilla row" onClick={() => go({ t: 'ai' })}><Emo e="🖥️" size={40} /><span className="grow sm"><b>Collega l’AI del tuo PC</b><br /><span className="muted">Legge foto e testi disordinati. Gratis e tutto in casa tua.</span></span><ChevronRight size={18} /></button>;

export function Import({ text = '' }: { text?: string }) {
  const [v, setV] = useState(text), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const ai = useStore((s) => s.ai), cfg = ai.model ? ai : null;
  const run = async (what = v) => {
    setBusy(true); setErr('');
    try { swapView({ t: 'edit', draft: await importFrom(what, cfg) }); }
    catch (e) { setErr(e instanceof Error ? e.message : 'Qualcosa è andato storto. Riprova.'); if (e instanceof ImportError && e.caption) setV((x) => (x.includes(e.caption) ? x : `${x}\n\n${e.caption}`)); setBusy(false); }
  };
  const photo = async (img: string) => { if (!cfg) return go({ t: 'ai' }); setBusy(true); setErr(''); try { swapView({ t: 'edit', draft: await aiRecipe(cfg, 'La ricetta è nell’immagine allegata.', img) }); } catch (e) { setErr((e as Error).message); setBusy(false); } };
  const once = useRef(false);
  useEffect(() => { if (text && !once.current) { once.current = true; void run(text); } });
  return (
    <Full title="Importa una ricetta" emoji="🔗" foot={<button className="btn" disabled={busy || v.trim().length < 8} onClick={() => run()}>{busy ? <><Loader2 className="spin" size={19} /> Leggo la ricetta…</> : <><Sparkles size={18} /> Importa</>}</button>}>
      <p className="muted">Incolla un link oppure il testo della ricetta. Gli ingredienti vengono abbinati, prezzati e messi in lista da soli.</p>
      <textarea className="input" style={{ minHeight: 190 }} aria-label="Link o testo della ricetta" placeholder={'https://…\n\noppure\n\nIngredienti per 2:\n200 g di spaghetti\n2 uova…'} value={v} onChange={(e) => setV(e.target.value)} />
      {err && <div className="card peach sm" role="alert">{err}</div>}
      <div className="row g8"><button className="btn ghost sm grow" onClick={async () => { try { setV(await navigator.clipboard.readText()); } catch { toast('Tieni premuto nel riquadro e scegli Incolla'); } }}><ClipboardPaste size={17} /> Incolla</button><PhotoButton className="btn ghost sm grow" onImage={photo}><ImagePlus size={17} /> Da una foto</PhotoButton></div>
      {busy && <div className="col c" style={{ alignItems: 'center' }}><Pot mood="cuoce" size={110} /></div>}
      <div className="card flat col sm"><h3>Come funziona</h3>{([['🌐', 'Siti di ricette', 'basta il link.'], ['📱', 'Instagram e TikTok', 'dall’app tocca Condividi e scegli ChefHub. Leggo la didascalia: se gli ingredienti sono detti solo a voce, dovrai aggiungerli tu.'], ['📖', 'Libri e bigliettini', 'fai una foto (serve l’AI del PC).']] as const).map(([e, a, b]) => <span className="row" style={{ alignItems: 'flex-start' }} key={a}><Emo e={e} size={28} /><span className="grow"><b>{a}:</b> {b}</span></span>)}</div>
      {!cfg && <AiHint />}
    </Full>
  );
}

interface Line { key: string; text: string }
export function Edit({ draft, id }: { draft: ParsedRecipe | null; id?: string }) {
  const old = id ? recipeById(id) : undefined;
  const [name, setName] = useState(draft?.name ?? old?.name ?? ''), [serv, setServ] = useState(draft?.servings ?? 2), [time, setTime] = useState(String(draft?.time ?? old?.time ?? 30));
  const [lines, setLines] = useState<Line[]>(() => {
    const l = draft ? draft.ings.map((i) => i.raw) : old ? old.ings.map((x) => { const i = ingById(x.id)!; return `${Math.round(x.qty * 2 * 10) / 10}${i.unit === 'pz' ? '' : ' ' + i.unit} ${i.name}`; }) : ['', '', ''];
    return l.map((text) => ({ key: uid(), text }));
  });
  const [steps, setSteps] = useState((draft?.steps ?? old?.steps ?? []).join('\n')), [cuisine, setC] = useState<Cuisine>(old?.cuisine ?? 'it'), [meals, setM] = useState<MealType[]>(old?.meals ?? ['P', 'C']);
  const [photo, setPhoto] = useState(draft?.image ?? old?.photo);
  const customs = useStore((s) => s.customIngs);
  const read = lines.filter((l) => l.text.trim()).map((l) => ({ l, p: parseIngredient(l.text) }));
  const find = (n: string) => Object.values(customs).find((c) => norm(c.name) === norm(n));
  const unknown = read.filter((x) => !x.p.id), ready = name.trim() && read.length > 0 && meals.length > 0;
  const save = () => {
    const made: Ingredient[] = [];
    const ings = read.map(({ p }) => {
      let i = p.id ? ingById(p.id) : find(p.name) ?? made.find((m) => norm(m.name) === norm(p.name));
      if (!i) { i = customIng(p.name, Math.max(100, Math.ceil((p.qty ?? 100) / 100) * 100)); made.push(i); }
      // "q.b." diventa una dose simbolica
      const q = p.qty ?? (isStaple(i) ? (i.unit === 'ml' ? 8 : 1) * serv : i.unit === 'pz' ? 1 : 10 * serv);
      return { id: i.id, qty: Math.round((q / serv) * 100) / 100 };
    });
    const r: Recipe = { id: id ?? 'u_' + uid(), name: name.trim(), cuisine, meals, time: Math.max(1, Math.min(600, +time || 30)), tools: old?.tools ?? (/\bforno\b|inforna/i.test(steps) ? ['f'] : []), tags: old?.tags ?? [], ings, steps: steps.split('\n').map((x) => x.trim()).filter(Boolean), photo, source: draft?.source ?? old?.source, user: true };
    saveRecipe(r, made);
    if (id) back(); else swapView({ t: 'recipe', id: r.id });
    toast('Ricetta salvata', '📖'); burst(null);
  };
  return (
    <Full title={id ? 'Modifica ricetta' : draft ? 'Controlla la ricetta' : 'Nuova ricetta'} emoji="✍️" foot={<button className="btn" disabled={!ready} onClick={save}>Salva ricetta</button>}>
      {draft?.weak && <div className="card honey sm">Ho trovato poco testo: completa ingredienti e passaggi qui sotto.</div>}
      {photo && <Photo r={{ id: 'x', name, user: true, photo, cuisine, ings: [] as Recipe['ings'] } as Recipe} className="big-art" />}
      <PhotoButton className="btn ghost sm" onImage={async (d) => setPhoto(await shrink(d, 640))}><Camera size={17} /> {photo ? 'Cambia foto' : 'Aggiungi una foto'}</PhotoButton>
      <label className="f">Nome<input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="La zuppa della nonna" /></label>
      <div className="row between"><span className="b">Dosi per</span><Stepper label="porzioni" value={serv} set={setServ} min={1} max={24} /></div>
      <label className="f">Minuti totali<input className="input num" type="number" inputMode="numeric" value={time} onChange={(e) => setTime(e.target.value)} /></label>
      <section className="col g8"><h2>Ingredienti</h2>
        {lines.map((l, k) => { const p = l.text.trim() ? parseIngredient(l.text) : null, m = p?.id ? ingById(p.id) : null; return (
          <div key={l.key}><div className="row g8"><input className="input" aria-label={`Ingrediente ${k + 1}`} placeholder="200 g di spaghetti" value={l.text} onChange={(e) => setLines(lines.map((x) => (x.key === l.key ? { ...x, text: e.target.value } : x)))} /><button className="icon-btn plain" aria-label="Elimina ingrediente" onClick={() => setLines(lines.filter((x) => x.key !== l.key))}><Trash2 size={18} color="var(--faint)" /></button></div>
            {p && <span style={{ display: 'inline-block', padding: '5px 0 2px 10px' }}>{m ? <Pill e={ingEmoji(m)} color="menta">{m.name}{p.qty == null ? ', quanto basta' : ''}</Pill> : <Pill e="🤔" color="sole">Non lo conosco: prezzo e calorie da completare</Pill>}</span>}</div>); })}
        <button className="link" onClick={() => setLines([...lines, { key: uid(), text: '' }])}><Plus size={17} /> Aggiungi ingrediente</button>
        {unknown.length > 0 && <p className="faint xs">Potrai indicare il prezzo dalla lista della spesa. Con allergie o diete attive, le ricette con ingredienti sconosciuti non entrano nei piani automatici.</p>}
      </section>
      <label className="f">Preparazione, un passaggio per riga<textarea className="input" value={steps} onChange={(e) => setSteps(e.target.value)} /></label>
      <section className="col g8"><h2>Quando la mangi?</h2><div className="grid3">{(['B', 'P', 'C'] as MealType[]).map((m) => <button key={m} aria-pressed={meals.includes(m)} className={`opt tile ${meals.includes(m) ? 'on' : ''}`} onClick={() => { buzz(); setM(meals.includes(m) ? meals.filter((x) => x !== m) : [...meals, m]); }}><span className="em"><Emo e={MEALS[m].emoji} size={40} /></span>{MEALS[m].name}</button>)}</div>
        <div className="chips">{(Object.keys(CUISINES) as Cuisine[]).map((c) => <button key={c} className={`chip ${c === cuisine ? 'on' : ''}`} onClick={() => setC(c)}><Emo e={CUISINES[c].emoji} size={20} />{CUISINES[c].name}</button>)}</div></section>
    </Full>
  );
}

export function Fridge({ image }: { image?: string }) {
  const s = useStore(), ai = s.ai.model ? s.ai : null;
  const [img, setImg] = useState(image), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const [found, setFound] = useState<FridgeItem[]>([]), [have, setHave] = useState<Set<string>>(new Set()), [q, setQ] = useState('');
  // le confezioni aperte degli ultimi pasti si possono aggiungere con un tocco
  const lately = [...new Set(s.pantry.filter((l) => l.opened && l.qty > 0).map((l) => l.id))].filter((id) => !have.has(id) && ingById(id, s)).slice(0, 8);
  const scan = async (d: string) => {
    setImg(d); setErr('');
    if (!ai) return;
    setBusy(true);
    try { const f = await aiFridge(ai, d); setFound(f); setHave((h) => new Set([...h, ...f.flatMap((x) => (x.id ? [x.id] : []))])); if (!f.length) setErr('Non riconosco alimenti in questa foto. Prova con più luce o seleziona a mano qui sotto.'); }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };
  const once = useRef(false);
  useEffect(() => { if (image && !once.current) { once.current = true; void scan(image); } });
  const flip = (id: string) => { buzz(); setHave((h) => { const n = new Set(h); if (!n.delete(id)) n.add(id); return n; }); };
  const ideas = useMemo(() => {
    const opened = new Set([...found.filter((f) => f.opened && f.id).map((f) => f.id!), ...s.pantry.filter((l) => l.opened).map((l) => l.id)]);
    return allRecipes(s).filter((r) => fits(r, s.profile, (id) => ingById(id, s), { time: false })).map((r) => {
    const need = r.ings.filter((x) => { const i = ingById(x.id, s); return i && !isStaple(i); }), ok = need.filter((x) => have.has(x.id));
    return { r, ok, miss: need.filter((x) => !have.has(x.id)), sc: ok.length / Math.max(1, need.length) + ok.length * 0.08 + ok.filter((x) => opened.has(x.id)).length * 0.15 };
  }).filter((x) => x.ok.length > 1 || (x.ok.length === 1 && x.miss.length < 3)).sort((a, b) => b.sc - a.sc).slice(0, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [have, found, s.profile, s.pantry, s.userRecipes]);
  const search = q.length > 1 ? INGREDIENTS.filter((i) => !have.has(i.id) && norm([i.name, ...i.aliases].join(' ')).includes(norm(q))).slice(0, 8) : [];
  return (
    <Full title="Cosa cucino con quello che ho?">
      {img ? <div className="photo" style={{ borderRadius: 34, width: '100%', aspectRatio: '4/3' }}><img src={img} alt="La tua foto" />{busy && <span className="tag big t-lime" style={{ zIndex: 1 }}><Loader2 size={17} className="spin" /> Guardo cosa c’è…</span>}</div>
        : <div className="card sky row"><Pot mood="pensa" size={92} /><span className="grow"><h3>Apri il frigo e scatta</h3><span className="muted sm">Oppure scrivi qui sotto quello che hai: ti dico subito cosa ci esce.</span></span></div>}
      {busy && <p className="muted sm c">L’AI gira sul tuo PC: può volerci anche un minuto.</p>}
      <div className="row g8"><PhotoButton camera onImage={scan} className="btn sm grow"><Camera size={18} /> Scatta foto</PhotoButton><PhotoButton onImage={scan} className="btn ghost sm grow"><ImagePlus size={18} /> Galleria</PhotoButton></div>
      {err && <div className="card peach sm" role="alert">{err}</div>}
      {!ai && <><AiHint />{img && <p className="muted sm">Senza AI non posso leggere la foto, ma puoi indicarmi tu cosa vedi:</p>}</>}
      <Sec e="🧺" title="Cosa c’è">
        <input className="input" placeholder="Aggiungi: zucchine, uova…" aria-label="Aggiungi un alimento" value={q} onChange={(e) => setQ(e.target.value)} />
        {search.length > 0 && <div className="row g6 wrap">{search.map((i) => <button key={i.id} className="chip t-lime" onClick={() => { flip(i.id); setQ(''); }}><Emo e={ingEmoji(i)} size={20} />{i.name} +</button>)}</div>}
        <div className="row g6 wrap">{[...have].map((id) => <button key={id} className="chip t-menta on pop" onClick={() => flip(id)} aria-label={`Togli ${ingById(id, s)?.name}`}><Emo e={ingEmoji(ingById(id, s))} size={20} />{ingById(id, s)?.name} ✕</button>)}{found.filter((f) => !f.id).map((f) => <span className="chip" key={f.name} style={{ opacity: 0.6 }}>{f.name}</span>)}</div>
        {lately.length > 0 && <><span className="muted sm b">Aperti di recente:</span><div className="row g6 wrap">{lately.map((id) => <button key={id} className="chip" onClick={() => flip(id)}><Emo e={ingEmoji(ingById(id, s))} size={20} />{ingById(id, s)?.name} +</button>)}</div></>}
      </Sec>
      {ideas.length > 0 ? <Sec e="💡" title="Potresti fare"><div className="card list" style={{ padding: 5 }}>{ideas.map(({ r, ok, miss }) => <button className="meal" key={r.id} onClick={() => go({ t: 'recipe', id: r.id })}><Photo r={r} className="thumb" /><span className="grow"><h3>{r.name}</h3><Pill e={miss.length ? '✅' : '🎉'} color={miss.length ? 'prato' : 'lime'}>{miss.length ? `hai ${ok.length} su ${ok.length + miss.length}` : 'hai già tutto!'}</Pill>{miss.length > 0 && <span className="muted xs" style={{ display: 'block', marginTop: 4 }}>Manca: {miss.map((x) => ingById(x.id, s)?.name.toLowerCase()).join(', ')}</span>}</span></button>)}</div></Sec>
        : have.size > 0 && <Empty mood="pensa" title="Ci serve ancora qualcosa" text="Aggiungi un altro ingrediente e le idee arrivano." />}
    </Full>
  );
}
