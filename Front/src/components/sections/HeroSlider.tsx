import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Clock3, Pause, Play, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { initialSlides } from '../../data/initialData';
import { useSiteActions } from '../../hooks/useSiteActions';
import { useCatalog } from '../../store/catalog';
import { useLang, useT } from '../../store/ui';
import { cn } from '../../utils/cn';
import { fill, localize } from '../../utils/localize';
import { Button } from '../ui/Button';
import { RichText } from '../ui/RichText';
import { SmartImage } from '../ui/SmartImage';

const DURATION = 6500;
const EASE = [0.22, 1, 0.36, 1] as const;

const textParent = {
  hidden: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
};
const textChild = {
  hidden: { opacity: 0, y: 18, transition: { duration: 0.25 } },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

export function HeroSlider() {
  const t = useT();
  const lang = useLang();
  const allSlides = useCatalog((s) => s.slides);
  const slides = useMemo(() => {
    const active = allSlides.filter((s) => s.active);
    return active.length ? active : initialSlides.slice(0, 1);
  }, [allSlides]);
  const { run } = useSiteActions();
  const reduceMotion = useReducedMotion();

  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  const touchX = useRef<number | null>(null);

  const count = slides.length;
  const current = Math.min(index, count - 1);
  const paused = hovered || userPaused || hidden || !!reduceMotion || count < 2;

  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // rAF autoplay: progress bar is written straight to the DOM, so no re-render per frame.
  const elapsed = useRef(0);
  const shown = useRef(current);
  if (shown.current !== current) {
    shown.current = current;
    elapsed.current = 0;
  }
  useEffect(() => {
    if (paused) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsed.current += now - last;
      last = now;
      const p = Math.min(1, elapsed.current / DURATION);
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
      if (p >= 1) {
        elapsed.current = 0;
        setIndex((i) => (i + 1) % count);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused, count, current]);

  const slide = slides[current];

  return (
    <section
      id="home"
      aria-roledescription="carousel"
      aria-label={t.hero.label}
      className="relative isolate overflow-hidden bg-white"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(current + 1);
        if (e.key === 'ArrowLeft') go(current - 1);
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(current + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="relative lg:min-h-[max(640px,min(100svh,900px))]">
        {/* Image layer */}
        <div className="relative h-[clamp(260px,52svh,440px)] w-full overflow-hidden sm:h-[clamp(320px,56svh,520px)] lg:absolute lg:inset-0 lg:h-full">
          <AnimatePresence initial={false}>
            <m.div
              key={slide.id}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1, transition: { opacity: { duration: 0.9, ease: 'easeOut' }, scale: { duration: 7, ease: 'linear' } } }}
              exit={{ opacity: 0, transition: { duration: 0.9, ease: 'easeIn' } }}
            >
              <SmartImage
                src={slide.image}
                priority={current === 0}
                sizes="100vw"
                className="block h-full w-full"
                imgClassName="object-[72%_center] lg:object-[62%_center] xl:object-right"
              />
            </m.div>
          </AnimatePresence>
          {/* Readability overlays */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white via-white/0 via-35% to-transparent lg:hidden" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/80 to-transparent lg:hidden" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden lg:block"
            style={{
              background:
                'linear-gradient(90deg, #fff 0%, #fff 26%, rgb(255 255 255 / 0.92) 38%, rgb(255 255 255 / 0.55) 50%, rgb(255 255 255 / 0) 64%)',
            }}
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-40 bg-gradient-to-t from-white/70 to-transparent lg:block" />
        </div>

        {/* Text layer */}
        <div className="container-x relative -mt-14 pb-10 sm:-mt-20 lg:absolute lg:inset-0 lg:mt-0 lg:flex lg:items-center lg:pb-24 lg:pt-[116px]">
          <div className="grid max-w-[36rem] xl:max-w-[40rem]" aria-live={paused ? 'polite' : 'off'}>
            {slides.map((s, i) => {
              const isActive = i === current;
              return (
                <m.div
                  key={s.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} / ${count}`}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  className={cn('col-start-1 row-start-1', !isActive && 'pointer-events-none')}
                  variants={textParent}
                  initial={i === 0 ? 'hidden' : false}
                  animate={isActive ? 'show' : 'hidden'}
                >
                  <m.p variants={textChild} className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/90 px-3 py-1.5 text-xs font-semibold text-brand-700 shadow-sm backdrop-blur sm:text-[0.8rem]">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
                    </span>
                    {localize(s.eyebrow, lang)}
                  </m.p>
                  {i === 0 ? (
                    <m.h1 variants={textChild} className="mt-5 text-[2.05rem] font-extrabold leading-[1.06] xs:text-[2.3rem] sm:text-5xl lg:text-[3.3rem] xl:text-[3.7rem]">
                      <RichText text={localize(s.title, lang)} />
                    </m.h1>
                  ) : (
                    <m.p variants={textChild} className="mt-5 font-display text-[2.05rem] font-extrabold leading-[1.06] tracking-[-0.025em] text-ink-950 xs:text-[2.3rem] sm:text-5xl lg:text-[3.3rem] xl:text-[3.7rem]">
                      <RichText text={localize(s.title, lang)} />
                    </m.p>
                  )}
                  <m.p variants={textChild} className="mt-5 max-w-md text-base leading-relaxed text-ink-600 sm:text-lg">
                    {localize(s.subtitle, lang)}
                  </m.p>
                  <m.div variants={textChild} className="mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap">
                    <Button size="lg" onClick={() => run(s.primaryCta.action)} trailing={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
                      {localize(s.primaryCta.label, lang)}
                    </Button>
                    <Button size="lg" variant="secondary" onClick={() => run(s.secondaryCta.action)}>
                      {localize(s.secondaryCta.label, lang)}
                    </Button>
                  </m.div>
                </m.div>
              );
            })}
          </div>
        </div>

        {/* Floating proof card — desktop */}
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.7, ease: EASE }}
          className="absolute bottom-32 right-8 z-10 hidden w-72 rounded-xl border border-white/60 bg-white/85 p-4 shadow-lift backdrop-blur-md xl:block 2xl:right-[max(2rem,calc((100vw-1320px)/2+2rem))]"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-500 text-white">
              <Clock3 className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold leading-snug text-ink-900">{t.hero.rating}</p>
          </div>
          <div className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-[0.8rem] text-ink-500">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            {t.hero.certified}
          </div>
        </m.div>

        {/* Controls */}
        {count > 1 && (
          <div className="container-x relative z-10 pb-6 lg:absolute lg:inset-x-0 lg:bottom-10 lg:pb-0">
            <div className="flex items-center gap-4">
              <span className="font-display text-sm font-bold tabular-nums text-ink-900">
                {String(current + 1).padStart(2, '0')}
                <span className="text-ink-400"> / {String(count).padStart(2, '0')}</span>
              </span>
              <div className="flex flex-1 items-center gap-2 sm:w-56 sm:flex-none">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={fill(t.hero.goTo, { n: i + 1 })}
                    aria-current={i === current}
                    className="group relative flex h-8 flex-1 items-center"
                  >
                    <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-ink-900/12 transition-colors group-hover:bg-ink-900/25">
                      <span
                        ref={i === current ? progressRef : undefined}
                        className={cn('absolute inset-0 origin-left rounded-full bg-brand-500', i < current ? 'scale-x-100' : i > current && 'scale-x-0')}
                        style={i === current ? { transform: `scaleX(${reduceMotion ? 1 : Math.min(1, elapsed.current / DURATION)})` } : undefined}
                      />
                    </span>
                  </button>
                ))}
              </div>
              <div className="ml-auto flex items-center gap-1.5 sm:ml-4">
                <button
                  type="button"
                  onClick={() => setUserPaused((v) => !v)}
                  aria-label={userPaused ? t.hero.play : t.hero.pause}
                  aria-pressed={userPaused}
                  className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-white/90 text-ink-800 backdrop-blur transition-colors hover:border-ink-900"
                >
                  {userPaused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={() => go(current - 1)}
                  aria-label={t.hero.prev}
                  className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-white/90 text-ink-800 backdrop-blur transition-colors hover:border-ink-900"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => go(current + 1)}
                  aria-label={t.hero.next}
                  className="grid h-10 w-10 place-items-center rounded-lg bg-ink-900 text-white transition-colors hover:bg-brand-500"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
