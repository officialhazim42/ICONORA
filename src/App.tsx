/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LibraryProvider } from './context/LibraryContext';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';

const IconsPage = lazy(() =>
  import('./pages/IconsPage').then((m) => ({ default: m.IconsPage }))
);
const IconDetailPage = lazy(() =>
  import('./pages/IconDetailPage').then((m) => ({ default: m.IconDetailPage }))
);
const CollectionsPage = lazy(() =>
  import('./pages/CollectionsPage').then((m) => ({ default: m.CollectionsPage }))
);
const FlagsPage = lazy(() =>
  import('./pages/FlagsPage').then((m) => ({ default: m.FlagsPage }))
);
const PlaygroundPage = lazy(() =>
  import('./pages/PlaygroundPage').then((m) => ({ default: m.PlaygroundPage }))
);
const MyCollectionsPage = lazy(() =>
  import('./pages/MyCollectionsPage').then((m) => ({ default: m.MyCollectionsPage }))
);
const GuidePage = lazy(() =>
  import('./pages/GuidePage').then((m) => ({ default: m.GuidePage }))
);
const LegalPage = lazy(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage }))
);

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function LegacyIconRedirect() {
  const { name = '' } = useParams<{ name: string }>();
  return <Navigate to={`/icons/lucide/${encodeURIComponent(name)}`} replace />;
}

function PageFallback() {
  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12 space-y-4 animate-pulse">
      <div className="h-8 w-56 rounded-lg bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-96 max-w-full rounded bg-slate-200 dark:bg-slate-800" />
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-slate-200/70 dark:bg-slate-800/60" />
        ))}
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-4">
      <p className="text-xs font-mono text-blue-600 dark:text-blue-400">404</p>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        Page not found
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        The requested route does not exist on Iconora.
      </p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex items-center px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LibraryProvider>
        <BrowserRouter>
          <ScrollToTop />
          <MainLayout>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/icons" element={<IconsPage />} />
                <Route path="/icons/:collection/*" element={<IconDetailPage />} />
                <Route path="/icons/:name" element={<LegacyIconRedirect />} />
                <Route path="/collections" element={<CollectionsPage />} />
                <Route path="/flags" element={<FlagsPage />} />
                <Route path="/playground" element={<PlaygroundPage />} />
                <Route path="/my-collections" element={<MyCollectionsPage />} />
                <Route path="/favorites" element={<Navigate to="/my-collections" replace />} />
                <Route path="/guide" element={<GuidePage />} />
                <Route path="/packages" element={<Navigate to="/guide#framework-integration" replace />} />
                <Route path="/showcase" element={<Navigate to="/collections" replace />} />
                <Route path="/legal" element={<LegalPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </MainLayout>
        </BrowserRouter>
      </LibraryProvider>
    </ThemeProvider>
  );
}
