import { cn } from '../../utils/cn';

/** Brand drop (generated from assets/brand/spectrum-drop.png by `npm run icons`). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <img
      src="/icons/logo-mark-72.webp"
      srcSet="/icons/logo-mark-36.webp 1x, /icons/logo-mark-72.webp 2x, /icons/logo-mark-108.webp 3x"
      alt=""
      aria-hidden="true"
      width={36}
      height={36}
      decoding="async"
      draggable={false}
      className={cn('shrink-0 select-none object-contain', className)}
    />
  );
}

export function Logo({ className, invert = false, short = false }: { className?: string; invert?: boolean; /** "Spectrum Lab" (header) instead of "Spectrum-lab.UZ". */ short?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark className="h-9 w-9" />
      <span className={cn('font-display text-[1.15rem] font-extrabold leading-none tracking-tight', invert ? 'text-white' : 'text-ink-950')}>
        {short ? (
          <>
            Spectrum <span className="text-brand-500">Lab</span>
          </>
        ) : (
          <>
            Spectrum<span className="text-brand-500">-lab</span>
            <span className={cn('ml-px text-[0.72em] font-bold', invert ? 'text-sun-400' : 'text-ink-500')}>.UZ</span>
          </>
        )}
      </span>
    </span>
  );
}
