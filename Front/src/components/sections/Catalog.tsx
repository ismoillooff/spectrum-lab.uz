import { AnimatePresence, m } from 'motion/react';
import { ArrowDownUp, ChevronDown, LayoutGrid, Search, SearchX, X } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useSiteActions } from '../../hooks/useSiteActions';
import { useCart } from '../../store/cart';
import { useCatalog } from '../../store/catalog';
import { useLang, useT, useUi } from '../../store/ui';
import type { Product } from '../../types';
import { cn } from '../../utils/cn';
import { fill, localize } from '../../utils/localize';
import { Button } from '../ui/Button';
import { CategoryIcon } from '../ui/CategoryIcon';
import { Reveal, staggerChild, staggerParent } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';
import { ProductCard } from './ProductCard';

type Sort = 'popular' | 'priceAsc' | 'priceDesc' | 'name';
// Shorter first page on phones keeps the single-column list from becoming an endless scroll.
const PAGE = typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches ? 6 : 12;

const normalize = (s: string) => s.toLowerCase().replace(/[‘’'`ʻʼ]/g, '').replace(/\s+/g, ' ').trim();

/** Full catalog (search, filters, sort, grid). `showHeading=false` when the page header already titles it. */
export function Catalog({ showHeading = true }: { showHeading?: boolean }) {
  const t = useT();
  const lang = useLang();
  const categories = useCatalog((s) => s.categories);
  const products = useCatalog((s) => s.products);
  const lines = useCart((s) => s.lines);
  const category = useUi((s) => s.catalogCategory);
  const setCategory = useUi((s) => s.setCatalogCategory);
  const { addToCart } = useSiteActions();

  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('popular');
  const [limit, setLimit] = useState(PAGE);
  const deferredQuery = useDeferredValue(query);

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const qtyById = useMemo(() => new Map(lines.map((l) => [l.productId, l.qty])), [lines]);
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1);
    return map;
  }, [products]);

  // Unknown category (e.g. deleted in admin) → fall back to "all".
  const activeCategory = category === 'all' || categoryById.has(category) ? category : 'all';

  const filtered = useMemo(() => {
    const q = normalize(deferredQuery);
    const matches = (p: Product) => {
      if (!q) return true;
      const haystack = [p.name.uz, p.name.ru, localize(p.name, lang), localize(p.description, lang)].filter(Boolean).join(' ');
      return normalize(haystack).includes(q);
    };
    const list = products.filter((p) => (activeCategory === 'all' || p.categoryId === activeCategory) && matches(p));
    const byName = (a: Product, b: Product) => localize(a.name, lang).localeCompare(localize(b.name, lang));
    switch (sort) {
      case 'priceAsc':
        return list.sort((a, b) => a.price - b.price);
      case 'priceDesc':
        return list.sort((a, b) => b.price - a.price);
      case 'name':
        return list.sort(byName);
      default:
        return list.sort((a, b) => Number(!!b.popular) - Number(!!a.popular));
    }
  }, [products, activeCategory, deferredQuery, sort, lang]);

  useEffect(() => setLimit(PAGE), [activeCategory, deferredQuery, sort]);

  const visible = filtered.slice(0, limit);
  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setSort('popular');
  };

  const chips = [{ id: 'all', label: t.catalog.all, count: products.length, icon: null }].concat(
    categories.map((c) => ({ id: c.id, label: localize(c.name, lang), count: counts.get(c.id) ?? 0, icon: c.icon as never })),
  );

  return (
    <section
      id="catalog"
      aria-labelledby={showHeading ? 'catalog-title' : undefined}
      aria-label={showHeading ? undefined : t.catalog.eyebrow}
      className={cn('relative scroll-mt-16 border-t border-line bg-mist', showHeading ? 'py-20 sm:py-24 lg:py-28' : 'pb-20 pt-8 sm:pb-24 sm:pt-10 lg:pb-28')}
    >
      <div aria-hidden="true" className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-80 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="container-x relative">
        {showHeading && <SectionHeading id="catalog-title" eyebrow={t.catalog.eyebrow} title={t.catalog.title} subtitle={t.catalog.subtitle} />}

        <Reveal className="sticky top-16 z-20 -mx-4 mb-8 border-y border-line bg-mist/90 px-4 py-3 backdrop-blur-md sm:static sm:mx-0 sm:rounded-xl sm:border sm:bg-white sm:p-3 sm:shadow-card sm:backdrop-blur-0">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
              <label htmlFor="catalog-search" className="sr-only">
                {t.catalog.searchLabel}
              </label>
              <input
                id="catalog-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.catalog.search}
                autoComplete="off"
                className="field h-11 pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label={t.catalog.clearSearch} className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-ink-400 hover:bg-mist hover:text-ink-800">
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="relative md:w-60">
              <ArrowDownUp className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
              <label htmlFor="catalog-sort" className="sr-only">
                {t.catalog.sortLabel}
              </label>
              <select id="catalog-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field h-11 cursor-pointer appearance-none pl-10 pr-9">
                {(Object.keys(t.catalog.sort) as Sort[]).map((key) => (
                  <option key={key} value={key}>
                    {t.catalog.sort[key]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
            </div>
          </div>

          <div className="relative mt-3 sm:mt-3">
            <div role="group" aria-label={t.catalog.categoriesLabel} className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" data-lenis-prevent-touch>
              {chips.map((chip) => {
                const selected = chip.id === activeCategory;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setCategory(chip.id)}
                    className={cn(
                      'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-[background-color,border-color,color] duration-200',
                      selected ? 'border-ink-900 bg-ink-900 text-white' : 'border-line bg-white text-ink-700 hover:border-ink-400',
                    )}
                  >
                    {chip.icon ? <CategoryIcon icon={chip.icon} className={cn('h-4 w-4', selected ? 'text-sun-400' : 'text-brand-500')} /> : <LayoutGrid className={cn('h-4 w-4', selected ? 'text-sun-400' : 'text-brand-500')} aria-hidden="true" />}
                    {chip.label}
                    <span className={cn('rounded px-1.5 text-[0.7rem] font-semibold tabular-nums', selected ? 'bg-white/15 text-white' : 'bg-mist text-ink-500')}>{chip.count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        <p className="mb-4 text-sm text-ink-500" aria-live="polite">
          {fill(t.catalog.results, { n: filtered.length })}
        </p>

        <AnimatePresence mode="wait" initial={false}>
          {visible.length ? (
            <m.ul
              key={`${activeCategory}|${sort}`}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              variants={staggerParent}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              {visible.map((p) => (
                <m.li key={p.id} variants={staggerChild}>
                  <ProductCard product={p} category={categoryById.get(p.categoryId)} qty={qtyById.get(p.id) ?? 0} lang={lang} t={t} onAdd={addToCart} />
                </m.li>
              ))}
            </m.ul>
          ) : (
            <m.div
              key="empty"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center rounded-xl border border-dashed border-line-strong bg-white px-6 py-16 text-center"
            >
              <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-500">
                <SearchX className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl font-bold">{t.catalog.emptyTitle}</h3>
              <p className="mt-2 max-w-sm text-ink-500">{t.catalog.emptyText}</p>
              <Button variant="secondary" className="mt-6" onClick={resetFilters}>
                {t.catalog.reset}
              </Button>
            </m.div>
          )}
        </AnimatePresence>

        {filtered.length > limit && (
          <div className="mt-10 flex justify-center">
            <Button variant="secondary" size="lg" onClick={() => setLimit((l) => l + PAGE)} trailing={<ChevronDown className="h-4 w-4" aria-hidden="true" />}>
              {t.catalog.showMore} ({filtered.length - limit})
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
