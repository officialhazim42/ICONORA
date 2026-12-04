import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Search } from 'lucide-react';
import { usePageMeta } from '../seo/seoConfig';
import { useLibrary } from '../context/LibraryContext';
import { IconRenderer } from '../components/IconRenderer';

export function CollectionsPage() {
  const { registry } = useLibrary();
  const [query, setQuery] = useState('');
  const [styleFilter, setStyleFilter] = useState('All');

  usePageMeta({
    title: `Open-Source Icon Collections (${registry?.collections.length || 21}) — Iconora`,
    description:
      'Explore all 21 integrated open-source icon collections including Lucide, Tabler, Heroicons, Phosphor, Material Symbols, Font Awesome, Simple Icons, Devicon, Flags, and Crypto.',
    canonicalPath: '/collections',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Collections', path: '/collections' },
    ],
  });

  const filtered = useMemo(() => {
    if (!registry) return [];
    const q = query.trim().toLowerCase();
    return registry.collections.filter((col) => {
      const matchesStyle = styleFilter === 'All' || col.styles.includes(styleFilter as never);
      const matchesQuery =
        !q ||
        col.name.toLowerCase().includes(q) ||
        col.description.toLowerCase().includes(q) ||
        col.licenseSpdx.toLowerCase().includes(q) ||
        col.author.toLowerCase().includes(q);
      return matchesStyle && matchesQuery;
    });
  }, [registry, query, styleFilter]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Global Icon Collections
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {registry?.totalIcons.toLocaleString() || '75,038'} verified open-source icons across{' '}
            {registry?.collections.length || 21} collections, each preserving original authorship and
            licensing.
          </p>
        </div>

        <Link
          to="/legal#third-party"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
        >
          <span>Full License Registry</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter collections by name, author, or license..."
            aria-label="Filter icon collections"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', 'Outline', 'Filled', 'Solid', 'Duotone', 'Brand', 'Colored'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStyleFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                styleFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-[#11151E] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((col) => (
          <div
            key={col.id}
            className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] flex flex-col justify-between gap-5"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">{col.name}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    By {col.author} · {col.licenseSpdx}
                  </p>
                </div>
                <span className="text-sm font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
                  {col.count.toLocaleString()}
                </span>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {col.description}
              </p>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Styles: {col.styles.join(' · ')}
              </p>
            </div>

            <div className="grid grid-cols-6 gap-2">
              {col.samples.slice(0, 6).map((sample) => (
                <Link
                  key={sample.name}
                  to={`/icons/${encodeURIComponent(col.id)}/${encodeURIComponent(sample.name)}`}
                  title={sample.name}
                  className="aspect-square rounded-xl border border-slate-200/80 dark:border-slate-800 bg-[#FAFAFB] dark:bg-[#0B0E15] hover:border-blue-500/60 flex items-center justify-center text-slate-800 dark:text-slate-100"
                >
                  <IconRenderer
                    svgData={{ body: sample.body, width: sample.width, height: sample.height }}
                    renderMode={sample.renderMode}
                    size={20}
                  />
                </Link>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <a
                href={col.licenseUrl || col.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                <span>License ({col.licenseSpdx})</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <Link
                to={`/icons?collection=${encodeURIComponent(col.id)}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <span>Browse Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
