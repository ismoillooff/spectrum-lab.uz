import Lenis from 'lenis';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { Suspense, useEffect, useRef } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { useT } from '../../store/ui';
import { getLenis, registerLenis, scrollToSection } from '../../utils/scroll';
import { CartDrawer } from '../cart/CartDrawer';
import { FloatingContact } from './FloatingContact';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

const EASE = [0.22, 1, 0.36, 1] as const;

function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ duration: 1.05, easing: (t) => 1 - Math.pow(1 - t, 3), anchors: false });
    registerLenis(lenis);
    let frame = requestAnimationFrame(function raf(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    });
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      registerLenis(null);
    };
  }, []);
}

function scrollToTop() {
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
}

/**
 * Public site shell: global navbar, footer, floating contact menu and cart drawer.
 * Pages cross-fade (fade + small y) and each new page starts at the top;
 * `#hash` links scroll to the section once the page has entered.
 */
export function SiteLayout() {
  const t = useT();
  const location = useLocation();
  const outlet = useOutlet();
  const reduce = useReducedMotion();
  const prevPath = useRef(location.pathname);
  useSmoothScroll();

  // `#hash` targets: same page → scroll now; new page → scroll once it has entered
  // (onAnimationComplete below), with a timed fallback for reduced motion / lazy chunks.
  const pendingHash = useRef<string | null>(null);
  useEffect(() => {
    const changedPage = prevPath.current !== location.pathname;
    prevPath.current = location.pathname;
    if (!location.hash) return;
    const id = decodeURIComponent(location.hash.slice(1));
    if (!changedPage) {
      scrollToSection(id);
      return;
    }
    pendingHash.current = id;
    const fallback = window.setTimeout(flushHash, reduce ? 150 : 1200);
    return () => window.clearTimeout(fallback);
  }, [location.pathname, location.hash, reduce]);

  function flushHash() {
    const id = pendingHash.current;
    if (!id || !document.getElementById(id)) return;
    pendingHash.current = null;
    scrollToSection(id);
  }

  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded-lg bg-ink-900 px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t.nav.skip}
      </a>
      <Navbar />
      <AnimatePresence mode="wait" initial={false} onExitComplete={scrollToTop}>
        <m.main
          key={location.pathname}
          id="main"
          className="pt-16 lg:pt-0"
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } }}
          exit={reduce ? { opacity: 1, transition: { duration: 0 } } : { opacity: 0, y: -8, transition: { duration: 0.2, ease: 'easeIn' } }}
          onAnimationComplete={flushHash}
        >
          <Suspense fallback={<div className="min-h-[100svh]" aria-busy="true" />}>{outlet}</Suspense>
        </m.main>
      </AnimatePresence>
      <Footer />
      <FloatingContact />
      <CartDrawer />
    </>
  );
}
