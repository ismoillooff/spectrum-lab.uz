import { AnimatePresence, m } from 'motion/react';
import { ArrowUpRight, Clock, House, Phone, X } from 'lucide-react';
import { useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ROUTES } from '../../routes/paths';
import { LANG_LABELS } from '../../data/translations';
import { useOverlay } from '../../hooks/useOverlay';
import { useContacts } from '../../store/settings';
import { useLang, useT, useUi } from '../../store/ui';
import { LANGS } from '../../types';
import { cn } from '../../utils/cn';
import { fill } from '../../utils/localize';
import { prettyPhone } from '../../utils/phone';
import { Logo } from '../ui/Logo';
import { useNavTree } from './navItems';

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const lang = useLang();
  const setLang = useUi((s) => s.setLang);
  const tree = useNavTree();
  const panel = useRef<HTMLDivElement>(null);
  const contacts = useContacts();
  useOverlay(open, panel, onClose);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <m.div
            className="absolute inset-0 bg-ink-950/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <m.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={t.nav.mainNav}
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4 sm:px-6">
              <Logo short />
              <button type="button" onClick={onClose} aria-label={t.nav.closeMenu} className="grid h-10 w-10 place-items-center rounded-lg text-ink-900 hover:bg-mist">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <m.ul
              className="flex flex-col px-2 py-4 sm:px-4"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04, delayChildren: 0.1 } } }}
            >
              {tree.map((group) =>
                group.children ? (
                  <m.li key={group.key} variants={{ hidden: { opacity: 0, x: 24 }, show: { opacity: 1, x: 0 } }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="mt-3 first:mt-0">
                    <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">{group.label}</p>
                    <ul>
                      {group.children.map(({ key, to, title, text, Icon }) => (
                        <li key={key}>
                          <NavLink
                            to={to}
                            onClick={onClose}
                            className={({ isActive }) =>
                              cn('group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors', isActive ? 'bg-brand-50' : 'hover:bg-mist')
                            }
                          >
                            {({ isActive }) => (
                              <>
                                <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-lg', isActive ? 'bg-brand-500 text-white' : 'bg-brand-50 text-brand-600')}>
                                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className={cn('block font-display text-[1.02rem] font-bold tracking-tight', isActive ? 'text-brand-600' : 'text-ink-900')}>{title}</span>
                                  <span className="block truncate text-xs text-ink-500">{text}</span>
                                </span>
                                <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                              </>
                            )}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </m.li>
                ) : (
                  <m.li key={group.key} variants={{ hidden: { opacity: 0, x: 24 }, show: { opacity: 1, x: 0 } }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                    <NavLink
                      to={group.to!}
                      end={group.end}
                      onClick={onClose}
                      className={({ isActive }) =>
                        cn(
                          'group flex items-center justify-between rounded-lg px-3 py-3 font-display text-xl font-bold tracking-tight transition-colors',
                          isActive ? 'bg-brand-50 text-brand-600' : 'text-ink-900 hover:bg-mist',
                        )
                      }
                    >
                      {group.label}
                      <ArrowUpRight className="h-5 w-5 text-ink-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                    </NavLink>
                  </m.li>
                ),
              )}
            </m.ul>

            <div className="mt-auto space-y-5 border-t border-line px-4 py-6 sm:px-6">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">{t.nav.language}</p>
                <div className="grid grid-cols-5 gap-1 rounded-lg bg-mist p-1" role="radiogroup" aria-label={t.nav.language}>
                  {LANGS.map((code) => (
                    <button
                      key={code}
                      type="button"
                      role="radio"
                      aria-checked={code === lang}
                      aria-label={LANG_LABELS[code].name}
                      onClick={() => setLang(code)}
                      className={cn(
                        'h-9 rounded-md text-sm font-semibold transition-all',
                        code === lang ? 'bg-white text-brand-600 shadow-sm' : 'text-ink-600 hover:text-ink-900',
                      )}
                    >
                      {LANG_LABELS[code].short}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-2">
                {contacts.phones.map((p) => (
                  <a key={p} href={`tel:${p}`} className="flex items-center gap-3 rounded-lg border border-line px-3.5 py-3 font-semibold text-ink-900 transition-colors hover:border-ink-900">
                    <Phone className="h-4 w-4 text-brand-500" aria-hidden="true" />
                    {prettyPhone(p)}
                  </a>
                ))}
              </div>
              <p className="flex items-center gap-2 text-sm text-ink-500">
                <Clock className="h-4 w-4" aria-hidden="true" />
                {fill(t.top.hours, { hours: contacts.hours })}
              </p>
              <Link
                to={ROUTES.homeVisit}
                onClick={onClose}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 font-semibold text-white shadow-cta transition-colors hover:bg-brand-600"
              >
                <House className="h-4 w-4" aria-hidden="true" />
                {t.nav.callHome}
              </Link>
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}
