import { useEffect, useRef, useState } from 'react';
import {
  Code2,
  ExternalLink,
  Github,
  Globe,
  Instagram,
  Layers,
  Mail,
  Terminal,
  User,
  X,
} from 'lucide-react';

const DEVELOPER_AVATAR = '/assets/aistudio/Hazim_Bashir_Dev_c79bc17d.png';

const SKILLS = [
  'React & TypeScript',
  'Next.js & Vite',
  'Tailwind CSS',
  'Node.js & Express',
  'SVG Systems & UI Architecture',
  'Web Accessibility (WCAG)',
  'SEO & Web Performance',
  'Design Systems',
];

const PROJECTS = [
  {
    name: 'Iconora',
    description: 'Open-source SVG icon library, customizer playground, and multi-format export platform.',
    role: 'Creator & Architect',
  },
  {
    name: 'PDFHub',
    description: 'Browser-first PDF utility suite for merging, compressing, and converting documents cleanly.',
    role: 'Designer & Developer',
  },
  {
    name: 'ImageHub',
    description: 'Fast client-side image optimization, resizing, and format conversion web application.',
    role: 'Designer & Developer',
  },
];

export function DeveloperWidget({
  externalModalOpen,
  onExternalModalClose,
}: {
  externalModalOpen?: boolean;
  onExternalModalClose?: () => void;
}) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);

  const isModalVisible = modalOpen || Boolean(externalModalOpen);

  const closeModal = () => {
    setModalOpen(false);
    onExternalModalClose?.();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isModalVisible) {
          closeModal();
        } else if (panelOpen) {
          setPanelOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalVisible, panelOpen]);

  useEffect(() => {
    if (!panelOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (widgetRef.current && !widgetRef.current.contains(e.target as Node)) {
        setPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [panelOpen]);

  return (
    <>
      <div ref={widgetRef} className="fixed bottom-16 left-3 sm:bottom-16 sm:left-4 md:bottom-5 md:left-5 z-40">
        {panelOpen && (
          <div
            role="dialog"
            aria-label="Developer information panel"
            className="mb-3 w-[calc(100vw-2rem)] max-w-xs sm:w-80 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#11151E]/92 backdrop-blur-xl shadow-2xl p-5 text-slate-900 dark:text-slate-100 transition-all duration-200"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-950 shrink-0 border border-blue-500/40 flex items-center justify-center">
                  {!imgError ? (
                    <img
                      src={DEVELOPER_AVATAR}
                      alt="Hazim Bashir Faqeer"
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-sm font-bold text-white tracking-wide">HB</span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                    Designed &amp; Developed by
                  </p>
                  <p className="text-sm font-bold tracking-tight text-slate-900 dark:text-white truncate">
                    HAZIM BASHIR FAQEER
                  </p>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                    @officialhazim42
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                aria-label="Close developer panel"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-3.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              &ldquo;Building useful digital experiences and making technology accessible to everyone.&rdquo;
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <a
                href="https://officialhazim42.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>Portfolio</span>
              </a>
              <a
                href="https://github.com/officialhazim42"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                <Github className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300 shrink-0" />
                <span>GitHub</span>
              </a>
              <a
                href="https://instagram.com/officialhazim42"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                <Instagram className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>Instagram</span>
              </a>
              <a
                href="mailto:hazimbashir.dev@gmail.com"
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Email</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                setPanelOpen(false);
                setModalOpen(true);
              }}
              className="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-blue-600 dark:hover:bg-blue-500 hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5" />
              <span>About Developer</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setPanelOpen((prev) => !prev)}
          aria-expanded={panelOpen}
          aria-label="Toggle About Developer information"
          className="group relative w-10 h-10 md:w-12 md:h-12 rounded-full bg-slate-950 text-white shadow-lg hover:shadow-blue-500/35 border border-blue-500/50 flex items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="absolute -inset-1 rounded-full bg-blue-500/25 blur-md opacity-70 group-hover:opacity-100 transition-opacity pointer-events-none"
          />
          {!imgError ? (
            <img
              src={DEVELOPER_AVATAR}
              alt="Hazim Bashir Dev"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="relative w-full h-full rounded-full object-cover"
            />
          ) : (
            <Code2 className="relative w-5 h-5" />
          )}
        </button>
      </div>

      {isModalVisible && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-developer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-slate-900 dark:text-slate-100 shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#11151E]/95 backdrop-blur-md">
              <div>
                <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                  Designed &amp; Developed by
                </p>
                <h2 id="about-developer-title" className="text-lg font-bold tracking-tight">
                  Hazim Bashir (HAZIM BASHIR FAQEER)
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close developer modal"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-slate-950 border border-blue-500/40 shrink-0 flex items-center justify-center">
                  {!imgError ? (
                    <img
                      src={DEVELOPER_AVATAR}
                      alt="Hazim Bashir Faqeer portrait"
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xl font-bold text-white">HB</span>
                  )}
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-medium text-slate-700 dark:text-slate-200">
                      @officialhazim42
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Full-Stack Web Developer &amp; UI Architect</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Building useful digital experiences and making technology accessible to everyone.
                    Focused on fast, privacy-respecting developer tools, clean design systems, and
                    accessible open-source software.
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                  <Terminal className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>Skills &amp; Interests</span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  {SKILLS.map((skill) => (
                    <div
                      key={skill}
                      className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 font-medium"
                    >
                      {skill}
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                  <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>Featured Web Platforms</span>
                </h3>
                <div className="grid sm:grid-cols-3 gap-3">
                  {PROJECTS.map((project) => (
                    <div
                      key={project.name}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-1.5"
                    >
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {project.name}
                      </div>
                      <div className="text-[11px] text-blue-600 dark:text-blue-400 font-medium">
                        {project.role}
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {project.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                  Connect &amp; Contact
                </h3>
                <div className="grid sm:grid-cols-2 gap-3 text-sm">
                  <a
                    href="https://officialhazim42.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span className="font-medium">Portfolio Website</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </a>
                  <a
                    href="https://github.com/officialhazim42"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Github className="w-4 h-4 text-slate-700 dark:text-slate-200" />
                      <span className="font-medium">GitHub (@officialhazim42)</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </a>
                  <a
                    href="https://instagram.com/officialhazim42"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Instagram className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      <span className="font-medium">Instagram (@officialhazim42)</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </a>
                  <a
                    href="mailto:hazimbashir.dev@gmail.com"
                    className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Mail className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span className="font-medium truncate">hazimbashir.dev@gmail.com</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
