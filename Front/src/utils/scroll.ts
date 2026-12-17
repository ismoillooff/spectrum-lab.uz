import type Lenis from 'lenis';

let lenis: Lenis | null = null;

export function registerLenis(instance: Lenis | null) {
  lenis = instance;
}

export function getLenis() {
  return lenis;
}

const NAV_OFFSET = 72;

export function scrollToSection(id: string) {
  if (id === 'home') {
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  // Absolute target from the real scroll position (Lenis' internal state can lag right after a page swap).
  const top = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET + 1;
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(top, { force: true });
  } else {
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

let lockCount = 0;

/** Pauses page scroll while overlays (drawer/modal/menu) are open. Ref-counted so overlays can stack. */
export function lockScroll(): () => void {
  lockCount += 1;
  if (lockCount === 1) {
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    if (scrollbar > 0) document.documentElement.style.paddingRight = `${scrollbar}px`;
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      document.documentElement.style.overflow = '';
      document.documentElement.style.paddingRight = '';
      lenis?.start();
    }
  };
}
