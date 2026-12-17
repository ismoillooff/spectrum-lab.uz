import { Check, Clock3, Plus, Star } from 'lucide-react';
import { memo } from 'react';
import type { Dict } from '../../data/translations';
import type { Category, Lang, Product } from '../../types';
import { cn } from '../../utils/cn';
import { formatPrice, formatTurnaround } from '../../utils/format';
import { fill, localize } from '../../utils/localize';
import { CategoryIcon } from '../ui/CategoryIcon';

interface Props {
  product: Product;
  category?: Category;
  qty: number;
  lang: Lang;
  t: Dict;
  onAdd: (id: string) => void;
}

export const ProductCard = memo(function ProductCard({ product, category, qty, lang, t, onAdd }: Props) {
  const name = localize(product.name, lang);
  const inCart = qty > 0;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white p-5 shadow-card transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-brand-500 transition-transform duration-300 ease-out group-hover:scale-y-100" />

      <div className="flex items-center justify-between gap-2">
        {category && (
          <span className="inline-flex min-w-0 items-center gap-1.5 rounded-md bg-mist px-2 py-1 text-[0.72rem] font-semibold text-ink-600">
            <CategoryIcon icon={category.icon} className="h-3.5 w-3.5 shrink-0 text-brand-500" />
            <span className="truncate">{localize(category.name, lang)}</span>
          </span>
        )}
        {product.popular && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-sun-300 px-2 py-1 text-[0.7rem] font-bold text-ink-950">
            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
            {t.catalog.popular}
          </span>
        )}
      </div>

      <h3 className="mt-4 line-clamp-2 min-h-[2.6em] text-[1.05rem] font-bold leading-snug">{name}</h3>
      <p className="mt-2 line-clamp-2 min-h-[2.8em] text-sm leading-relaxed text-ink-500">{localize(product.description, lang)}</p>

      <p className="mt-4 flex items-center gap-1.5 border-t border-dashed border-line pt-4 text-[0.8rem] text-ink-500">
        <Clock3 className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
        {t.catalog.ready}:
        <span className="font-semibold text-ink-800">{formatTurnaround(product.turnaroundHours, t.catalog.units)}</span>
      </p>

      <div className="mt-auto flex items-end justify-between gap-3 pt-4">
        <p className="font-display text-xl font-extrabold tracking-tight text-ink-950">{formatPrice(product.price, lang)}</p>
        <button
          type="button"
          onClick={() => onAdd(product.id)}
          aria-label={fill(t.catalog.addAria, { name })}
          className={cn(
            'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold transition-[background-color,color,transform] duration-200 active:scale-95',
            inCart ? 'bg-ink-900 text-white hover:bg-ink-800' : 'bg-brand-500 text-white shadow-cta hover:bg-brand-600',
          )}
        >
          {inCart ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" aria-hidden="true" />}
          {inCart ? fill(t.catalog.inCart, { n: qty }) : t.catalog.add}
        </button>
      </div>
    </article>
  );
});
