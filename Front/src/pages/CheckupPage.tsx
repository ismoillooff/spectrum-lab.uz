import { m } from 'motion/react';
import { ArrowRight, Check, HeartPulse, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CheckupPackages } from '../components/sections/CheckupPackages';
import { Accordion } from '../components/ui/Accordion';
import { PageHeader } from '../components/ui/PageHeader';
import { Reveal } from '../components/ui/Reveal';
import { RichText } from '../components/ui/RichText';
import { CHECKUP_CATEGORY_ID } from '../data/initialData';
import { usePageMeta } from '../hooks/usePageMeta';
import { ROUTES } from '../routes/paths';
import { useCatalog } from '../store/catalog';
import { usePages, useT } from '../store/ui';

/** `/checkup` — every check-up package, FAQ and a consultation CTA. */
export function CheckupPage() {
  usePageMeta('checkup');
  const t = useT();
  const p = usePages();
  const c = p.checkup;
  const count = useCatalog((s) => s.products.filter((x) => x.categoryId === CHECKUP_CATEGORY_ID).length);

  return (
    <>
      <PageHeader
        eyebrow={c.eyebrow}
        title={c.title}
        subtitle={c.subtitle}
        crumb={t.nav.checkup}
        image="hero-checkup-family"
        imageClassName="object-[70%_center]"
        aside={
          <div className="flex items-center gap-3 rounded-xl border border-white/60 bg-white/90 p-4 shadow-lift backdrop-blur-md">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-500 text-white">
              <HeartPulse className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-2xl font-extrabold leading-none text-ink-950">{count}</p>
              <p className="mt-1 text-xs text-ink-500">{c.eyebrow}</p>
            </div>
          </div>
        }
      >
        <ul className="flex flex-wrap gap-2">
          {c.points.map((point) => (
            <li key={point} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white/80 px-3 py-2 text-sm font-medium text-ink-800 backdrop-blur">
              <Check className="h-4 w-4 text-brand-500" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </PageHeader>

      <CheckupPackages showHeading={false} showConsult={false} />

      <section aria-labelledby="checkup-faq" className="border-t border-line bg-mist py-20 sm:py-24 lg:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="eyebrow">{c.faqEyebrow}</p>
              <h2 id="checkup-faq" className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
                <RichText text={c.faqTitle} />
              </h2>
              <p className="mt-4 text-ink-500">{p.home.contactCta.text}</p>
            </div>
          </Reveal>
          <Reveal className="lg:col-span-8" delay={0.1}>
            <Accordion items={c.faq} />
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="checkup-cta" className="bg-white py-20 sm:py-24">
        <div className="container-x">
          <m.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative isolate flex flex-col items-start gap-8 overflow-hidden rounded-2xl bg-brand-500 p-8 text-white sm:p-12 lg:flex-row lg:items-center lg:justify-between"
          >
            <div aria-hidden="true" className="absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
            <div aria-hidden="true" className="absolute -bottom-24 left-1/3 -z-10 h-64 w-64 rounded-full bg-sun-400/25 blur-3xl" />
            <div className="max-w-2xl">
              <MessageCircle className="h-9 w-9 text-sun-300" aria-hidden="true" />
              <h2 id="checkup-cta" className="mt-4 text-3xl font-extrabold leading-tight !text-white sm:text-4xl [&_.hl]:text-ink-950">
                <RichText text={c.ctaTitle} />
              </h2>
              <p className="mt-3 text-white/85">{c.ctaText}</p>
            </div>
            <Link
              to={ROUTES.contacts}
              className="group/btn inline-flex h-[3.25rem] shrink-0 items-center gap-2 rounded-lg bg-white px-7 font-semibold text-brand-700 shadow-lift transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
            >
              {c.cta}
              <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
            </Link>
          </m.div>
        </div>
      </section>
    </>
  );
}
