import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  Download,
  FolderHeart,
  Github,
  Grid,
  Heart,
  Menu,
  Moon,
  Search,
  Sliders,
  Sun,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLibrary } from '../context/LibraryContext';
import { IconoraLogo } from '../components/IconoraLogo';
import { DeveloperWidget } from '../components/DeveloperWidget';
import { GlobalSearchModal } from '../components/GlobalSearchModal';
import { CollectionPickerModal } from '../components/CollectionPickerModal';
import { ShareButton } from '../components/ShareButton';
import { InstallAppModal } from '../components/InstallAppModal';
import { usePwaInstall } from '../pwa/usePwaInstall';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const { favorites, personalCollections, registry, setSearchModalOpen } = useLibrary();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [devModalOpen, setDevModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const { canShowInstall, hasNativePrompt, platform, triggerInstall } = usePwaInstall();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
      isActive
        ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400'
        : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-slate-900 dark:hover:text-white'
    }`;

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#FAFAFB] dark:bg-[#090B10] text-slate-900 dark:text-slate-100 transition-colors duration-200 pb-14 md:pb-0">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#FAFAFB]/92 dark:bg-[#090B10]/92 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 lg:gap-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:rounded-lg"
            aria-label="Iconora Home"
          >
            <IconoraLogo size={28} />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Iconora
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-3 lg:gap-6">
            <NavLink to="/icons" className={navLinkClass}>
              Icons
            </NavLink>
            <NavLink to="/collections" className={navLinkClass}>
              Collections
            </NavLink>
            <NavLink to="/flags" className={navLinkClass}>
              Flags
            </NavLink>
            <NavLink to="/playground" className={navLinkClass}>
              Studio
            </NavLink>
            <NavLink to="/my-collections" className={navLinkClass}>
              Saved
            </NavLink>
            <NavLink to="/guide" className={navLinkClass}>
              Docs
            </NavLink>
            <NavLink to="/legal" className={navLinkClass}>
              Licenses
            </NavLink>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              aria-label="Open global icon search (Ctrl+K)"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Search className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Search</span>
              <span className="hidden lg:inline font-mono text-[11px] text-slate-400 ml-1">⌘K</span>
            </button>

            <Link
              to="/my-collections"
              aria-label={`Saved icons (${favorites.length})`}
              className="relative hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors shrink-0"
            >
              <Heart className="w-4 h-4" />
              {favorites.length > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-mono tabular-nums flex items-center justify-center leading-none">
                  {favorites.length > 99 ? '99+' : favorites.length}
                </span>
              )}
            </Link>

            <a
              href="https://github.com/officialhazim42"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="hidden lg:inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors shrink-0"
            >
              <Github className="w-4 h-4" />
            </a>

            {canShowInstall && (
              <button
                type="button"
                onClick={() => setInstallModalOpen(true)}
                aria-label="Install Iconora app"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Install App</span>
              </button>
            )}

            <ShareButton compact />

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle mobile menu"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer shrink-0"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F131C] px-4 py-4 space-y-3">
            <nav aria-label="Mobile menu" className="grid grid-cols-2 gap-2">
              <Link
                to="/icons"
                className="px-3 py-2.5 rounded-lg text-sm font-medium bg-slate-50 dark:bg-slate-900/70"
              >
                Explore Icons
              </Link>
              <Link
                to="/collections"
                className="px-3 py-2.5 rounded-lg text-sm font-medium bg-slate-50 dark:bg-slate-900/70"
              >
                Collections ({registry?.collections.length || 21})
              </Link>
              <Link
                to="/flags"
                className="px-3 py-2.5 rounded-lg text-sm font-medium bg-slate-50 dark:bg-slate-900/70"
              >
                Global Flags
              </Link>
              <Link
                to="/playground"
                className="px-3 py-2.5 rounded-lg text-sm font-medium bg-slate-50 dark:bg-slate-900/70"
              >
                Customization Studio
              </Link>
              <Link
                to="/my-collections"
                className="px-3 py-2.5 rounded-lg text-sm font-medium bg-slate-50 dark:bg-slate-900/70"
              >
                Saved ({favorites.length} · {personalCollections.length} sets)
              </Link>
              <Link
                to="/guide"
                className="px-3 py-2.5 rounded-lg text-sm font-medium bg-slate-50 dark:bg-slate-900/70"
              >
                Documentation
              </Link>
              <Link
                to="/legal"
                className="px-3 py-2.5 rounded-lg text-sm font-medium bg-slate-50 dark:bg-slate-900/70"
              >
                Licenses &amp; Legal
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setDevModalOpen(true);
                }}
                className="px-3 py-2.5 rounded-lg text-left text-sm font-medium bg-slate-50 dark:bg-slate-900/70 cursor-pointer"
              >
                About Developer
              </button>
              <a
                href="https://github.com/officialhazim42"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2.5 rounded-lg text-sm font-medium bg-slate-50 dark:bg-slate-900/70 flex items-center gap-2"
              >
                <Github className="w-4 h-4" />
                <span>GitHub</span>
              </a>
              {canShowInstall && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setInstallModalOpen(true);
                  }}
                  className="col-span-2 px-3 py-2.5 rounded-lg text-sm font-semibold bg-blue-600 text-white flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Install Iconora App</span>
                </button>
              )}
            </nav>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1 min-w-0 w-full">
        {children}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C0F16]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <IconoraLogo size={26} />
              <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Iconora
              </span>
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
              Global multi-collection SVG icon discovery, customization, and export platform
              spanning {registry?.totalIcons.toLocaleString() || '75,000+'} icons from{' '}
              {registry?.collections.length || 21} open-source libraries.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500">
              All third-party collections retain their respective open-source copyrights and
              licenses.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-white">Discover</h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/icons" className="hover:text-slate-900 dark:hover:text-white">
                  Icon Explorer
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-slate-900 dark:hover:text-white">
                  All Collections
                </Link>
              </li>
              <li>
                <Link to="/flags" className="hover:text-slate-900 dark:hover:text-white">
                  Global Flags
                </Link>
              </li>
              <li>
                <Link to="/playground" className="hover:text-slate-900 dark:hover:text-white">
                  Customization Studio
                </Link>
              </li>
              <li>
                <Link to="/my-collections" className="hover:text-slate-900 dark:hover:text-white">
                  Personal Collections
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-white">
              Docs &amp; Transparency
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/guide" className="hover:text-slate-900 dark:hover:text-white">
                  Documentation
                </Link>
              </li>
              <li>
                <Link to="/legal#third-party" className="hover:text-slate-900 dark:hover:text-white">
                  Third-Party Licenses
                </Link>
              </li>
              <li>
                <Link to="/legal#privacy" className="hover:text-slate-900 dark:hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/legal#terms" className="hover:text-slate-900 dark:hover:text-white">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-white">Developer</h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a
                  href="https://officialhazim42.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  Portfolio
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/officialhazim42"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  GitHub (@officialhazim42)
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com/officialhazim42"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  Instagram
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setDevModalOpen(true)}
                  className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  About Developer
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800/80">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <p>© {new Date().getFullYear()} Iconora. Platform built for open-source discovery.</p>
            <p>
              Designed &amp; Developed by{' '}
              <button
                type="button"
                onClick={() => setDevModalOpen(true)}
                className="font-medium text-slate-800 dark:text-slate-200 hover:underline cursor-pointer"
              >
                Hazim Bashir Faqeer
              </button>
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 min-h-[3.5rem] pb-[env(safe-area-inset-bottom)] border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1018]/95 backdrop-blur-md grid grid-cols-5"
      >
        <Link
          to="/icons"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            location.pathname.startsWith('/icons')
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Explore</span>
        </Link>
        <Link
          to="/collections"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            location.pathname === '/collections'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Grid className="w-4 h-4" />
          <span>Sets</span>
        </Link>
        <button
          type="button"
          onClick={() => setSearchModalOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-400 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span>Search</span>
        </button>
        <Link
          to="/playground"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            location.pathname === '/playground'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Studio</span>
        </Link>
        <Link
          to="/my-collections"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            location.pathname === '/my-collections'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <FolderHeart className="w-4 h-4" />
          <span>Saved</span>
        </Link>
      </nav>

      <GlobalSearchModal />
      <CollectionPickerModal />
      <InstallAppModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        hasNativePrompt={hasNativePrompt}
        platform={platform}
        onInstall={triggerInstall}
      />
      <DeveloperWidget
        externalModalOpen={devModalOpen}
        onExternalModalClose={() => setDevModalOpen(false)}
      />
    </div>
  );
}
