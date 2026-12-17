/** Public routes (also listed in public/sitemap.xml — keep both in sync). */
export const ROUTES = {
  home: '/',
  about: '/about',
  analyses: '/analyses',
  services: '/services',
  checkup: '/checkup',
  sng: '/sng',
  contacts: '/contacts',
  homeVisit: '/home-visit',
  admin: '/admin',
  notFound: '/404',
  serviceDetail: '/services/:slug',
} as const;

/** In-page anchors on /services (used by service cards and the jump nav). */
export const SERVICE_ANCHORS = {
  lab: 'svc-lab',
  home: 'svc-home',
  pcr: 'svc-pcr',
  uzd: 'svc-uzd',
  checkup: 'svc-checkup',
} as const;

export type ServiceKey = keyof typeof SERVICE_ANCHORS;

/** Services with their own detail page under /services/:slug. */
export const SERVICE_SLUGS = {
  lab: 'lab-tests',
  pcr: 'pcr',
  uzd: 'ultrasound',
} as const;

export type DetailServiceKey = keyof typeof SERVICE_SLUGS;

/**
 * Full-info page for each service. Home visit and check-up already have their own
 * dedicated pages, so they point there instead of duplicating content.
 */
export function servicePath(key: ServiceKey): string {
  if (key === 'home') return ROUTES.homeVisit;
  if (key === 'checkup') return ROUTES.checkup;
  return `${ROUTES.services}/${SERVICE_SLUGS[key]}`;
}

export const serviceKeyBySlug = (slug: string | undefined): DetailServiceKey | undefined =>
  (Object.keys(SERVICE_SLUGS) as DetailServiceKey[]).find((k) => SERVICE_SLUGS[k] === slug);
