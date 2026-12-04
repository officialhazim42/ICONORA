import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { IconRecord } from '../types/icon';
import { getIconRecordById } from '../services/iconEngine';
import { usePageMeta } from '../seo/seoConfig';
import { useLibrary } from '../context/LibraryContext';
import { IconDetailContent } from '../components/IconDetailContent';

export function IconDetailPage() {
  const { collection = '', '*': wildcardName = '', name: paramName = '' } = useParams<{
    collection: string;
    name?: string;
    '*'?: string;
  }>();
  const resolvedName = wildcardName || paramName;
  const navigate = useNavigate();
  const { collectionsById, addRecentIcon, ensureIndexLoaded } = useLibrary();

  const [icon, setIcon] = useState<IconRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const colId = decodeURIComponent(collection);
  const iconName = decodeURIComponent(resolvedName);
  const colInfo = collectionsById[colId];

  usePageMeta({
    title: icon
      ? `${icon.name} (${colInfo?.name || icon.collectionId}) — Iconora`
      : 'Icon Details — Iconora',
    description: icon
      ? `Customize, copy SVG/React/HTML/CSS, or export PNG for the "${icon.name}" icon from ${colInfo?.name || icon.collectionId} (${colInfo?.licenseSpdx || 'Open Source'}).`
      : 'Explore 75,000+ open-source SVG icons across 21 collections on Iconora.',
    canonicalPath: `/icons/${encodeURIComponent(colId)}/${encodeURIComponent(iconName)}`,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Icon Explorer', path: '/icons' },
      { name: colInfo?.name || colId, path: `/icons?collection=${encodeURIComponent(colId)}` },
      { name: iconName, path: `/icons/${encodeURIComponent(colId)}/${encodeURIComponent(iconName)}` },
    ],
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    ensureIndexLoaded()
      .then(() => getIconRecordById(`${colId}:${iconName}`))
      .then((rec) => {
        if (cancelled) return;
        setIcon(rec || null);
        setLoading(false);
        if (rec) addRecentIcon(rec.id);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [colId, iconName, ensureIndexLoaded, addRecentIcon]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-6 animate-pulse">
        <div className="h-6 w-64 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-96 rounded-2xl bg-slate-200/70 dark:bg-slate-800/60" />
      </div>
    );
  }

  if (!icon) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Icon &ldquo;{iconName}&rdquo; not found in {colId}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Try searching across all 21 collections in the Icon Explorer.
        </p>
        <Link
          to="/icons"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Explorer</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-slate-900 dark:hover:text-white">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/icons" className="hover:text-slate-900 dark:hover:text-white">
          Explorer
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/icons?collection=${encodeURIComponent(icon.collectionId)}`}
          className="hover:text-slate-900 dark:hover:text-white"
        >
          {colInfo?.name || icon.collectionId}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-mono text-slate-800 dark:text-slate-200">{icon.name}</span>
      </nav>

      <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E]">
        <IconDetailContent
          icon={icon}
          showDedicatedLink={false}
          onSelectIcon={(next) =>
            navigate(`/icons/${encodeURIComponent(next.collectionId)}/${encodeURIComponent(next.name)}`)
          }
        />
      </div>
    </div>
  );
}
