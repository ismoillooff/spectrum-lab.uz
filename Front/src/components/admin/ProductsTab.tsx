import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, FlaskConical, Pencil, Plus, Search, Star, Trash2, Wallet } from 'lucide-react';
import { memo, useEffect, useMemo, useState, type ReactNode } from 'react';
import { CHECKUP_CATEGORY_ID } from '../../data/initialData';
import { useCatalog } from '../../store/catalog';
import { useLang, useT, useUi } from '../../store/ui';
import type { Product } from '../../types';
import { cn, uid } from '../../utils/cn';
import { formatPrice, formatTurnaround, groupDigits } from '../../utils/format';
import { localize } from '../../utils/localize';
import { Button } from '../ui/Button';
import { CategoryIcon } from '../ui/CategoryIcon';
import { EmptyRow, Field, IconButton, LocalizedField, Toggle } from './fields';
import { ConfirmDialog, Modal } from './Modal';

const blank = (categoryId: string): Product => ({
  id: '',
  categoryId,
  name: { uz: '' },
  description: { uz: '' },
  price: 0,
  turnaroundHours: 24,
  popular: false,
});

/** Inline price editor: commits on blur / Enter, reverts on Escape. */
const PriceInput = memo(function PriceInput({ product, label }: { product: Product; label: string }) {
  const upsert = useCatalog((s) => s.upsertProduct);
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft === null) return;
    const value = Number(draft.replace(/\D/g, ''));
    if (Number.isFinite(value) && value !== product.price) upsert({ ...product, price: value });
    setDraft(null);
  };
  return (
    <input
      aria-label={`${label}: ${product.name.uz}`}
      inputMode="numeric"
      className="field h-9 w-32 px-2.5 text-right text-sm font-semibold tabular-nums"
      value={draft ?? groupDigits(product.price)}
      onFocus={() => setDraft(String(product.price))}
      onChange={(e) => setDraft(e.target.value.replace(/[^\d]/g, ''))}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
        if (e.key === 'Escape') setDraft(null);
      }}
    />
  );
});

type SortKey = 'name' | 'price' | 'turnaround';

/** Clickable column header with aria-sort. */
function SortHeader({ label, col, sort, onSort, align = 'left', className }: { label: string; col: SortKey; sort: { key: SortKey | null; dir: 1 | -1 }; onSort: (k: SortKey) => void; align?: 'left' | 'right'; className?: string }) {
  const active = sort.key === col;
  const Icon = active ? (sort.dir === 1 ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <th aria-sort={active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'} className={className}>
      <button type="button" onClick={() => onSort(col)} className={cn('inline-flex items-center gap-1 whitespace-nowrap uppercase tracking-wider transition-colors hover:text-ink-900', active && 'text-ink-900', align === 'right' && 'flex-row-reverse')}>
        {label}
        <Icon className={cn('h-3 w-3', !active && 'opacity-40')} aria-hidden="true" />
      </button>
    </th>
  );
}

function Stat({ icon, value, label }: { icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 shadow-card">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-50 text-brand-600">{icon}</span>
      <div>
        <p className="font-display text-lg font-extrabold leading-none text-ink-950">{value}</p>
        <p className="mt-1 text-xs text-ink-500">{label}</p>
      </div>
    </div>
  );
}

export function ProductsTab({ autoCreate = false }: { autoCreate?: boolean }) {
  const t = useT();
  const lang = useLang();
  const toast = useUi((s) => s.toast);
  const categories = useCatalog((s) => s.categories);
  const products = useCatalog((s) => s.products);
  const upsert = useCatalog((s) => s.upsertProduct);
  const remove = useCatalog((s) => s.deleteProduct);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [editing, setEditing] = useState<Product | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; price?: string; category?: string }>({});
  const [confirm, setConfirm] = useState<Product | null>(null);
  const [sort, setSort] = useState<{ key: SortKey | null; dir: 1 | -1 }>({ key: null, dir: 1 });
  const onSort = (key: SortKey) => setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: 1 }));

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) => (category === 'all' || p.categoryId === category) && (!q || [p.name.uz, p.name.ru ?? '', localize(p.name, lang)].join(' ').toLowerCase().includes(q)),
    );
  }, [products, category, query, lang]);

  const sorted = useMemo(() => {
    if (!sort.key) return filtered;
    const value = (p: Product) => (sort.key === 'price' ? p.price : sort.key === 'turnaround' ? p.turnaroundHours : localize(p.name, lang));
    return [...filtered].sort((a, b) => {
      const x = value(a);
      const y = value(b);
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * sort.dir;
    });
  }, [filtered, sort, lang]);
  const popularCount = filtered.filter((p) => p.popular).length;
  const avgPrice = filtered.length ? Math.round(filtered.reduce((s, p) => s + p.price, 0) / filtered.length / 1000) * 1000 : 0;

  const save = () => {
    if (!editing) return;
    const next = {
      name: editing.name.uz.trim() ? undefined : t.admin.required,
      price: editing.price > 0 ? undefined : t.admin.required,
      category: categoryById.has(editing.categoryId) ? undefined : t.admin.required,
    };
    setErrors(next);
    if (next.name || next.price || next.category) return;
    const product: Product = {
      ...editing,
      id: isNew ? uid('p-') : editing.id,
      includes: editing.categoryId === CHECKUP_CATEGORY_ID && editing.includes?.length ? editing.includes : undefined,
    };
    upsert(product);
    toast({ title: t.admin.saved, tone: 'success' });
    setEditing(null);
  };

  const openEditor = (p: Product, fresh: boolean) => {
    setEditing(structuredClone(p));
    setIsNew(fresh);
    setErrors({});
  };

  // "Yangi tahlil" quick action from the overview opens the create form straight away.
  useEffect(() => {
    if (autoCreate) openEditor(blank(categories[0]?.id ?? ''), true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
          <input type="search" aria-label={t.admin.search} placeholder={t.admin.search} className="field h-11 pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="relative md:w-56">
          <select aria-label={t.admin.category} className="field h-11 appearance-none pr-9" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">{t.admin.allCategories}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {localize(c.name, lang)}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
        </div>
        <Button onClick={() => openEditor(blank(category !== 'all' ? category : categories[0]?.id ?? ''), true)} icon={<Plus className="h-4 w-4" aria-hidden="true" />}>
          {t.admin.add}
        </Button>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Stat icon={<FlaskConical className="h-[18px] w-[18px]" aria-hidden="true" />} value={filtered.length} label={t.admin.stats.products} />
        <Stat icon={<Star className="h-[18px] w-[18px]" aria-hidden="true" />} value={popularCount} label={t.admin.popular} />
        <Stat icon={<Wallet className="h-[18px] w-[18px]" aria-hidden="true" />} value={formatPrice(avgPrice, lang)} label={t.admin.dash.avgPrice} />
      </div>

      {!filtered.length ? (
        <EmptyRow text={t.admin.empty} />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden rounded-xl border border-line bg-white shadow-card md:block">
            <table className="w-full border-separate border-spacing-0 text-sm [&_td]:border-b [&_td]:border-line [&_tr:last-child_td]:border-b-0">
              <thead className="text-left text-xs font-semibold text-ink-400 [&_th]:sticky [&_th]:top-16 [&_th]:z-10 [&_th]:border-b [&_th]:border-line [&_th]:bg-mist/95 [&_th]:px-4 [&_th]:py-3 [&_th]:backdrop-blur [&_th:first-child]:rounded-tl-xl [&_th:last-child]:rounded-tr-xl">
                <tr>
                  <SortHeader label={t.admin.name} col="name" sort={sort} onSort={onSort} className="w-[38%]" />
                  <th className="hidden uppercase tracking-wider lg:table-cell">{t.admin.category}</th>
                  <SortHeader label={t.catalog.ready} col="turnaround" sort={sort} onSort={onSort} className="hidden xl:table-cell" />
                  <SortHeader label={t.admin.price} col="price" sort={sort} onSort={onSort} align="right" className="text-right" />
                  <th className="text-center uppercase tracking-wider">{t.admin.popular}</th>
                  <th className="text-right">
                    <span className="sr-only">{t.admin.actions}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((p) => {
                  const cat = categoryById.get(p.categoryId);
                  return (
                    <tr key={p.id} className="transition-colors hover:bg-mist/50">
                      <td className="px-4 py-3">
                        <p className="min-w-[10rem] font-semibold leading-snug text-ink-900">{localize(p.name, lang)}</p>
                        <p className="truncate text-xs text-ink-400 lg:hidden">{cat ? localize(cat.name, lang) : '—'}</p>
                      </td>
                      <td className="hidden px-4 py-3 lg:table-cell">
                        {cat && (
                          <span className="inline-flex items-center gap-1.5 text-ink-600">
                            <CategoryIcon icon={cat.icon} className="h-4 w-4 text-brand-500" />
                            {localize(cat.name, lang)}
                          </span>
                        )}
                      </td>
                      <td className="hidden px-4 py-3 text-ink-500 xl:table-cell">{formatTurnaround(p.turnaroundHours, t.catalog.units)}</td>
                      <td className="px-4 py-2 text-right">
                        <PriceInput product={p} label={t.admin.price} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Toggle checked={!!p.popular} onChange={(v) => upsert({ ...p, popular: v })} label={`${t.admin.popular}: ${p.name.uz}`} />
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex justify-end">
                          <IconButton label={t.admin.edit} onClick={() => openEditor(p, false)}>
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </IconButton>
                          <IconButton label={t.admin.delete} tone="danger" onClick={() => setConfirm(p)}>
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </IconButton>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="space-y-3 md:hidden">
            {sorted.map((p) => {
              const cat = categoryById.get(p.categoryId);
              return (
                <li key={p.id} className="rounded-xl border border-line bg-white p-4">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-ink-900">
                        {localize(p.name, lang)}
                        {p.popular && <Star className="ml-1.5 inline h-3.5 w-3.5 fill-sun-400 text-sun-400" aria-label={t.admin.popular} />}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-400">
                        {cat ? localize(cat.name, lang) : '—'} · {formatTurnaround(p.turnaroundHours, t.catalog.units)}
                      </p>
                    </div>
                    <div className="flex shrink-0">
                      <IconButton label={t.admin.edit} onClick={() => openEditor(p, false)}>
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </IconButton>
                      <IconButton label={t.admin.delete} tone="danger" onClick={() => setConfirm(p)}>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </IconButton>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
                    <PriceInput product={p} label={t.admin.price} />
                    <label className="flex items-center gap-2 text-xs font-medium text-ink-500">
                      {t.admin.popular}
                      <Toggle checked={!!p.popular} onChange={(v) => upsert({ ...p, popular: v })} label={`${t.admin.popular}: ${p.name.uz}`} />
                    </label>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        size="lg"
        title={isNew ? t.admin.newProduct : t.admin.edit}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              {t.admin.cancel}
            </Button>
            <Button onClick={save}>{t.admin.save}</Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-5">
            <LocalizedField label={t.admin.name} value={editing.name} onChange={(name) => setEditing({ ...editing, name })} error={errors.name} />
            <LocalizedField label={t.admin.description} value={editing.description} onChange={(description) => setEditing({ ...editing, description })} multiline />
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label={t.admin.category} htmlFor="p-cat" error={errors.category}>
                <div className="relative">
                  <select id="p-cat" className="field appearance-none pr-9" value={editing.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {localize(c.name, lang)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
                </div>
              </Field>
              <Field label={t.admin.price} htmlFor="p-price" error={errors.price} hint={editing.price > 0 ? formatPrice(editing.price, lang) : undefined}>
                <input id="p-price" className="field tabular-nums" inputMode="numeric" value={editing.price || ''} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value.replace(/\D/g, '')) || 0 })} />
              </Field>
              <Field label={t.admin.turnaround} htmlFor="p-hours" hint={formatTurnaround(editing.turnaroundHours, t.catalog.units)}>
                <input id="p-hours" className="field tabular-nums" type="number" min={0.25} step={0.25} max={720} value={editing.turnaroundHours} onChange={(e) => setEditing({ ...editing, turnaroundHours: Math.max(0.25, Number(e.target.value) || 0.25) })} />
              </Field>
            </div>
            <label className="flex items-center justify-between gap-4 rounded-lg border border-line px-4 py-3">
              <span className="text-sm font-medium text-ink-800">{t.admin.popular}</span>
              <Toggle checked={!!editing.popular} onChange={(v) => setEditing({ ...editing, popular: v })} label={t.admin.popular} />
            </label>

            {editing.categoryId === CHECKUP_CATEGORY_ID && (
              <Field label={t.admin.includes}>
                <div className="grid max-h-56 gap-1.5 overflow-y-auto rounded-lg border border-line p-2 sm:grid-cols-2">
                  {products
                    .filter((p) => p.categoryId !== CHECKUP_CATEGORY_ID && p.id !== editing.id)
                    .map((p) => {
                      const checked = editing.includes?.includes(p.id) ?? false;
                      return (
                        <label key={p.id} className={cn('flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors', checked ? 'bg-brand-50 text-ink-900' : 'hover:bg-mist')}>
                          <input
                            type="checkbox"
                            className="h-4 w-4 accent-[var(--color-brand-500)]"
                            checked={checked}
                            onChange={() =>
                              setEditing({
                                ...editing,
                                includes: checked ? (editing.includes ?? []).filter((x) => x !== p.id) : [...(editing.includes ?? []), p.id],
                              })
                            }
                          />
                          <span className="min-w-0 truncate">{localize(p.name, lang)}</span>
                        </label>
                      );
                    })}
                </div>
              </Field>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        message={confirm ? localize(confirm.name, lang) : ''}
        confirmLabel={t.admin.delete}
        onConfirm={() => {
          if (!confirm) return;
          remove(confirm.id);
          toast({ title: t.admin.deleted, tone: 'info' });
        }}
      />
    </div>
  );
}
