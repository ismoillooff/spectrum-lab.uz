import { AnimatePresence, m } from 'motion/react';
import { Clock, House, MapPin, Menu, Phone, ShoppingBag } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ROUTES } from '../../routes/paths';
import { useScrolled } from '../../hooks/useScrolled';
import { useCart } from '../../store/cart';
import { useContacts } from '../../store/settings';
import { useT } from '../../store/ui';
import { cn } from '../../utils/cn';
import { fill } from '../../utils/localize';
import { prettyPhone } from '../../utils/phone';
import { InstagramIcon, TelegramIcon, WhatsAppIcon } from '../ui/BrandIcons';
import { ContactLink } from '../ui/ContactLink';
import { Logo } from '../ui/Logo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MobileMenu } from './MobileMenu';
import { NavDropdown } from './NavDropdown';
import { useNavTree } from './navItems';

const CartButton = memo(function CartButton() {
  const t = useT();
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  const open = useCart((s) => s.open);
  const [bump, setBump] = useState(0);
  const prev = useRef(count);

  useEffect(() => {
    if (count > prev.current) setBump((b) => b + 1);
    prev.current = count;
  }, [count]);

  return (
    <button
      type="button"
      onClick={() => open()}
      aria-label={fill(t.nav.openCart, { n: count })}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-900 transition-colors hover:bg-mist sm:w-auto sm:gap-2 sm:px-3 lg:w-10 lg:px-0 xl:w-auto xl:px-3"
    >
      <m.span key={bump} initial={bump ? { rotate: -12, scale: 1.15 } : false} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}>
        <ShoppingBag className="h-5 w-5" aria-hidden="true" />
      </m.span>
      <span className="hidden text-sm font-semibold sm:inline lg:hidden xl:inline">{t.nav.cart}</span>
      <AnimatePresence>
        {count > 0 && (
          <m.span
            key="badge"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[0.68rem] font-bold text-white ring-2 ring-white sm:static sm:ring-0 lg:absolute lg:ring-2 xl:static xl:ring-0"
          >
            {count > 99 ? '99+' : count}
          </m.span>
        )}
      </AnimatePresence>
    </button>
  );
});

export function Navbar() {
  const t = useT();
  const scrolled = useScrolled(24);
  const tree = useNavTree();
  const [menuOpen, setMenuOpen] = useState(false);
  const contacts = useContacts();

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-transform duration-300 ease-out',
          scrolled && 'lg:-translate-y-10',
        )}
      >
        {/* Utility strip — desktop only, slides away on scroll */}
        <div className="hidden h-10 bg-ink-950 text-[0.8rem] text-white/75 lg:block">
          <div className="container-x flex h-full items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-sun-400" aria-hidden="true" />
                {fill(t.top.hours, { hours: contacts.hours })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-sun-400" aria-hidden="true" />
                {t.top.city}
              </span>
            </div>
            <div className="flex items-center gap-5">
              {contacts.phones.map((p) => (
                <a key={p} href={`tel:${p}`} className="inline-flex items-center gap-1.5 font-medium text-white/90 transition-colors hover:text-white">
                  <Phone className="h-3.5 w-3.5 text-sun-400" aria-hidden="true" />
                  {prettyPhone(p)}
                </a>
              ))}
              <span className="h-4 w-px bg-white/15" aria-hidden="true" />
              <div className="flex items-center gap-1">
                {[
                  { href: contacts.telegram, label: 'Telegram', Icon: TelegramIcon },
                  { href: contacts.whatsapp, label: 'WhatsApp', Icon: WhatsAppIcon },
                  { href: contacts.instagram, label: 'Instagram', Icon: InstagramIcon },
                ].map(({ href, label, Icon }) => (
                  <ContactLink
                    key={label}
                    href={href}
                    label={label}
                    className="grid h-7 w-7 place-items-center rounded-md text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                    disabledClassName="grid h-7 w-7 place-items-center rounded-md text-white/30"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </ContactLink>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main bar */}
        <div
          className={cn(
            'border-b transition-[background-color,border-color,box-shadow] duration-300',
            scrolled || menuOpen ? 'border-line/80 bg-white/85 shadow-[0_8px_30px_-16px_rgb(11_27_51/0.25)] backdrop-blur-xl backdrop-saturate-150' : 'border-transparent bg-white/70 backdrop-blur-md lg:bg-white/0 lg:backdrop-blur-0',
          )}
        >
          <nav aria-label={t.nav.mainNav} className={cn('container-x flex items-center gap-3 transition-[height] duration-300', scrolled ? 'h-16' : 'h-16 lg:h-[76px]')}>
            <Link to={ROUTES.home} className="shrink-0 rounded-lg" aria-label="Spectrum Lab">
              <Logo short />
            </Link>

            <ul className="mx-auto hidden items-center gap-0.5 lg:flex">
              {tree.map((group) =>
                group.children ? (
                  <NavDropdown key={group.key} group={group} />
                ) : (
                  <li key={group.key}>
                    <NavLink
                      to={group.to!}
                      end={group.end}
                      className={({ isActive }) =>
                        cn(
                          'group relative inline-flex h-10 items-center whitespace-nowrap rounded-lg px-2 text-[0.84rem] font-medium transition-colors xl:px-3 xl:text-[0.88rem]',
                          isActive ? 'text-ink-950' : 'text-ink-600 hover:text-ink-950',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {group.label}
                          <span
                            aria-hidden="true"
                            className={cn(
                              'absolute inset-x-2 -bottom-px h-0.5 origin-left rounded-full bg-brand-500 transition-transform duration-300 ease-out xl:inset-x-3',
                              isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50',
                            )}
                          />
                        </>
                      )}
                    </NavLink>
                  </li>
                ),
              )}
            </ul>

            <div className="ml-auto flex items-center gap-1 lg:ml-0">
              <div className="hidden sm:block">
                <LanguageSwitcher />
              </div>
              <CartButton />
              <NavLink
                to={ROUTES.homeVisit}
                className={({ isActive }) =>
                  cn(
                    'group/btn ml-1 hidden h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white shadow-cta transition-[background-color,transform] duration-200 active:scale-[0.97] lg:inline-flex',
                    isActive ? 'bg-brand-700' : 'bg-brand-500 hover:bg-brand-600',
                  )
                }
              >
                <House className="h-4 w-4 transition-transform duration-300 group-hover/btn:-translate-y-0.5" aria-hidden="true" />
                {t.nav.callHome}
              </NavLink>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label={t.nav.openMenu}
                aria-expanded={menuOpen}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-900 transition-colors hover:bg-mist lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </nav>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
