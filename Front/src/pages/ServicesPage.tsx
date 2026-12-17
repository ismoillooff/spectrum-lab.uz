import { m } from 'motion/react';
import { ArrowRight, Check, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ContactCta } from '../components/sections/ContactCta';
import { SERVICES } from '../components/sections/Services';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { Reveal } from '../components/ui/Reveal';
import { SmartImage } from '../components/ui/SmartImage';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSiteActions } from '../hooks/useSiteActions';
import { ROUTES, SERVICE_ANCHORS, servicePath } from '../routes/paths';
import { usePages, useT } from '../store/ui';
import { cn } from '../utils/cn';

const EASE = [0.22, 1, 0.36, 1] as const;

/** `/services` — jump nav + one detailed, alternating block per service. */
export function ServicesPage() {
  usePageMeta('services');
  const t = useT();
  const p = usePages();
  const { showCategory, navigate } = useSiteActions();

  const primaryAction: Record<(typeof SERVICES)[number]['key'], () => void> = {
    lab: () => showCategory('all'),
    home: () => navigate(ROUTES.homeVisit),
    pcr: () => showCategory('pcr'),
    uzd: () => showCategory('uzd'),
    checkup: () => navigate(ROUTES.checkup),
  };

  return (
    <>
      <PageHeader eyebrow={p.services.eyebrow} title={p.services.title} subtitle={p.services.subtitle} crumb={t.nav.services}>
        <nav aria-label={p.services.jump}>
          <ul className="flex flex-wrap gap-2">
            {SERVICES.map(({ key, Icon }) => (
              <li key={key}>
                <Link
                  to={`#${SERVICE_ANCHORS[key]}`}
                  className="group inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white/80 px-3.5 text-sm font-semibold text-ink-800 shadow-card backdrop-blur transition-[border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:text-brand-700"
                >
                  <Icon className="h-4 w-4 text-brand-500" aria-hidden="true" />
                  {t.services.items[key].title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      {SERVICES.map(({ key, image, Icon }, i) => {
        const item = t.services.items[key];
        const detail = p.services.details[key];
        const flip = i % 2 === 1;
        return (
          <section
            key={key}
            id={SERVICE_ANCHORS[key]}
            aria-labelledby={`${SERVICE_ANCHORS[key]}-title`}
            className={cn('scroll-mt-20 border-t border-line py-16 sm:py-20 lg:py-24', flip ? 'bg-mist' : 'bg-white')}
          >
            <div className="container-x grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              <m.div
                className={cn('group relative lg:col-span-6', flip && 'lg:order-2')}
                initial={{ opacity: 0, x: flip ? 28 : -28 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.8, ease: EASE }}
              >
                <div className="overflow-hidden rounded-2xl shadow-lift">
                  <SmartImage src={image} sizes="(min-width:1024px) 50vw, 100vw" className="block aspect-[4/3] w-full" imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
                </div>
                <span className="absolute left-5 top-5 grid h-12 w-12 place-items-center rounded-xl bg-white/95 text-brand-500 shadow-card backdrop-blur transition-colors duration-300 group-hover:bg-brand-500 group-hover:text-white">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span aria-hidden="true" className={cn('absolute -bottom-4 -z-10 h-1/2 w-1/2 rounded-2xl', flip ? '-left-4 bg-sun-300/40' : '-right-4 bg-brand-500/10')} />
              </m.div>

              <Reveal className={cn('lg:col-span-6', flip && 'lg:order-1')}>
                <p className="font-display text-sm font-extrabold tracking-[0.2em] text-brand-500">{String(i + 1).padStart(2, '0')}</p>
                <h2 id={`${SERVICE_ANCHORS[key]}-title`} className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">
                  {item.title}
                </h2>
                <p className="mt-2 font-display text-lg font-semibold text-ink-700">
                  <span className="hl">{detail.tagline}</span>
                </p>
                <p className="mt-4 text-ink-500">{item.text}</p>

                <div className="mt-8 grid gap-8 sm:grid-cols-2">
                  <div>
                    <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
                      <UserRound className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                      {p.services.forWhom}
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {detail.for.map((line) => (
                        <li key={line} className="flex items-start gap-2.5 text-[0.95rem] text-ink-700">
                          <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
                      <Check className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                      {p.services.includes}
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {detail.includes.map((line) => (
                        <li key={line} className="flex items-start gap-2.5 text-[0.95rem] text-ink-700">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-9 flex flex-col gap-3 xs:flex-row">
                  <Button size="lg" onClick={primaryAction[key]} trailing={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
                    {detail.cta}
                  </Button>
                  {key === 'home' || key === 'checkup' ? (
                    <Button size="lg" variant="secondary" onClick={() => navigate(ROUTES.contacts)}>
                      {p.checkup.cta}
                    </Button>
                  ) : (
                    <Link
                      to={servicePath(key)}
                      className="group/btn inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-line-strong bg-white px-6 font-semibold text-ink-900 transition-colors hover:border-ink-900 sm:h-[3.25rem] sm:px-7"
                    >
                      {t.services.more}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </Reveal>
            </div>
          </section>
        );
      })}

      <div className="border-t border-line pt-20 sm:pt-24">
        <ContactCta />
      </div>
    </>
  );
}
