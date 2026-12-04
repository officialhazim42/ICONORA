import { ExternalLink } from 'lucide-react';
import { usePageMeta } from '../seo/seoConfig';
import { useLibrary } from '../context/LibraryContext';

export function LegalPage() {
  const { registry } = useLibrary();

  usePageMeta({
    title: 'Licenses, Attribution, Privacy & Terms — Iconora',
    description:
      'Complete third-party open-source icon collection licenses, copyright attributions, privacy policy, and terms of use for Iconora.',
    canonicalPath: '/legal',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Licenses & Legal', path: '/legal' },
    ],
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      <div className="pb-6 border-b border-slate-200 dark:border-slate-800 space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          Legal, Licensing &amp; Transparency
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Open-source attribution, third-party collection credits, privacy commitments, and terms
          of use.
        </p>
      </div>

      <section id="about" className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">About Iconora</h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Iconora is an independent open-source icon discovery, customization, and export web
          application designed and developed by Hazim Bashir Faqeer. Iconora does not claim
          authorship or ownership over third-party icon collections indexed in the platform.
        </p>
      </section>

      <section id="third-party" className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Third-Party Licenses &amp; Open-Source Credits
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Every icon in Iconora links back to its source collection and preserves required license
          notices (including CC-BY attribution requirements for Font Awesome Free and Game Icons).
        </p>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E]">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 font-semibold">Collection</th>
                <th className="py-3 px-4 font-semibold">Author</th>
                <th className="py-3 px-4 font-semibold text-right">Icons</th>
                <th className="py-3 px-4 font-semibold">License</th>
                <th className="py-3 px-4 font-semibold text-right">Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
              {registry?.collections.map((col) => (
                <tr key={col.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                    {col.name}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{col.author}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {col.count.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-blue-600 dark:text-blue-400">
                    {col.licenseSpdx}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {(col.licenseUrl || col.sourceUrl) && (
                      <a
                        href={col.licenseUrl || col.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        <span>Source</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="privacy" className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Privacy Policy</h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Iconora operates completely client-side in your browser. Your favorites, personal
          collections, search history, and theme preferences are saved locally in IndexedDB and
          localStorage. We do not collect user accounts, personal profiles, or tracking cookies.
        </p>
      </section>

      <section id="terms" className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Terms of Use</h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Iconora is provided &ldquo;as is&rdquo; without warranty of any kind. Users are
          responsible for complying with the specific license terms (such as attribution for CC-BY
          4.0 / CC-BY 3.0 collections or trademark rules for brand logos) when shipping icons in
          commercial or open-source software.
        </p>
      </section>
    </div>
  );
}
