import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { initialProducts } from '../data/initialData';
import { pages } from '../data/pages';
import { LANGS } from '../types';
import { ROUTES, SERVICE_SLUGS, servicePath } from './paths';

const keys = (obj: object, prefix = ''): string[] =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );

describe('page copy', () => {
  it('every language has the same keys (incl. list lengths) and no empty strings', () => {
    const base = keys(pages.uz).sort();
    for (const lang of LANGS) {
      expect(keys(pages[lang]).sort()).toEqual(base);
      expect(JSON.stringify(pages[lang])).not.toMatch(/:""/);
    }
  });

  it('has SEO title/description for every route', () => {
    for (const lang of LANGS) {
      for (const page of ['home', 'about', 'analyses', 'services', 'checkup', 'sng', 'contacts', 'homeVisit', 'admin', 'notFound'] as const) {
        expect(pages[lang].seo[page].title).toContain('Spectrum-lab.UZ');
        expect(pages[lang].seo[page].description.length).toBeGreaterThan(10);
      }
    }
  });
});

describe('sitemap', () => {
  const xml = readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8');
  const locs = [...xml.matchAll(/<loc>https:\/\/spectrum-lab\.uz([^<]*)<\/loc>/g)].map((m) => m[1]);

  it('lists every public route and never /admin or /404', () => {
    const staticRoutes = Object.entries(ROUTES).filter(([k]) => !['admin', 'notFound', 'serviceDetail'].includes(k)).map(([, v]) => v);
    const servicePages = (Object.keys(SERVICE_SLUGS) as Array<keyof typeof SERVICE_SLUGS>).map((k) => servicePath(k));
    const publicRoutes = [...staticRoutes, ...servicePages];
    expect(locs.sort()).toEqual([...publicRoutes].sort());
    expect(locs).not.toContain(ROUTES.admin);
  });

  it('robots.txt keeps /admin disallowed', () => {
    const robots = readFileSync(new URL('../../public/robots.txt', import.meta.url), 'utf8');
    expect(robots).toMatch(/Disallow: \/admin/);
    expect(robots).toMatch(/Sitemap: https:\/\/spectrum-lab\.uz\/sitemap\.xml/);
  });
});

describe('catalog data', () => {
  it('has the 7 check-up packages required by /checkup and valid package contents', () => {
    const ids = new Set(initialProducts.map((p) => p.id));
    const packages = initialProducts.filter((p) => p.categoryId === 'checkup');
    expect(packages.map((p) => p.id)).toEqual(['checkup-men', 'checkup-women', 'checkup-kids', 'checkup-heart', 'checkup-liver', 'checkup-diabetes', 'checkup-family']);
    for (const pkg of packages) for (const id of pkg.includes ?? []) expect(ids.has(id)).toBe(true);
  });
});
