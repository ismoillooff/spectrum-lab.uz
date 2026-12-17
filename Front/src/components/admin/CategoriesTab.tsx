import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useCatalog } from '../../store/catalog';
import { useLang, useT, useUi } from '../../store/ui';
import type { Category, CategoryIcon as IconKey } from '../../types';
import { cn, slugify, uid } from '../../utils/cn';
import { fill, localize } from '../../utils/localize';
import { Button } from '../ui/Button';
import { CATEGORY_ICONS, CategoryIcon } from '../ui/CategoryIcon';
import { EmptyRow, Field, IconButton, LocalizedField } from './fields';
import { ConfirmDialog, Modal } from './Modal';

const blank = (): Category => ({ id: '', name: { uz: '' }, icon: 'flask' });

export function CategoriesTab() {
  const t = useT();
  const lang = useLang();
  const toast = useUi((s) => s.toast);
  const categories = useCatalog((s) => s.categories);
  const products = useCatalog((s) => s.products);
  const upsert = useCatalog((s) => s.upsertCategory);
  const remove = useCatalog((s) => s.deleteCategory);

  const [editing, setEditing] = useState<Category | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState<Category | null>(null);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1);
    return map;
  }, [products]);

  const openNew = () => {
    setEditing(blank());
    setIsNew(true);
    setError('');
  };

  const save = () => {
    if (!editing) return;
    if (!editing.name.uz.trim()) return setError(t.admin.required);
    let id = editing.id;
    if (isNew) {
      id = slugify(editing.name.uz) || uid('cat-');
      if (categories.some((c) => c.id === id)) id = `${id}-${uid().slice(0, 4)}`;
    }
    upsert({ ...editing, id });
    toast({ title: t.admin.saved, tone: 'success' });
    setEditing(null);
  };

  const tryDelete = (c: Category) => {
    const n = counts.get(c.id) ?? 0;
    if (n > 0) return toast({ title: fill(t.admin.categoryInUse, { n }), tone: 'error' });
    setConfirm(c);
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-4">
        <p className="text-sm text-ink-500">
          {categories.length} {t.admin.tabs.categories.toLowerCase()}
        </p>
        <Button onClick={openNew} icon={<Plus className="h-4 w-4" aria-hidden="true" />}>
          {t.admin.add}
        </Button>
      </div>

      {categories.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((c) => (
            <li key={c.id} className="group flex items-center gap-4 rounded-xl border border-line bg-white p-4 transition-shadow hover:shadow-card">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                <CategoryIcon icon={c.icon} className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink-900">{localize(c.name, lang)}</p>
                <p className="text-xs text-ink-400">{fill(t.admin.productsCount, { n: counts.get(c.id) ?? 0 })}</p>
              </div>
              <div className="flex shrink-0">
                <IconButton
                  label={t.admin.edit}
                  onClick={() => {
                    setEditing(structuredClone(c));
                    setIsNew(false);
                    setError('');
                  }}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </IconButton>
                <IconButton label={t.admin.delete} tone="danger" onClick={() => tryDelete(c)}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </IconButton>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyRow text={t.admin.empty} />
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={isNew ? t.admin.newCategory : t.admin.edit}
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
            <LocalizedField
              label={t.admin.name}
              value={editing.name}
              onChange={(name) => {
                setEditing({ ...editing, name });
                if (name.uz.trim()) setError('');
              }}
              error={error}
            />
            <Field label={t.admin.icon}>
              <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label={t.admin.icon}>
                {(Object.keys(CATEGORY_ICONS) as IconKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={editing.icon === key}
                    aria-label={key}
                    onClick={() => setEditing({ ...editing, icon: key })}
                    className={cn(
                      'grid h-12 place-items-center rounded-lg border transition-colors',
                      editing.icon === key ? 'border-brand-500 bg-brand-50 text-brand-600' : 'border-line text-ink-500 hover:border-ink-400',
                    )}
                  >
                    <CategoryIcon icon={key} className="h-5 w-5" />
                  </button>
                ))}
              </div>
            </Field>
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
