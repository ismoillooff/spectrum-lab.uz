import { m } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check, UserRound } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ContactCta } from '../components/sections/ContactCta';
import { ProductCard } from '../components/sections/ProductCard';
import { SERVICES } from '../components/sections/Services';
import { Accordion } from '../components/ui/Accordion';
import { Button } from '../components/ui/Button';
import { MoreLink } from '../components/ui/MoreLink';
import { PageHeader } from '../components/ui/PageHeader';
import { Reveal, staggerChild, staggerParent } from '../components/ui/Reveal';
import { RichText } from '../components/ui/RichText';
import { SmartImage } from '../components/ui/SmartImage';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSiteActions } from '../hooks/useSiteActions';
import { ROUTES, serviceKeyBySlug, servicePath, type DetailServiceKey } from '../routes/paths';
import { useCart } from '../store/cart';
import { useCatalog } from '../store/catalog';
import { useLang, usePages, useT, useUi } from '../store/ui';
import { NotFoundPage } from './NotFoundPage';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Catalog categories shown as "related tests" on each service page. */
const RELATED: Record<DetailServiceKey, string[]> = {
  lab: ['hematology', 'biochemistry', 'hormones', 'allergy'],
  pcr: ['pcr'],
  uzd: ['uzd'],
};
const RELATED_LIMIT = 8;

/** `/services/:slug` — full page for one service (lab tests, PCR, ultrasound). */
export function ServiceDetailPage() {
  const key = serviceKeyBySlug(useParams().slug);
  return key ? <ServiceDetail serviceKey={key} /> : <NotFoundPage />;
}

function ServiceDetail({ serviceKey: key }: { serviceKey: DetailServiceKey }) {
  const t = useT();
  const p = usePages();
  const lang = useLang();
  const d = p.serviceDetail;
  const item = d.items[key];
  const svc = t.services.items[key];
  const details = p.services.details[key];
  const meta = SERVICES.find((s) => s.key === key)!;
  usePageMeta({ title: item.seoTitle, description: item.seoDescription });

  const { addToCart, showCategory, navigate } = useSiteActions();
  const products = useCatalog((s) => s.products);
  const categories = useCatalog((s) => s.categories);
  const lines = useCart((s) => s.lines);
  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const qtyById = useMemo(() => new Map(lines.map((l) => [l.productId, l.qty])), [lines]);
  const related = useMemo(() => {
    const list = products.filter((x) => RELATED[key].includes(x.categoryId));
    return [...list.filter((x) => x.popular), ...list.filter((x) => !x.popular)].slice(0, RELATED_LIMIT);
  }, [products, key]);
  // "Barcha tahlillar" opens the catalog pre-filtered when the service maps to one category.
  const catalogCategory = RELATED[key].length === 1 ? RELATED[key][0] : 'all';
  const others = SERVICES.filter((s) => s.key !== key);

  return (
    <>
      <PageHeader
        eyebrow={svc.title}
        title={item.title}
        subtitle={item.subtitle}
        crumb={svc.title}
        parent={{ label: t.nav.services, to: ROUTES.services }}
        image={meta.image}
        aside={
          <div className="flex items-center gap-3 rounded-xl border border-white/60 bg-white/90 p-4 shadow-lift backdrop-blur-md">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-brand-500 text-white">
              <meta.Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold leading-snug text-ink-900">{details.tagline}</p>
          </div>
        }
      >
        <dl className="grid grid-cols-3 gap-2 sm:max-w-lg sm:gap-3">
          {item.facts.map((f) => (
            <div key={f.label} className="rounded-xl border border-line bg-white/80 p-3 shadow-card backdrop-blur sm:p-4">
              <dt className="sr-only">{f.label}</dt>
              <dd className="font-display text-base font-extrabold leading-tight text-ink-950 sm:text-lg">{f.value}</dd>
              <dd className="mt-1 text-[0.72rem] leading-snug text-ink-500 sm:text-xs">{f.label}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-col gap-3 xs:flex-row">
          <Button size="lg" onClick={() => showCategory(catalogCategory)} trailing={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
            {item.cta}
          </Button>
          <Button size="lg" variant="secondary" onClick={() => navigate(ROUTES.contacts)}>
            {d.consult}
          </Button>
        </div>
      </PageHeader>

      {/* About + who it's for / what's included */}
      <section aria-labelledby="svc-about" className="border-t border-line bg-white py-20 sm:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow">{d.about}</p>
            <h2 id="svc-about" className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              {svc.title}
            </h2>
            <div className="mt-6 space-y-4 text-[1.02rem] leading-relaxed text-ink-600">
              {item.overview.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.1}>
            <div className="grid gap-8 rounded-2xl border border-line bg-mist p-7 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
                  <UserRound className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                  {p.services.forWhom}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {details.for.map((line) => (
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
                  {details.includes.map((line) => (
                    <li key={line} className="flex items-start gap-2.5 text-[0.95rem] text-ink-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Related tests with live prices */}
      {related.length > 0 && (
        <section aria-labelledby="svc-related" className="relative border-t border-line bg-mist py-20 sm:py-24">
          <div aria-hidden="true" className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-72 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
          <div className="container-x relative">
            <Reveal className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="eyebrow">{d.relatedEyebrow}</p>
                <h2 id="svc-related" className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
                  <RichText text={d.relatedTitle} />
                </h2>
              </div>
              <MoreLink to={ROUTES.analyses} label={d.allTests} onClick={() => useUi.getState().setCatalogCategory(catalogCategory)} />
            </Reveal>
            <m.ul
              className={related.length > 2 ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid gap-4 sm:grid-cols-2 lg:max-w-3xl'}
              variants={staggerParent}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.1 }}
            >
              {related.map((product) => (
                <m.li key={product.id} variants={staggerChild}>
                  <ProductCard product={product} category={categoryById.get(product.categoryId)} qty={qtyById.get(product.id) ?? 0} lang={lang} t={t} onAdd={addToCart} />
                </m.li>
              ))}
            </m.ul>
          </div>
        </section>
      )}

      {/* Preparation + FAQ */}
      <section aria-labelledby="svc-prep" className="border-t border-line bg-white py-20 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{d.prepEyebrow}</p>
            <h2 id="svc-prep" className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              <RichText text={d.prepTitle} />
            </h2>
            <ol className="mt-8 space-y-5">
              {item.prep.map((step, i) => (
                <m.li
                  key={step}
                  className="flex gap-4"
                  initial={{ opacity: 0, x: -14 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ delay: 0.08 * i, duration: 0.5, ease: EASE }}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-brand-500 font-display text-sm font-extrabold text-brand-600">{i + 1}</span>
                  <p className="pt-1.5 text-[0.97rem] leading-relaxed text-ink-700">{step}</p>
                </m.li>
              ))}
            </ol>
          </Reveal>
          <Reveal className="lg:col-span-7" delay={0.1}>
            <p className="eyebrow">{d.faqEyebrow}</p>
            <h2 className="mb-8 mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              <RichText text={d.faqTitle} />
            </h2>
            <Accordion items={item.faq} />
          </Reveal>
        </div>
      </section>

      {/* Other services */}
      <section aria-labelledby="svc-other" className="border-t border-line bg-mist py-20 sm:py-24">
        <div className="container-x">
          <Reveal className="mb-10 max-w-2xl">
            <p className="eyebrow">{d.otherEyebrow}</p>
            <h2 id="svc-other" className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              <RichText text={d.otherTitle} />
            </h2>
          </Reveal>
          <m.ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" variants={staggerParent} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }}>
            {others.map(({ key: k, image, Icon }) => (
              <m.li key={k} variants={staggerChild}>
                <Link
                  to={servicePath(k)}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white shadow-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <SmartImage src={image} alt="" sizes="(min-width:1024px) 300px, (min-width:640px) 50vw, 100vw" className="block h-full w-full" imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
                    <span className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-lg bg-white/95 text-brand-500 shadow-sm transition-colors duration-300 group-hover:bg-brand-500 group-hover:text-white">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="flex flex-1 items-center justify-between gap-3 p-4">
                    <span className="font-display font-bold text-ink-950">{t.services.items[k].title}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-brand-500 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </div>
                </Link>
              </m.li>
            ))}
          </m.ul>
        </div>
      </section>

      <div className="pt-20 sm:pt-24">
        <ContactCta />
      </div>
    </>
  );
}
