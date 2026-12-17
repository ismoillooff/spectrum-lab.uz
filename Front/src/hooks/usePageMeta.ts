import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE } from '../config/site';
import type { PagesDict } from '../data/pages';
import { usePages } from '../store/ui';

type PageKey = keyof PagesDict['seo'];

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

/**
 * Per-route <title>, description, canonical and Open Graph tags (in the current language).
 * `noindex` pages (admin, 404) also get a robots meta tag.
 */
export function usePageMeta(page: PageKey | { title: string; description: string }, { noindex = false }: { noindex?: boolean } = {}) {
  const p = usePages();
  const { pathname } = useLocation();

  const meta = typeof page === 'string' ? p.seo[page] : page;
  const { title, description } = meta;

  useEffect(() => {
    const url = `${SITE.url}${pathname === '/' ? '/' : pathname}`;
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;
  }, [title, description, pathname, noindex]);
}
