import { AnimatePresence, m } from 'motion/react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { LANG_LABELS } from '../../data/translations';
import { useLang, useT, useUi } from '../../store/ui';
import { LANGS } from '../../types';
import { cn } from '../../utils/cn';

export function LanguageSwitcher({ tone = 'light', align = 'right' }: { tone?: 'light' | 'dark'; align?: 'left' | 'right' }) {
  const lang = useLang();
  const setLang = useUi((s) => s.setLang);
  const t = useT();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${t.nav.language}: ${LANG_LABELS[lang].name}`}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold transition-colors',
          tone === 'dark' ? 'text-white/85 hover:bg-white/10 hover:text-white' : 'text-ink-800 hover:bg-mist',
        )}
      >
        <Globe className="h-4 w-4 opacity-70" aria-hidden="true" />
        {LANG_LABELS[lang].short}
        <ChevronDown className={cn('h-3.5 w-3.5 opacity-60 transition-transform duration-200', open && 'rotate-180')} aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open && (
          <m.ul
            id={listId}
            role="listbox"
            aria-label={t.nav.language}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'absolute top-full z-50 mt-2 w-48 origin-top overflow-hidden rounded-xl border border-line bg-white p-1.5 shadow-lift',
              align === 'right' ? 'right-0' : 'left-0',
            )}
          >
            {LANGS.map((code) => (
              <li key={code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={code === lang}
                  onClick={() => {
                    setLang(code);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                    code === lang ? 'bg-brand-50 text-brand-700' : 'text-ink-800 hover:bg-mist',
                  )}
                >
                  <span className="w-6 text-xs font-bold tracking-wide">{LANG_LABELS[code].short}</span>
                  <span className="flex-1">{LANG_LABELS[code].name}</span>
                  {code === lang && <Check className="h-4 w-4" aria-hidden="true" />}
                </button>
              </li>
            ))}
          </m.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
