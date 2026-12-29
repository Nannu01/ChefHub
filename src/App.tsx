import { App as Cap } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { BookOpen, CalendarDays, House, Plus, ShoppingBasket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { isNative, Native } from './lib/native';
import { refreshObserved } from './lib/observed';
import { currentWeek, thisWeek, useStore } from './lib/store';
import { checkUpdate, type Release } from './lib/update';
import { today } from './lib/dates';
import { back, go, home, useUI, type Tab, type View } from './ui/kit';
import { Home } from './screens/Home';
import { Week } from './screens/Week';
import { Shop } from './screens/Shop';
import { Recipes } from './screens/Recipes';
import { AddTo, Cook, Pick, RecipeView, Swap } from './screens/RecipeView';
import { CreateMenu, Edit, Fridge, Import, shrink } from './screens/Create';
import { Ai, Compare, Credits, LotSheet, Price, Profile, Update } from './screens/Settings';
import { Wizard } from './screens/Wizard';

function Screen({ v }: { v: View }) {
  switch (v.t) {
    case 'recipe': return <RecipeView id={v.id} slot={v.slot} />;
    case 'cook': return <Cook id={v.id} slot={v.slot} />;
    case 'create': return <CreateMenu />;
    case 'import': return <Import text={v.text} />;
    case 'fridge': return <Fridge image={v.image} />;
    case 'edit': return <Edit draft={v.draft} id={v.id} />;
    case 'swap': return <Swap slot={v.slot} />;
    case 'addto': return <AddTo recipeId={v.recipeId} />;
    case 'pick': return <Pick date={v.date} meal={v.meal} />;
    case 'price': return <Price id={v.id} />;
    case 'compare': return <Compare week={v.week} />;
    case 'lot': return <LotSheet uid={v.uid} />;
    case 'profile': return <Profile />;
    case 'wizard': return <div className="full"><Wizard onDone={() => home('week')} /></div>;
    case 'ai': return <Ai />;
    case 'credits': return <Credits />;
    case 'update': return <Update />;
  }
}
const TABS: [Tab, string, typeof House][] = [['home', 'Oggi', House], ['week', 'Settimana', CalendarDays], ['shop', 'Spesa', ShoppingBasket], ['recipes', 'Ricette', BookOpen]];

export function App() {
  const { ready, onboarded, profile, plans, updateSeen } = useStore();
  const { tab, stack, toast, week } = useUI();
  const [rel, setRel] = useState<Release | null>(null);

  useEffect(() => { if (ready && !week) useUI.setState({ week: plans[thisWeek()]?.slots.some((x) => x.date >= today()) ? thisWeek() : currentWeek(profile) }); }, [ready, week, plans, profile]);
  useEffect(() => {
    if (!ready) return;
    void SplashScreen.hide().catch(() => {});
    if (!isNative) return;
    void StatusBar.setStyle({ style: Style.Light }).catch(() => {});
    refreshObserved().catch(() => {});
    checkUpdate().then(setRel).catch(() => {});
    const b = Cap.addListener('backButton', () => { const u = useUI.getState(); if (u.stack.length) back(); else if (u.tab !== 'home') home('home'); else void Cap.minimizeApp(); });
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
      {tab === 'home' ? <Home /> : tab === 'week' ? <Week week={w} key={w} /> : tab === 'shop' ? <Shop week={w} /> : <Recipes />}
      <nav className="nav" aria-label="Principale">
        {[...TABS.slice(0, 2), null, ...TABS.slice(2)].map((t) => t
          ? <button key={t[0]} className={tab === t[0] ? 'on' : ''} aria-current={tab === t[0] ? 'page' : undefined} onClick={() => home(t[0])}>{((I) => <I size={22} strokeWidth={tab === t[0] ? 2.6 : 2} />)(t[2])}{t[1]}</button>
          : <button key="+" className="plus" onClick={() => go({ t: 'create' })}><span><Plus size={23} strokeWidth={2.8} /></span>Crea</button>)}
      </nav>
      {rel && rel.version !== updateSeen && !stack.length && <div className="card dark row" style={{ position: 'absolute', left: 14, right: 14, bottom: 'calc(88px + var(--sab))', zIndex: 6 }}><span style={{ fontSize: 24 }}>🎁</span><button className="grow" onClick={() => go({ t: 'update' })}><b>È uscita la versione {rel.version}</b><br /><span className="sm" style={{ opacity: 0.8 }}>Tocca per aggiornare</span></button><button className="link" style={{ color: 'var(--lime)' }} onClick={() => useStore.setState({ updateSeen: rel.version })}>Più tardi</button></div>}
      {stack.map((v, i) => <Screen v={v} key={i + v.t} />)}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
