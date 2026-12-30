import { App as Cap } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { isNative, Native } from './lib/native';
import { refreshObserved } from './lib/observed';
import { currentWeek, syncDay, thisWeek, useStore } from './lib/store';
import { checkUpdate, type Release } from './lib/update';
import { today } from './lib/dates';
import { back, go, home, useUI, type Tab, type View } from './ui/kit';
import { Emo } from './ui/emo';
import { buzz } from './ui/fx';
import { Home, Surprise, UseUp } from './screens/Home';
import { Week } from './screens/Week';
import { Shop } from './screens/Shop';
import { Recipes } from './screens/Recipes';
import { AddTo, Cook, Pick, RecipeView, Swap } from './screens/RecipeView';
import { CreateMenu, Edit, Fridge, Import, shrink } from './screens/Create';
import { Ai, Credits, Profile, Update } from './screens/Settings';
import { Compare, Price, Verify } from './screens/Prices';
import { Wizard } from './screens/Wizard';

function Screen({ v }: { v: View }) {
  switch (v.t) {
    case 'recipe': return <RecipeView id={v.id} slot={v.slot} />;
    case 'cook': return <Cook id={v.id} slot={v.slot} />;
    case 'create': return <CreateMenu />;
    case 'import': return <Import text={v.text} />;
    case 'fridge': return <Fridge image={v.image} />;
    case 'surprise': return <Surprise />;
    case 'edit': return <Edit draft={v.draft} id={v.id} />;
    case 'swap': return <Swap slot={v.slot} />;
    case 'addto': return <AddTo recipeId={v.recipeId} />;
    case 'pick': return <Pick date={v.date} meal={v.meal} />;
    case 'price': return <Price id={v.id} />;
    case 'verify': return <Verify week={v.week} />;
    case 'compare': return <Compare week={v.week} />;
    case 'use': return <UseUp id={v.id} />;
    case 'profile': return <Profile />;
    case 'wizard': return <div className="full"><Wizard onDone={() => home('week')} /></div>;
    case 'ai': return <Ai />;
    case 'credits': return <Credits />;
    case 'update': return <Update />;
  }
}
const TABS: [Tab, string, string][] = [['home', 'Oggi', '🏡'], ['week', 'Settimana', '📅'], ['shop', 'Spesa', '🛒'], ['recipes', 'Ricette', '📖']];

export function App() {
  const { ready, onboarded, profile, plans, updateSeen } = useStore();
  const { tab, stack, closing, toast, week } = useUI();
  const [rel, setRel] = useState<Release | null>(null);

  useEffect(() => { if (ready && !week) useUI.setState({ week: plans[thisWeek()]?.slots.some((x) => x.date >= today()) ? thisWeek() : currentWeek(profile) }); }, [ready, week, plans, profile]);
  useEffect(() => {
    if (!ready) return;
    // la app può restare aperta per giorni: si rimette in pari ogni volta che torna in primo piano
    const sync = () => { if (document.hidden) return; syncDay(); if (useUI.getState().week < thisWeek()) useUI.setState({ week: '' }); };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [ready]);
  useEffect(() => {
    if (!ready) return;
    void SplashScreen.hide().catch(() => {});
    if (!isNative) return;
    void StatusBar.setStyle({ style: Style.Light }).catch(() => {});
    refreshObserved().catch(() => {});
    checkUpdate().then(setRel).catch(() => {});
    const b = Cap.addListener('backButton', () => { const u = useUI.getState(); if (u.stack.length > (u.closing ? 1 : 0)) back(); else if (u.tab !== 'home') home('home'); else void Cap.minimizeApp(); });
    return () => { void b.then((x) => x.remove()); };
  }, [ready]);
  useEffect(() => {
    if (!ready || !onboarded || !isNative) return;
    const take = async () => { const x = await Native.getShared(); if (x.image) go({ t: 'fridge', image: await shrink(x.image) }); else if (x.text) go({ t: 'import', text: x.text }); };
    void take().catch(() => {});
    const h = Native.addListener('shared', () => void take().catch(() => {}));
    return () => { void h.then((x) => x.remove()); };
  }, [ready, onboarded]);

  if (!ready) return null;
  if (!onboarded) return <Wizard onDone={() => {}} />;
  const w = week || thisWeek();
  return (
    <div className="app">
      {tab === 'home' ? <Home /> : tab === 'week' ? <Week week={w} key={w} /> : tab === 'shop' ? <Shop week={w} key={w} /> : <Recipes />}
      <nav className="nav" aria-label="Principale">
        {[...TABS.slice(0, 2), null, ...TABS.slice(2)].map((t) => t
          ? <button key={t[0]} className={tab === t[0] ? 'on' : ''} aria-current={tab === t[0] ? 'page' : undefined} onClick={() => { buzz(); home(t[0]); }}><Emo e={t[2]} size={27} />{t[1]}</button>
          : <button key="+" className="plus" onClick={() => { buzz(); go({ t: 'create' }); }}><span><Plus size={26} strokeWidth={3.4} /></span>Crea</button>)}
      </nav>
      {rel && rel.version !== updateSeen && !stack.length && <div className="card dark row" style={{ position: 'absolute', left: 14, right: 14, bottom: 'calc(104px + var(--sab))', zIndex: 6 }}><Emo e="🎁" size={34} className="wob" /><button className="grow" onClick={() => go({ t: 'update' })}><b>È uscita la versione {rel.version}</b><br /><span className="sm" style={{ opacity: 0.8 }}>Tocca per aggiornare</span></button><button className="link" style={{ color: 'var(--lime)' }} onClick={() => useStore.setState({ updateSeen: rel.version })}>Più tardi</button></div>}
      {stack.map((v, i) => <div className={`layer ${closing && i === stack.length - 1 ? 'out' : ''}`} key={i + v.t + ('id' in v ? v.id : '')}><Screen v={v} /></div>)}
      {toast && <div className="toast" role="status" key={toast.k}><Emo e={toast.e} size={26} />{toast.m}</div>}
    </div>
  );
}
