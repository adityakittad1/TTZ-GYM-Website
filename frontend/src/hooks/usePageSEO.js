import { useEffect } from 'react';

/**
 * usePageSEO — Updates document title, meta description, canonical URL,
 * Open Graph tags, and BreadcrumbList JSON-LD for SPA routes.
 */
const usePageSEO = ({ title, description, canonicalPath = '/', breadcrumbs = [] }) => {
  useEffect(() => {
    const fullUrl = `https://ttzfitness.in${canonicalPath}`;

    if (title) document.title = title;

    const setMeta = (selector, attr, value) => {
      let el = document.querySelector(selector);
      if (el && value) el.setAttribute(attr, value);
    };

    setMeta('meta[name="description"]', 'content', description);
    setMeta('link[rel="canonical"]', 'href', fullUrl);
    setMeta('meta[property="og:url"]', 'content', fullUrl);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);

    let ldScript = document.getElementById('route-breadcrumb-ld');
    if (breadcrumbs.length > 0) {
      if (!ldScript) {
        ldScript = document.createElement('script');
        ldScript.id = 'route-breadcrumb-ld';
        ldScript.type = 'application/ld+json';
        document.head.appendChild(ldScript);
      }
      ldScript.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: b.name,
          item: `https://ttzfitness.in${b.path}`,
        })),
      });
    } else if (ldScript) {
      ldScript.remove();
    }

    return () => {
      const existing = document.getElementById('route-breadcrumb-ld');
      if (existing) existing.remove();
    };
  }, [title, description, canonicalPath, breadcrumbs]);
};

export default usePageSEO;

