import React, { useState, useEffect, useCallback } from 'react';
import { ProgressProvider } from './hooks/useProgress';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Grammar } from './pages/Grammar';
import { Drills } from './pages/Drills';
import { Vocab } from './pages/Vocab';
import { Redemittel } from './pages/Redemittel';
import { Settings } from './pages/Settings';

const VALID_PAGES = new Set(['dashboard', 'grammar', 'drills', 'vocab', 'redemittel', 'settings']);

function parseHash() {
  const raw = (window.location.hash || '').replace(/^#\/?/, '').trim();
  if (!raw) return { page: 'dashboard', param: null };
  const [pageRaw, ...rest] = raw.split('/');
  const page = VALID_PAGES.has(pageRaw) ? pageRaw : 'dashboard';
  const param = rest.length > 0 ? decodeURIComponent(rest.join('/')) : null;
  return { page, param };
}

function AppShell() {
  const [route, setRoute] = useState(parseHash);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((page, param = null) => {
    const targetPage = VALID_PAGES.has(page) ? page : 'dashboard';
    const nextHash = param ? `#/${targetPage}/${encodeURIComponent(param)}` : `#/${targetPage}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute({ page: targetPage, param });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <Layout activePage={route.page} onNavigate={(page) => navigate(page, null)}>
      {route.page === 'dashboard' && <Dashboard onNavigate={navigate} />}
      {route.page === 'grammar' && (
        <Grammar
          selectedLessonId={route.param}
          onSelectLesson={(lessonId) => navigate('grammar', lessonId)}
        />
      )}
      {route.page === 'drills' && (
        <Drills
          initialTab={route.param || 'articles'}
          onTabChange={(tab) => navigate('drills', tab)}
        />
      )}
      {route.page === 'vocab' && (
        <Vocab
          initialDeckId={route.param}
          onSelectDeck={(deckId) => navigate('vocab', deckId)}
        />
      )}
      {route.page === 'redemittel' && <Redemittel />}
      {route.page === 'settings' && <Settings />}
    </Layout>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <AppShell />
    </ProgressProvider>
  );
}
