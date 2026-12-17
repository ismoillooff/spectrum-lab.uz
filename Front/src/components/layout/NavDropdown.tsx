import { AnimatePresence, m } from 'motion/react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useT } from '../../store/ui';
import { cn } from '../../utils/cn';
import { fill } from '../../utils/localize';
import { isGroupActive, type NavGroup } from './navItems';

const OPEN_DELAY = 70;
const CLOSE_DELAY = 160;

/**
 * Desktop navbar dropdown. Opens on hover (mouse), click/tap and keyboard
 * (Enter/Space/↓), closes on Escape, outside click, focus leaving or route change.
 */
export function NavDropdown({ group }: { group: NavGroup }) {
  const t = useT();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLLIElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useRef<number>(0);
  const panelId = useId();
  const children = group.children ?? [];
  const active = isGroupActive(group, pathname);
  // Two columns only for 4+ items; 2–3 items read better as a single list.
  const wide = children.length > 3;

  const schedule = (next: boolean, delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(next), delay);
  };

  // Close on navigation.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const items = () => Array.from(root.current?.querySelectorAll<HTMLAnchorElement>('[data-nav-item]') ?? []);

  const focusItem = (index: number) => {
    const list = items();
    list[(index + list.length) % list.length]?.focus();
  };

  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      window.setTimeout(() => focusItem(0), 30);
    }
  };

  const onPanelKey = (e: KeyboardEvent) => {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusItem(index + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusItem(index - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusItem(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusItem(list.length - 1);
    }
  };

  return (
    <li
      ref={root}
      className="relative"
      onPointerEnter={(e) => e.pointerType === 'mouse' && schedule(true, OPEN_DELAY)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && schedule(false, CLOSE_DELAY)}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="true"
        aria-label={fill(t.nav.submenu.open, { label: group.label })}
        onClick={() => {
          window.clearTimeout(timer.current);
          setOpen((v) => !v);
        }}
        onKeyDown={onTriggerKey}
        className={cn(
          'group relative inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-lg px-2 text-[0.84rem] font-medium transition-colors xl:px-3 xl:text-[0.88rem]',
          active || open ? 'text-ink-950' : 'text-ink-600 hover:text-ink-950',
        )}
      >
        {group.label}
        <ChevronDown className={cn('h-3.5 w-3.5 opacity-60 transition-transform duration-300', open && 'rotate-180 opacity-100')} aria-hidden="true" />
        <span
          aria-hidden="true"
          className={cn(
            'absolute inset-x-2 -bottom-px h-0.5 origin-left rounded-full bg-brand-500 transition-transform duration-300 ease-out xl:inset-x-3',
            active ? 'scale-x-100' : open ? 'scale-x-50' : 'scale-x-0 group-hover:scale-x-50',
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          // Outer wrapper handles centring + the hover bridge (pt-3, no gap); inner node animates.
          <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3">
            <m.div
              id={panelId}
              onKeyDown={onPanelKey}
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12 } }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={cn('relative origin-top rounded-xl border border-line bg-white p-2 shadow-lift', wide ? 'w-[34rem]' : 'w-80')}
            >
              <span aria-hidden="true" className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 rounded-sm border-l border-t border-line bg-white" />
              <ul className={cn('relative grid gap-1', wide && 'grid-cols-2')}>
                {children.map(({ key, to, title, text, Icon }, i) => (
                  <m.li key={key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * i, duration: 0.2 }}>
                    <NavLink
                      to={to}
                      data-nav-item
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'group/item flex items-start gap-3 rounded-lg p-3 outline-none transition-colors focus-visible:bg-mist focus-visible:ring-2 focus-visible:ring-brand-500/30',
                          isActive ? 'bg-brand-50' : 'hover:bg-mist',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span
                            className={cn(
                              'grid h-10 w-10 shrink-0 place-items-center rounded-lg transition-colors duration-200',
                              isActive ? 'bg-brand-500 text-white' : 'bg-brand-50 text-brand-600 group-hover/item:bg-brand-500 group-hover/item:text-white',
                            )}
                          >
                            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1 text-sm font-semibold text-ink-950">
                              {title}
                              <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 text-brand-500 opacity-0 transition-[opacity,transform] duration-200 group-hover/item:translate-x-0 group-hover/item:opacity-100" aria-hidden="true" />
                            </span>
                            <span className="mt-0.5 block text-[0.78rem] leading-snug text-ink-500">{text}</span>
                          </span>
                        </>
                      )}
                    </NavLink>
                  </m.li>
                ))}
              </ul>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </li>
  );
}
