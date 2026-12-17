import { AnimatePresence, m } from 'motion/react';
import { MessageCircle, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCart } from '../../store/cart';
import { useT } from '../../store/ui';
import { useContacts } from '../../store/settings';
import { TelegramIcon, WhatsAppIcon } from '../ui/BrandIcons';
import { ContactLink } from '../ui/ContactLink';

const STORAGE_KEY = 'spectrum:floating-closed';

/** Mobile starts open (bottom bar); desktop starts as a FAB so the card never covers content. */
function initialOpen() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) return saved === 'open';
  } catch {
    /* storage unavailable */
  }
  return window.matchMedia('(max-width: 639px)').matches;
}

/**
 * Mobile: a bottom bar (like app navigation) with a spacer so it never covers the footer.
 * Desktop: a compact card in the bottom-right corner. Both collapse to a round FAB.
 */
export function FloatingContact() {
  const t = useT();
  const [open, setOpen] = useState(initialOpen);
  const cartOpen = useCart((s) => s.isOpen);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, open ? 'open' : 'closed');
    } catch {
      /* storage unavailable — keep in-memory state */
    }
  }, [open]);

  const contacts = useContacts();
  const actions = [
    { key: 'call', label: t.floating.call, href: `tel:${contacts.primaryPhone}`, Icon: Phone, className: 'bg-brand-500 text-white hover:bg-brand-600' },
    { key: 'tg', label: t.floating.telegram, href: contacts.telegram, Icon: TelegramIcon, className: 'bg-[#229ED9] text-white hover:brightness-110' },
    { key: 'wa', label: t.floating.whatsapp, href: contacts.whatsapp, Icon: WhatsAppIcon, className: 'bg-[#25D366] text-white hover:brightness-105' },
  ];
  const base =
    'flex h-14 w-full flex-col items-center justify-center gap-1 rounded-lg px-1 text-[0.7rem] font-semibold transition-[filter,background-color,transform] sm:h-11 sm:flex-row sm:justify-start sm:gap-2 sm:px-3.5 sm:text-sm';

  return (
    <>
      {/* Reserve room at the end of the page for the mobile bar */}
      <div aria-hidden="true" className={open ? 'h-[84px] bg-ink-950 sm:hidden' : 'hidden'} />

      <div className={cartOpen ? 'pointer-events-none opacity-0 transition-opacity' : 'transition-opacity'}>
        <AnimatePresence initial={false}>
          {open ? (
            <m.aside
              key="panel"
              aria-label={t.floating.title}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-12px_30px_-18px_rgb(11_27_51/0.35)] backdrop-blur-lg sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-64 sm:rounded-xl sm:border sm:p-3 sm:shadow-lift"
            >
              <div className="mb-2 hidden items-center justify-between pl-1 sm:flex">
                <p className="text-sm font-bold text-ink-900">{t.floating.title}</p>
                <button type="button" onClick={() => setOpen(false)} aria-label={t.floating.close} className="grid h-8 w-8 place-items-center rounded-md text-ink-500 hover:bg-mist hover:text-ink-900">
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ul className="flex items-stretch gap-2 sm:flex-col">
                {actions.map(({ key, label, href, Icon, className }, i) => (
                  <m.li key={key} className="min-w-0 flex-1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05 }}>
                    <ContactLink
                      href={href}
                      label={label}
                      className={`${base} active:scale-95 ${className}`}
                      disabledClassName={`${base} border border-dashed border-line-strong bg-mist text-ink-400`}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                      {href ? (
                        <span className="max-w-full truncate">{label}</span>
                      ) : (
                        <>
                          <span className="max-w-full truncate sm:hidden">{t.common.soon}</span>
                          <span className="hidden max-w-full truncate sm:inline">{label}</span>
                          <span className="ml-auto hidden rounded bg-ink-900/10 px-1.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-ink-500 sm:inline">{t.common.soon}</span>
                        </>
                      )}
                    </ContactLink>
                  </m.li>
                ))}
                <li className="sm:hidden">
                  <button type="button" onClick={() => setOpen(false)} aria-label={t.floating.close} className="grid h-14 w-11 place-items-center rounded-lg border border-line text-ink-600 hover:bg-mist">
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </li>
              </ul>
            </m.aside>
          ) : (
            <m.button
              key="fab"
              type="button"
              onClick={() => setOpen(true)}
              aria-label={t.floating.open}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ type: 'spring', stiffness: 380, damping: 22 }}
              className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-brand-500 text-white shadow-cta transition-colors hover:bg-brand-600 sm:bottom-6 sm:right-6"
            >
              <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-brand-500/40 [animation-duration:2.4s]" />
              <MessageCircle className="relative h-6 w-6" aria-hidden="true" />
            </m.button>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
