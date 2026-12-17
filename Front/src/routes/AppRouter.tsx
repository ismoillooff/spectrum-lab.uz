import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SiteLayout } from '../components/layout/SiteLayout';
import { HomePage } from '../pages/HomePage';
import { ROUTES } from './paths';

// Home ships in the main bundle (first paint); inner pages are split and prefetched when idle.
const loaders = {
  about: () => import('../pages/AboutPage').then((m) => ({ default: m.AboutPage })),
  analyses: () => import('../pages/AnalysesPage').then((m) => ({ default: m.AnalysesPage })),
  services: () => import('../pages/ServicesPage').then((m) => ({ default: m.ServicesPage })),
  checkup: () => import('../pages/CheckupPage').then((m) => ({ default: m.CheckupPage })),
  sng: () => import('../pages/SngPage').then((m) => ({ default: m.SngPage })),
  contacts: () => import('../pages/ContactsPage').then((m) => ({ default: m.ContactsPage })),
  homeVisit: () => import('../pages/HomeVisitPage').then((m) => ({ default: m.HomeVisitPage })),
  notFound: () => import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
  serviceDetail: () => import('../pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage })),
};
const AboutPage = lazy(loaders.about);
const AnalysesPage = lazy(loaders.analyses);
const ServicesPage = lazy(loaders.services);
const CheckupPage = lazy(loaders.checkup);
const SngPage = lazy(loaders.sng);
const ContactsPage = lazy(loaders.contacts);
const HomeVisitPage = lazy(loaders.homeVisit);
const NotFoundPage = lazy(loaders.notFound);
const ServiceDetailPage = lazy(loaders.serviceDetail);

// The admin bundle (CRUD, forms, auth) loads only when /admin is opened.
const AdminPage = lazy(() => import('../pages/AdminPage'));

/** Warm the page chunks once the first page is idle, so later navigation never waits. */
function usePrefetchPages() {
  useEffect(() => {
    const run = () => Object.values(loaders).forEach((load) => void load().catch(() => undefined));
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const handle = idle ? idle(run) : window.setTimeout(run, 1500);
    return () => {
      if (!idle) window.clearTimeout(handle);
    };
  }, []);
}

export function AppRouter() {
  usePrefetchPages();
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path={ROUTES.about} element={<AboutPage />} />
          <Route path={ROUTES.analyses} element={<AnalysesPage />} />
          <Route path={ROUTES.services} element={<ServicesPage />} />
          <Route path={ROUTES.serviceDetail} element={<ServiceDetailPage />} />
          <Route path={ROUTES.checkup} element={<CheckupPage />} />
          <Route path={ROUTES.sng} element={<SngPage />} />
          <Route path={ROUTES.contacts} element={<ContactsPage />} />
          <Route path={ROUTES.homeVisit} element={<HomeVisitPage />} />
          <Route path={ROUTES.notFound} element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        {/* Admin has its own header/sidebar layout (no public navbar/footer). */}
        <Route
          path={`${ROUTES.admin}/*`}
          element={
            <Suspense fallback={<div className="grid min-h-screen place-items-center text-ink-400">…</div>}>
              <AdminPage />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
