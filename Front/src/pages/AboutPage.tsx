import { m } from 'motion/react';
import { ArrowRight, CircleCheck, Clock, FlaskConical, House, Languages, Phone, Quote, ReceiptText, Timer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TrustStrip } from '../components/sections/TrustStrip';
import { MoreLink } from '../components/ui/MoreLink';
import { PageHeader } from '../components/ui/PageHeader';
import { Reveal, staggerChild, staggerParent } from '../components/ui/Reveal';
import { RichText } from '../components/ui/RichText';
import { SmartImage } from '../components/ui/SmartImage';
import { usePageMeta } from '../hooks/usePageMeta';
import { ROUTES } from '../routes/paths';
import { useContacts } from '../store/settings';
import { usePages, useT } from '../store/ui';
import { fill } from '../utils/localize';
import { prettyPhone } from '../utils/phone';

const EASE = [0.22, 1, 0.36, 1] as const;
const WHY_ICONS = [ReceiptText, Timer, House, Languages];

/** `/about` — medical editorial page: story, mission, why us, quality timeline, equipment. */
export function AboutPage() {
  usePageMeta('about');
  const t = useT();
  const p = usePages();
  const a = p.about;
  const contacts = useContacts();

  return (
    <>
      <PageHeader
        eyebrow={a.eyebrow}
        title={a.title}
        subtitle={a.subtitle}
        crumb={t.nav.about}
        image="hero-lab-reception"
        imageClassName="object-[72%_center]"
        aside={
          <div className="rounded-xl border border-white/60 bg-white/90 p-4 shadow-lift backdrop-blur-md">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-500 text-white">
                <FlaskConical className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-2xl font-extrabold leading-none text-ink-950">500+</p>
                <p className="mt-1 text-xs text-ink-500">{t.stats.items[0].caption}</p>
              </div>
            </div>
            <p className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-[0.8rem] font-medium text-ink-600">
              <Clock className="h-4 w-4 text-brand-500" aria-hidden="true" />
              {fill(t.contact.hoursValue, { hours: contacts.hours })}
            </p>
          </div>
        }
      >
        <div className="flex flex-col gap-3 xs:flex-row">
          <Link to={ROUTES.analyses} className="group/btn inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 font-semibold text-white shadow-cta transition-colors hover:bg-brand-600">
            {p.common.allAnalyses}
            <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
          </Link>
          <Link to={ROUTES.contacts} className="inline-flex h-12 items-center justify-center rounded-lg border border-line-strong bg-white px-6 font-semibold text-ink-900 transition-colors hover:border-ink-900">
            {t.nav.contact}
          </Link>
        </div>
      </PageHeader>

      <TrustStrip />

      {/* Story + mission */}
      <section aria-labelledby="about-intro" className="bg-white py-20 sm:py-24 lg:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{a.eyebrow}</p>
            <h2 id="about-intro" className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              {a.intro.title}
            </h2>
            <div className="mt-6 space-y-4 text-[1.02rem] leading-relaxed text-ink-600">
              {a.intro.paragraphs.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </Reveal>
          <Reveal className="lg:col-span-7" delay={0.1}>
            <figure className="relative h-full overflow-hidden rounded-2xl border border-line bg-mist p-8 sm:p-12">
              <Quote aria-hidden="true" className="absolute -right-4 -top-4 h-40 w-40 rotate-180 text-brand-500/10" />
              <p className="eyebrow">{a.mission.eyebrow}</p>
              <blockquote className="mt-6 font-display text-2xl font-extrabold leading-snug tracking-tight text-ink-950 sm:text-[2rem]">
                <RichText text={a.mission.quote} />
              </blockquote>
              <figcaption className="mt-6 max-w-lg border-l-[3px] border-brand-500 pl-4 text-ink-600">{a.mission.text}</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* Why us */}
      <section aria-labelledby="about-why" className="border-y border-line bg-white pb-20 sm:pb-24 lg:pb-28">
        <div className="container-x pt-20 sm:pt-24">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">{a.why.eyebrow}</p>
            <h2 id="about-why" className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-[2.6rem]">
              <RichText text={a.why.title} />
            </h2>
          </Reveal>
          <m.ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" variants={staggerParent} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
            {a.why.items.map((item, i) => {
              const Icon = WHY_ICONS[i] ?? CircleCheck;
              return (
                <m.li
                  key={item.title}
                  variants={staggerChild}
                  className="group relative overflow-hidden rounded-xl border border-line bg-white p-6 shadow-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
                >
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-brand-500 transition-transform duration-500 group-hover:scale-x-100" />
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600 transition-colors duration-300 group-hover:bg-brand-500 group-hover:text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{item.text}</p>
                </m.li>
              );
            })}
          </m.ul>
        </div>
      </section>

      {/* Quality timeline */}
      <section aria-labelledby="about-quality" className="relative overflow-hidden bg-mist py-20 sm:py-24 lg:py-28">
        <div aria-hidden="true" className="grid-bg pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="container-x relative">
          <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">{a.quality.eyebrow}</p>
              <h2 id="about-quality" className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-[2.6rem]">
                <RichText text={a.quality.title} />
              </h2>
            </div>
            <p className="text-ink-500 lg:col-span-5">{a.quality.text}</p>
          </Reveal>

          <ol className="relative mt-14 grid gap-8 lg:grid-cols-4 lg:gap-6">
            <span aria-hidden="true" className="absolute left-[1.35rem] top-6 bottom-6 w-px bg-line-strong lg:left-6 lg:right-6 lg:top-[1.35rem] lg:bottom-auto lg:h-px lg:w-auto" />
            <m.span
              aria-hidden="true"
              className="absolute left-[1.35rem] top-6 bottom-6 w-px origin-top bg-gradient-to-b from-brand-500 to-sun-400 lg:hidden"
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 1.3, ease: EASE }}
            />
            <m.span
              aria-hidden="true"
              className="absolute left-6 right-6 top-[1.35rem] hidden h-px origin-left bg-gradient-to-r from-brand-500 to-sun-400 lg:block"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 1.3, ease: EASE }}
            />
            {a.quality.steps.map((step, i) => (
              <m.li
                key={step.title}
                className="relative flex gap-5 lg:flex-col lg:gap-0"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ delay: 0.15 + i * 0.12, duration: 0.55, ease: EASE }}
              >
                <span className="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-brand-500 bg-white font-display text-sm font-extrabold text-brand-600 shadow-[0_0_0_6px_var(--color-mist)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="lg:mt-6">
                  <h3 className="text-lg font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{step.text}</p>
                </div>
              </m.li>
            ))}
          </ol>
        </div>
      </section>

      {/* Equipment */}
      <section aria-labelledby="about-equipment" className="bg-white py-20 sm:py-24 lg:py-28">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <m.div
            className="relative lg:col-span-6"
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div className="group overflow-hidden rounded-2xl shadow-lift">
              <SmartImage src="service-pcr-diagnostics" sizes="(min-width:1024px) 50vw, 100vw" className="block aspect-[4/3] w-full" imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
            </div>
            <div aria-hidden="true" className="absolute -bottom-4 -left-4 -z-10 h-1/2 w-1/2 rounded-2xl bg-sun-300/40" />
          </m.div>
          <Reveal className="lg:col-span-6">
            <p className="eyebrow">{a.equipment.eyebrow}</p>
            <h2 id="about-equipment" className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              <RichText text={a.equipment.title} />
            </h2>
            <p className="mt-4 text-ink-500">{a.equipment.text}</p>
            <ul className="mt-7 space-y-3">
              {a.equipment.points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-[0.97rem] font-medium text-ink-800">
                  <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Home visit band */}
      <section aria-labelledby="about-home-visit" className="bg-white pb-20 sm:pb-24 lg:pb-28">
        <div className="container-x">
          <m.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: EASE }}
            className="relative isolate grid overflow-hidden rounded-2xl bg-ink-950 text-white lg:grid-cols-2"
          >
            <div className="relative min-h-[240px]">
              <SmartImage src="service-home-sampling" sizes="(min-width:1024px) 50vw, 100vw" className="absolute inset-0 block h-full w-full" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-transparent lg:bg-gradient-to-l" />
            </div>
            <div className="p-7 sm:p-10 lg:p-14">
              <p className="eyebrow !text-sun-400 before:!bg-sun-400">{a.homeVisit.eyebrow}</p>
              <h2 id="about-home-visit" className="mt-4 text-3xl font-extrabold leading-tight !text-white sm:text-4xl [&_.hl]:bg-none [&_.hl]:text-sun-400">
                <RichText text={a.homeVisit.title} />
              </h2>
              <p className="mt-4 text-white/65">{a.homeVisit.text}</p>
              <Link to={ROUTES.homeVisit} className="group/btn mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-brand-500 px-6 font-semibold shadow-cta transition-colors hover:bg-brand-600">
                <House className="h-4 w-4" aria-hidden="true" />
                {a.homeVisit.cta}
                <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
          </m.div>
        </div>
      </section>

      {/* Contacts strip */}
      <section aria-labelledby="about-contact" className="border-t border-line bg-mist py-16 sm:py-20">
        <Reveal className="container-x grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="eyebrow">{a.contact.eyebrow}</p>
            <h2 id="about-contact" className="mt-4 text-3xl font-extrabold leading-tight">
              <RichText text={a.contact.title} />
            </h2>
            <p className="mt-3 text-ink-500">{a.contact.text}</p>
          </div>
          <dl className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:col-span-5">
            <div className="bg-white p-5">
              <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">
                <Clock className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                {t.contact.hours}
              </dt>
              <dd className="mt-2 font-semibold text-ink-900">{fill(t.contact.hoursValue, { hours: contacts.hours })}</dd>
            </div>
            <div className="bg-white p-5">
              <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">
                <Phone className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                {t.contact.phones}
              </dt>
              {contacts.phones.map((phone) => (
                <dd key={phone} className="mt-2">
                  <a href={`tel:${phone}`} className="font-semibold tabular-nums text-ink-900 transition-colors hover:text-brand-600">
                    {prettyPhone(phone)}
                  </a>
                </dd>
              ))}
            </div>
          </dl>
          <div className="lg:col-span-2 lg:justify-self-end">
            <MoreLink to={ROUTES.contacts} label={a.contact.cta} />
          </div>
        </Reveal>
      </section>
    </>
  );
}
