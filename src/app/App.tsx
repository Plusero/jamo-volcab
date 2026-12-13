import { lazy, Suspense, useEffect, useRef } from 'react';
import { HashRouter, matchPath, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './AppContext';
import { ErrorBoundary } from './ErrorBoundary';
import { UpdatePrompt } from './UpdatePrompt';
import { TodayPage } from '../features/today/TodayPage';

const StudyPage = lazy(() => import('../features/study/StudyPage').then((m) => ({ default: m.StudyPage })));
const LibraryPage = lazy(() => import('../features/library/LibraryPage').then((m) => ({ default: m.LibraryPage })));
const WordDetailPage = lazy(() => import('../features/word-detail/WordDetailPage').then((m) => ({ default: m.WordDetailPage })));
const StatisticsPage = lazy(() => import('../features/statistics/StatisticsPage').then((m) => ({ default: m.StatisticsPage })));
const SettingsPage = lazy(() => import('../features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })));

const TABS = [
  { to: '/', label: 'today' },
  { to: '/library', label: 'library' },
  { to: '/stats', label: 'stats' },
  { to: '/settings', label: 'settings' },
] as const;

function PageContent() {
  const { pathname } = useLocation();
  const { vocab, t } = useApp();
  const main = useRef<HTMLElement>(null);
  const word = matchPath('/word/:senseId', pathname);
  const sense = word && vocab.senseById.get(word.params.senseId!);
  const lexeme = sense && vocab.lexemeById.get(sense.lexemeId);
  const tab = TABS.find((x) => x.to === pathname);
  const title = lexeme ? t.nav.wordDetail(lexeme.lemma)
    : tab ? t.nav[tab.label] : (pathname === '/study' ? t.nav.study : t.common.notFound);

  useEffect(() => {
    document.title = `${title} | Dutch Vocab`;
  }, [title]);

  useEffect(() => {
    main.current!.focus();
  }, [pathname]);

  return (
    <main ref={main} id="main-content" className="app-main" tabIndex={-1} aria-label={title}>
      <Routes>
        <Route path="/" element={<TodayPage />} />
        <Route path="/study" element={<StudyPage />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/word/:senseId" element={<WordDetailPage />} />
        <Route path="/stats" element={<StatisticsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<h1>{t.common.notFound}</h1>} />
      </Routes>
    </main>
  );
}

function PageLoading() {
  const { t } = useApp();
  return <main className="app-main"><div className="loading">{t.common.loading}</div></main>;
}

function TabBar() {
  const { t } = useApp();
  return (
    <nav className="tabbar" aria-label={t.nav.label}>
      {TABS.map((tab) => (
        <NavLink key={tab.to} to={tab.to} end className="tab">{t.nav[tab.label]}</NavLink>
      ))}
    </nav>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <HashRouter>
          <div className="app">
            <Suspense fallback={<PageLoading />}>
              <PageContent />
            </Suspense>
            <TabBar />
            <UpdatePrompt />
          </div>
        </HashRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
