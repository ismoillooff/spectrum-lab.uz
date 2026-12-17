import { ArrowUp, ArrowUpRight, Clock, MapPin, Navigation, Phone } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../routes/paths';
import { useContacts } from '../../store/settings';
import { useLang, useT } from '../../store/ui';
import { cn } from '../../utils/cn';
import { openStatus, tashkentMinutes } from '../../utils/hours';
import { localizeEmbed } from '../../utils/links';
import { fill, HTML_LANG } from '../../utils/localize';
import { prettyPhone } from '../../utils/phone';
import { getLenis } from '../../utils/scroll';
import { InstagramIcon, TelegramIcon, WhatsAppIcon } from '../ui/BrandIcons';
import { ContactLink } from '../ui/ContactLink';
import { Logo } from '../ui/Logo';
import { MapFrame } from '../ui/MapFrame';
import { Reveal } from '../ui/Reveal';

/** Re-evaluates the open/closed badge every minute (Tashkent time). */
function useOpenStatus(hours: string) {
  const [now, setNow] = useState(tashkentMinutes);
  useEffect(() => {
    const id = window.setInterval(() => setNow(tashkentMinutes()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return openStatus(hours, now);
}

function StatusPill({ hours }: { hours: string }) {
  const t = useT();
  const status = useOpenStatus(hours);
  if (!status) return null;
  const detail = status.time ? fill(status.open ? t.footer.until : t.footer.opensAt, { time: status.time }) : null;
  return (
    <p
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold',
        status.open ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300' : 'border-white/10 bg-white/5 text-white/60',
      )}
    >
      <span className="relative flex h-2 w-2" aria-hidden="true">
        {status.open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />}
        <span className={cn('relative inline-flex h-2 w-2 rounded-full', status.open ? 'bg-emerald-400' : 'bg-white/40')} />
      </span>
      {status.open ? t.footer.openNow : t.footer.closedNow}
      {detail && <span className="font-medium opacity-75">· {detail}</span>}
    </p>
  );
}

function FooterLink({ to, children, accent = false }: { to: string; children: ReactNode; accent?: boolean }) {
  return (
    <Link to={to} className={cn('group inline-flex items-center py-0.5 transition-colors hover:text-white', accent && 'font-semibold text-sun-400')}>
      <span aria-hidden="true" className="mr-0 h-px w-0 bg-brand-500 transition-[width,margin] duration-300 ease-out group-hover:mr-2 group-hover:w-3" />
      {children}
    </Link>
  );
}

/** Shown until the admin pastes a map embed: a styled "blueprint" with a pulsing pin. */
function MapPlaceholder({ address }: { address: string }) {
  const t = useT();
  return (
    <div className="absolute inset-0 grid place-items-center overflow-hidden bg-ink-900 p-6 text-center">
      <div aria-hidden="true" className="map-grid absolute inset-0" />
      <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/15 blur-3xl" />
      <div aria-hidden="true" className="absolute inset-x-0 top-[62%] h-px rotate-[-8deg] bg-white/10" />
      <div aria-hidden="true" className="absolute inset-y-0 left-[38%] w-px rotate-[12deg] bg-white/10" />
      <div className="relative flex flex-col items-center">
        <span className="relative grid h-14 w-14 place-items-center" aria-hidden="true">
          <span className="absolute inset-0 animate-ping rounded-full bg-brand-500/30" />
          <span className="relative grid h-11 w-11 place-items-center rounded-full bg-brand-500 text-white shadow-cta">
            <MapPin className="h-5 w-5" />
          </span>
        </span>
        <p className="mt-4 font-display text-base font-bold text-white">{address}</p>
        <p className="mt-1 text-xs text-white/50">{t.footer.mapSoon}</p>
      </div>
    </div>
  );
}

function InfoCell({ icon, label, children, className }: { icon: ReactNode; label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('border-white/10 p-5', className)}>
      <dt className="flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-white/45">
        <span className="text-brand-500">{icon}</span>
        {label}
      </dt>
      <dd className="mt-2.5 space-y-1.5 text-sm">{children}</dd>
    </div>
  );
}

export function Footer() {
  const t = useT();
  const lang = useLang();
  const year = new Date().getFullYear();
  const contacts = useContacts();
  const address = contacts.address || t.contact.address;

  const groups: { key: string; title: string; links: { to: string; label: string; accent?: boolean }[] }[] = [
    {
      key: 'services',
      title: t.footer.groupServices,
      links: [
        { to: ROUTES.analyses, label: t.nav.catalog },
        { to: ROUTES.services, label: t.nav.services },
        { to: ROUTES.checkup, label: t.nav.checkup },
        { to: ROUTES.homeVisit, label: t.nav.callHome, accent: true },
      ],
    },
    {
      key: 'company',
      title: t.footer.groupCompany,
      links: [
        { to: ROUTES.home, label: t.nav.home },
        { to: ROUTES.about, label: t.nav.about },
        { to: ROUTES.sng, label: t.nav.sng },
        { to: ROUTES.contacts, label: t.nav.contact },
      ],
    },
  ];

  const socials = [
    { label: 'Telegram', href: contacts.telegram, Icon: TelegramIcon },
    { label: 'WhatsApp', href: contacts.whatsapp, Icon: WhatsAppIcon },
    { label: 'Instagram', href: contacts.instagram, Icon: InstagramIcon },
  ];

  return (
    <footer className="relative isolate overflow-hidden bg-ink-950 text-white/65">
      {/* Ambient decoration */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-500 to-transparent" />
      <div aria-hidden="true" className="absolute -left-40 -top-40 -z-10 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-48 right-0 -z-10 h-[28rem] w-[28rem] rounded-full bg-sky-500/[0.06] blur-3xl" />

      <div className="container-x grid gap-12 py-16 lg:grid-cols-12 lg:gap-10 lg:py-20">
        {/* Brand + navigation */}
        <Reveal className="flex flex-col lg:col-span-5">
          <Logo invert />
          <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed">{t.footer.about}</p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {socials.map(({ label, href, Icon }) => (
              <ContactLink
                key={label}
                href={href}
                label={label}
                className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-white/80 transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:border-brand-500 hover:bg-brand-500 hover:text-white"
                disabledClassName="grid h-11 w-11 place-items-center rounded-xl border border-dashed border-white/10 text-white/25"
              >
                <Icon className="h-[18px] w-[18px]" />
              </ContactLink>
            ))}
          </div>

          <nav aria-label={t.footer.nav} className="mt-12 grid grid-cols-2 gap-8 sm:max-w-md">
            {groups.map((g) => (
              <div key={g.key}>
                <h2 className="font-display text-xs font-bold uppercase tracking-[0.16em] !text-white">{g.title}</h2>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {g.links.map((l) => (
                    <li key={l.to}>
                      <FooterLink to={l.to} accent={l.accent}>
                        {l.label}
                      </FooterLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <a
            href={`tel:${contacts.primaryPhone}`}
            className="group mt-10 inline-flex items-center gap-3 self-start rounded-xl border border-white/10 bg-white/[0.03] py-2.5 pl-2.5 pr-5 transition-[border-color,background-color] duration-200 hover:border-brand-500/60 hover:bg-brand-500/10 lg:mt-auto"
          >
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-500 text-white shadow-cta transition-transform duration-200 group-hover:scale-105">
              <Phone className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-white/45">{t.footer.call}</span>
              <span className="block font-display text-base font-bold tabular-nums text-white">{prettyPhone(contacts.primaryPhone)}</span>
            </span>
          </a>
        </Reveal>

        {/* Location card: map + contacts */}
        <Reveal delay={0.08} className="lg:col-span-7">
          <section
            aria-labelledby="footer-location"
            className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] backdrop-blur-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
              <h2 id="footer-location" className="flex items-center gap-2 font-display text-sm font-bold !text-white">
                <MapPin className="h-4 w-4 text-brand-500" aria-hidden="true" />
                {t.footer.location}
              </h2>
              <StatusPill hours={contacts.hours} />
            </div>

            <div className="relative aspect-[4/3] w-full sm:aspect-[16/9] lg:aspect-auto lg:min-h-[300px] lg:flex-1">
              {contacts.mapEmbed ? (
                <MapFrame src={localizeEmbed(contacts.mapEmbed, HTML_LANG[lang])} title={`${t.footer.mapTitle}: ${address}`} loadingLabel={t.footer.mapLoading} />
              ) : (
                <MapPlaceholder address={address} />
              )}
            </div>

            {/* 3 columns; at lg (narrow card) the address takes a full row so nothing wraps awkwardly. */}
            <dl className="grid border-t border-white/10 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              <InfoCell icon={<MapPin className="h-3.5 w-3.5" aria-hidden="true" />} label={t.contact.location} className="lg:col-span-2 xl:col-span-1">
                <p className="font-semibold leading-snug text-white">{address}</p>
                <ContactLink
                  href={contacts.map}
                  label={t.contact.openMap}
                  soonBadge
                  className="group inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-sun-400 transition-colors hover:text-white"
                  disabledClassName="inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 whitespace-nowrap text-white/35 [&>span:last-child]:ml-0"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.contact.openMap}
                  {contacts.map && <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />}
                </ContactLink>
              </InfoCell>
              <InfoCell icon={<Phone className="h-3.5 w-3.5" aria-hidden="true" />} label={t.contact.phones} className="border-t sm:border-l sm:border-t-0 lg:border-l-0 lg:border-t xl:border-l xl:border-t-0">
                {contacts.phones.map((p) => (
                  <a key={p} href={`tel:${p}`} className="block font-semibold tabular-nums text-white transition-colors hover:text-sun-400">
                    {prettyPhone(p)}
                  </a>
                ))}
              </InfoCell>
              <InfoCell icon={<Clock className="h-3.5 w-3.5" aria-hidden="true" />} label={t.contact.hours} className="border-t sm:border-l sm:border-t-0 lg:border-t xl:border-t-0">
                <p className="font-semibold text-white">{fill(t.contact.hoursValue, { hours: contacts.hours })}</p>
              </InfoCell>
            </dl>
          </section>
        </Reveal>
      </div>

      {/* Oversized wordmark */}
      <div aria-hidden="true" className="container-x pointer-events-none select-none overflow-hidden">
        <p className="-mb-[0.18em] bg-gradient-to-b from-white/[0.07] to-transparent bg-clip-text text-center font-display text-[17vw] font-extrabold leading-none tracking-tighter text-transparent lg:text-[12.5rem]">
          Spectrum
        </p>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col gap-4 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} Spectrum-lab.UZ. {t.footer.rights}
            <Link to={ROUTES.admin} className="ml-3 text-white/30 transition-colors hover:text-white/70">
              {t.nav.admin}
            </Link>
          </p>
          <p className="max-w-md text-white/40">{t.footer.disclaimer}</p>
          <button
            type="button"
            onClick={() => {
              const lenis = getLenis();
              if (lenis) lenis.scrollTo(0);
              else window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="group inline-flex items-center gap-2 self-start rounded-full font-semibold text-white/80 transition-colors hover:text-white sm:self-auto"
          >
            {t.footer.top}
            <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15 transition-[background-color,border-color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:border-brand-500 group-hover:bg-brand-500">
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
