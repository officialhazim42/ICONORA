import { useEffect } from 'react';

export const SITE_SEO = {
  siteUrl: 'https://iconora.surge.sh',
  siteName: 'Iconora',
  tagline: 'Beautiful Icons. Limitless Creativity.',
  defaultTitle: 'Iconora — Global Multi-Collection SVG Icon Discovery Platform',
  defaultDescription:
    'Search, preview, customize, and export 75,000+ open-source SVG icons across 21 collections including Lucide, Tabler, Heroicons, Phosphor, Material Symbols, and more.',
  defaultImage: 'https://iconora.surge.sh/og-image.png',
  developerName: 'Hazim Bashir Faqeer',
  developerHandle: '@officialhazim42',
  developerPortfolio: 'https://officialhazim42.vercel.app/',
  developerGithub: 'https://github.com/officialhazim42',
  twitterCard: 'summary_large_image',
};

interface PageMetaInput {
  title: string;
  description: string;
  keywords?: string;
  canonicalPath?: string;
  breadcrumbs?: Array<{ name: string; path: string }>;
}

export function usePageMeta({ title, description, keywords, canonicalPath, breadcrumbs }: PageMetaInput) {
  useEffect(() => {
    document.title = title;

    const setMeta = (
      selector: string,
      content: string,
      attr: 'name' | 'property' = 'name',
      key = ''
    ) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const path = canonicalPath ?? window.location.pathname;
    const origin = SITE_SEO.siteUrl;
    const canonicalUrl = `${origin}${path === '/' ? '/' : path}`;

    setMeta('meta[name="description"]', description, 'name', 'description');
    if (keywords) {
      setMeta('meta[name="keywords"]', keywords, 'name', 'keywords');
    }
    setMeta('meta[property="og:title"]', title, 'property', 'og:title');
    setMeta('meta[property="og:description"]', description, 'property', 'og:description');
    setMeta('meta[property="og:site_name"]', SITE_SEO.siteName, 'property', 'og:site_name');
    setMeta('meta[property="og:url"]', canonicalUrl, 'property', 'og:url');
    setMeta('meta[property="og:image"]', SITE_SEO.defaultImage, 'property', 'og:image');
    setMeta('meta[property="og:locale"]', 'en_US', 'property', 'og:locale');
    setMeta('meta[name="twitter:title"]', title, 'name', 'twitter:title');
    setMeta('meta[name="twitter:description"]', description, 'name', 'twitter:description');
    setMeta('meta[name="twitter:image"]', SITE_SEO.defaultImage, 'name', 'twitter:image');

    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonicalUrl;

    // Update dynamic WebPage + BreadcrumbList JSON-LD
    const ldId = 'iconora-dynamic-ld';
    let script = document.getElementById(ldId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = ldId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const graph: Array<Record<string, unknown>> = [
      {
        '@type': 'WebPage',
        name: title,
        description,
        url: canonicalUrl,
      },
    ];

    if (breadcrumbs && breadcrumbs.length > 0) {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: `${origin}${b.path}`,
        })),
      });
    }

    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [title, description, canonicalPath, breadcrumbs]);
}
