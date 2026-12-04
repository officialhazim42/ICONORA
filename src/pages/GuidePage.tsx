import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../seo/seoConfig';
import { CodeBlock } from '../components/CodeBlock';

const DOC_SECTIONS = [
  { id: 'getting-started', label: 'Getting Started' },
  { id: 'how-to-search', label: 'How to Search' },
  { id: 'how-to-customize', label: 'How to Customize' },
  { id: 'how-to-download', label: 'How to Download' },
  { id: 'how-to-export', label: 'How to Export' },
  { id: 'how-to-collections', label: 'How to Create Collections' },
  { id: 'framework-integration', label: 'Framework Integration' },
  { id: 'svg-usage', label: 'SVG Usage' },
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'license-information', label: 'License Information' },
  { id: 'contributing', label: 'Contributing' },
];

export function GuidePage() {
  const [activeId, setActiveId] = useState('getting-started');

  usePageMeta({
    title: 'Documentation & Guides — Iconora',
    description:
      'Complete documentation for searching 75,000+ icons, customizing vectors, exporting SVG/PNG/ZIP, managing personal collections, and integrating frameworks.',
    canonicalPath: '/guide',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Documentation', path: '/guide' },
    ],
  });

  const scrollTo = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="pb-8 border-b border-slate-200 dark:border-slate-800 space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          Documentation
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
          Everything you need to discover, customize, export, and ship icons responsibly in
          production.
        </p>
      </div>

      <div className="mt-8 grid lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-20 min-w-0 w-full">
          <div className="lg:hidden mb-4">
            <label htmlFor="doc-jump" className="block text-xs font-medium text-slate-500 mb-1.5">
              Jump to topic
            </label>
            <select
              id="doc-jump"
              value={activeId}
              onChange={(e) => scrollTo(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-sm"
            >
              {DOC_SECTIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <nav aria-label="Documentation table of contents" className="hidden lg:block space-y-1">
            {DOC_SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(s.id);
                }}
                className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeId === s.id
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {s.label}
              </a>
            ))}
          </nav>
        </aside>

        <article className="lg:col-span-9 space-y-12 max-w-3xl min-w-0 w-full">
          <section id="getting-started" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold">01. Getting Started</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Iconora requires no account or API key. Open the{' '}
              <Link to="/icons" className="text-blue-600 dark:text-blue-400 hover:underline">
                Global Icon Explorer
              </Link>{' '}
              to browse 75,000+ vectors across 21 open-source collections, or inspect individual sets
              on the{' '}
              <Link to="/collections" className="text-blue-600 dark:text-blue-400 hover:underline">
                Collections Directory
              </Link>
              .
            </p>
          </section>

          <section id="how-to-search" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold">02. How to Search</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Press <kbd className="px-1.5 py-0.5 text-xs font-mono border rounded">Ctrl + K</kbd>{' '}
              (or <kbd className="px-1.5 py-0.5 text-xs font-mono border rounded">Cmd + K</kbd>) from
              any page to open Global Search. Search supports multi-word queries, synonyms (for
              example searching &ldquo;money&rdquo; matches finance and currency icons), fuzzy
              subsequence matching, and filtering by collection, category, and style.
            </p>
          </section>

          <section id="how-to-customize" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold">03. How to Customize</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Open any icon in the{' '}
              <Link to="/playground" className="text-blue-600 dark:text-blue-400 hover:underline">
                Customization Studio
              </Link>{' '}
              or detail drawer. Iconora inspects each icon&rsquo;s native format: stroke icons expose
              stroke width, line cap, and line join; filled/solid icons expose tint color; multi-color
              flags, emojis, and brand logos preserve their authentic palettes while allowing size,
              opacity, rotation, flips, padding, and background adjustments.
            </p>
          </section>

          <section id="how-to-download" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold">04. How to Download</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              From any icon detail drawer or studio, click <strong>Download SVG</strong> for clean
              vector output or choose <strong>PNG (1x, 2x, 3x, 4x)</strong> for crisp raster assets.
            </p>
          </section>

          <section id="how-to-export" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold">05. How to Export</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Enable <strong>Batch Select</strong> in the Explorer to select multiple icons across
              different collections and download a single ZIP archive complete with an automatically
              generated <code className="font-mono text-xs">LICENSE.txt</code> attribution file.
            </p>
          </section>

          <section id="how-to-collections" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold">06. How to Create Collections</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Visit{' '}
              <Link
                to="/my-collections"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                Saved &amp; Personal Collections
              </Link>{' '}
              to create project-specific icon kits, rename sets, export ZIP/JSON backups, or import
              existing JSON collection manifests. Everything is stored locally via IndexedDB.
            </p>
          </section>

          <section id="framework-integration" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold">07. Framework Integration</h2>
            <CodeBlock
              title="React TSX Export Example"
              language="tsx"
              code={`import type { SVGProps } from 'react';

export function SparklesIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    </svg>
  );
}`}
            />
          </section>

          <section id="svg-usage" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold">08. SVG Usage</h2>
            <CodeBlock
              title="HTML & CSS Mask Usage"
              language="html"
              code={`<button type="button" aria-label="Search">
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
  <span>Search</span>
</button>`}
            />
          </section>

          <section id="accessibility" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold">09. Accessibility</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Always attach <code className="font-mono text-xs">aria-hidden=&quot;true&quot;</code>{' '}
              when an icon sits beside visible label text, and provide a clear{' '}
              <code className="font-mono text-xs">aria-label</code> on icon-only interactive buttons.
            </p>
          </section>

          <section id="license-information" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold">10. License Information</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Iconora aggregates open-source icon sets under MIT, ISC, Apache-2.0, CC0-1.0, CC-BY-4.0,
              CC-BY-3.0, and SIL OFL-1.1. Review exact per-collection terms on the{' '}
              <Link to="/legal" className="text-blue-600 dark:text-blue-400 hover:underline">
                Licenses &amp; Legal page
              </Link>
              .
            </p>
          </section>

          <section id="contributing" className="scroll-mt-24 space-y-3 pb-6">
            <h2 className="text-2xl font-bold">11. Contributing</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Iconora uses an extensible collection adapter pipeline. New open-source icon sets can
              be registered in the ingestion script with verified SPDX metadata without modifying UI
              components. Reach out via{' '}
              <a
                href="https://github.com/officialhazim42"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                GitHub (@officialhazim42)
              </a>
              .
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
