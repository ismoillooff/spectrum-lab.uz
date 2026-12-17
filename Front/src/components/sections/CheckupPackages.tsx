import { m } from 'motion/react';
import { ArrowRight, Check, Clock3, HeartPulse, MessageCircle, Plus, Sparkles, Users } from 'lucide-react';
import { useMemo } from 'react';
import { CHECKUP_CATEGORY_ID } from '../../data/initialData';
import { useSiteActions } from '../../hooks/useSiteActions';
import { useCart } from '../../store/cart';
import { useCatalog } from '../../store/catalog';
import { ROUTES } from '../../routes/paths';
import { useLang, usePages, useT } from '../../store/ui';
import { cn } from '../../utils/cn';
import { formatPrice, formatTurnaround } from '../../utils/format';
import { fill, localize } from '../../utils/localize';
import { Button } from '../ui/Button';
import { MoreLink } from '../ui/MoreLink';
import { Reveal, staggerChild, staggerParent } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';

const VISIBLE_INCLUDES = 5;

interface Props {
  /** Show only the first N packages (home-page preview) with a "Batafsil" link to /checkup. */
  limit?: number;
  showHeading?: boolean;
  showConsult?: boolean;
}

export function CheckupPackages({ limit, showHeading = true, showConsult = true }: Props) {
  const t = useT();
  const pg = usePages();
  const lang = useLang();
  const products = useCatalog((s) => s.products);
  const lines = useCart((s) => s.lines);
  const { addToCart, navigate } = useSiteActions();

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const packages = useMemo(() => {
    const all = products.filter((p) => p.categoryId === CHECKUP_CATEGORY_ID);
    return limit ? all.slice(0, limit) : all;
  }, [products, limit]);
  const inCart = useMemo(() => new Set(lines.map((l) => l.productId)), [lines]);

  if (!packages.length) return <div id={CHECKUP_CATEGORY_ID} />;

  return (
    <section
      id={CHECKUP_CATEGORY_ID}
      aria-labelledby={showHeading ? 'checkup-title' : undefined}
      aria-label={showHeading ? undefined : t.checkup.eyebrow}
      className={cn('scroll-mt-16 bg-white', showHeading ? 'py-20 sm:py-24 lg:py-28' : 'pb-20 pt-4 sm:pb-24 lg:pb-28')}
    >
      <div className="container-x">
        {showHeading && (
          <SectionHeading
            id="checkup-title"
            eyebrow={t.checkup.eyebrow}
            title={t.checkup.title}
            subtitle={t.checkup.subtitle}
            aside={limit ? <MoreLink to={ROUTES.checkup} label={pg.common.allCheckups} /> : undefined}
          />
        )}

        <m.ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-4" variants={staggerParent} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }}>
          {packages.map((pkg, i) => {
            const included = (pkg.includes ?? []).map((id) => byId.get(id)).filter((p) => !!p);
            const persons = Math.max(1, pkg.persons ?? 1);
            const separately = included.reduce((sum, p) => sum + p.price, 0) * persons;
            const saving = separately - pkg.price;
            const featured = i === 0;
            const added = inCart.has(pkg.id);
            return (
              <m.li key={pkg.id} variants={staggerChild} className="h-full">
                <article
                  className={cn(
                    'group relative flex h-full flex-col rounded-xl border bg-white p-6 transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:shadow-lift',
                    featured ? 'border-ink-900 shadow-lift' : 'border-line shadow-card hover:border-brand-200',
                  )}
                >
                  {featured && <span aria-hidden="true" className="absolute inset-x-6 top-0 h-[3px] rounded-b bg-brand-500" />}
                  <div className="flex items-start justify-between gap-3">
                    <span className={cn('grid h-11 w-11 place-items-center rounded-lg', featured ? 'bg-brand-500 text-white' : 'bg-brand-50 text-brand-600')}>
                      <HeartPulse className="h-5 w-5" aria-hidden="true" />
                    </span>
                    {pkg.popular && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-sun-300 px-2 py-1 text-[0.7rem] font-bold text-ink-950">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        {t.catalog.popular}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-5 text-xl font-extrabold">{localize(pkg.name, lang)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{localize(pkg.description, lang)}</p>

                  <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8rem] text-ink-500">
                    <span className="inline-flex items-center gap-1 font-semibold text-ink-800">{fill(t.checkup.tests, { n: included.length })}</span>
                    {persons > 1 && (
                      <>
                        <span className="h-3 w-px bg-line-strong" aria-hidden="true" />
                        <span className="inline-flex items-center gap-1 font-semibold text-brand-600">
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                          {fill(pg.checkup.persons, { n: persons })}
                        </span>
                      </>
                    )}
                    <span className="h-3 w-px bg-line-strong" aria-hidden="true" />
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatTurnaround(pkg.turnaroundHours, t.catalog.units)}
                    </span>
                  </div>

                  {included.length > 0 && (
                    <div className="mt-5 border-t border-line pt-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">{t.checkup.includes}</p>
                      <ul className="mt-3 space-y-2">
                        {included.slice(0, VISIBLE_INCLUDES).map((p) => (
                          <li key={p.id} className="flex items-start gap-2 text-sm text-ink-700">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" aria-hidden="true" />
                            <span className="min-w-0">{localize(p.name, lang)}</span>
                          </li>
                        ))}
                      </ul>
                      {included.length > VISIBLE_INCLUDES && (
                        <p className="mt-2 pl-6 text-sm font-medium text-ink-400">+ {fill(t.checkup.more, { n: included.length - VISIBLE_INCLUDES })}</p>
                      )}
                    </div>
                  )}

                  <div className="mt-auto pt-6">
                    {saving > 0 && (
                      <div className="mb-2 flex flex-wrap items-center gap-2 text-sm">
                        <span className="text-ink-400 line-through decoration-brand-500/60">{formatPrice(separately, lang)}</span>
                        <span className="rounded bg-sun-200 px-1.5 py-0.5 text-xs font-bold text-ink-900">{fill(t.checkup.save, { sum: formatPrice(saving, lang) })}</span>
                      </div>
                    )}
                    <p className="font-display text-[1.7rem] font-extrabold tracking-tight text-ink-950">{formatPrice(pkg.price, lang)}</p>
                    <Button
                      className="mt-4 w-full"
                      variant={added ? 'dark' : featured ? 'primary' : 'secondary'}
                      onClick={() => addToCart(pkg.id)}
                      icon={added ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
                    >
                      {added ? t.checkup.added : t.checkup.choose}
                    </Button>
                  </div>
                </article>
              </m.li>
            );
          })}
        </m.ul>

        {showConsult && (
        <Reveal className="mt-8 flex flex-col items-start gap-5 rounded-xl border border-line bg-mist p-6 sm:flex-row sm:items-center sm:p-7">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-brand-500 shadow-card">
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="flex-1">
            <p className="font-display text-lg font-bold text-ink-950">{t.checkup.consult}</p>
            <p className="mt-1 text-sm text-ink-500">{t.checkup.consultText}</p>
          </div>
          <Button variant="dark" onClick={() => navigate(ROUTES.contacts)} trailing={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
            {t.checkup.consultCta}
          </Button>
        </Reveal>
        )}
      </div>
    </section>
  );
}
