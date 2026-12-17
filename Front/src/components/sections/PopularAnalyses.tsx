import { m } from 'motion/react';
import { useMemo } from 'react';
import { CHECKUP_CATEGORY_ID } from '../../data/initialData';
import { useSiteActions } from '../../hooks/useSiteActions';
import { ROUTES } from '../../routes/paths';
import { useCart } from '../../store/cart';
import { useCatalog } from '../../store/catalog';
import { useLang, usePages, useT } from '../../store/ui';
import { MoreLink } from '../ui/MoreLink';
import { staggerChild, staggerParent } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';
import { ProductCard } from './ProductCard';

const LIMIT = 8;

/** Home-page preview of popular single tests (packages have their own section). */
export function PopularAnalyses() {
  const t = useT();
  const p = usePages();
  const lang = useLang();
  const products = useCatalog((s) => s.products);
  const categories = useCatalog((s) => s.categories);
  const lines = useCart((s) => s.lines);
  const { addToCart } = useSiteActions();

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const qtyById = useMemo(() => new Map(lines.map((l) => [l.productId, l.qty])), [lines]);
  const popular = useMemo(() => {
    const singles = products.filter((x) => x.categoryId !== CHECKUP_CATEGORY_ID);
    return [...singles.filter((x) => x.popular), ...singles.filter((x) => !x.popular)].slice(0, LIMIT);
  }, [products]);

  return (
    <section aria-labelledby="popular-title" className="relative border-t border-line bg-mist py-20 sm:py-24 lg:py-28">
      <div aria-hidden="true" className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-80 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="container-x relative">
        <SectionHeading
          id="popular-title"
          eyebrow={p.home.popular.eyebrow}
          title={p.home.popular.title}
          subtitle={p.home.popular.subtitle}
          aside={<MoreLink to={ROUTES.analyses} label={p.common.allAnalyses} />}
        />
        <m.ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" variants={staggerParent} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }}>
          {popular.map((product) => (
            <m.li key={product.id} variants={staggerChild}>
              <ProductCard product={product} category={categoryById.get(product.categoryId)} qty={qtyById.get(product.id) ?? 0} lang={lang} t={t} onAdd={addToCart} />
            </m.li>
          ))}
        </m.ul>
      </div>
    </section>
  );
}
