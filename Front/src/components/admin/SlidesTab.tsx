import { ArrowDown, ArrowUp, ChevronDown, Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { IMAGE_LIBRARY, imageSources, isImageKey, type ImageKey } from '../../data/images';
import { useCatalog } from '../../store/catalog';
import { useLang, useT, useUi } from '../../store/ui';
import type { CtaAction, HeroCta, HeroSlide } from '../../types';
import { cn, uid } from '../../utils/cn';
import { localize } from '../../utils/localize';
import { Button } from '../ui/Button';
import { RichText } from '../ui/RichText';
import { SmartImage } from '../ui/SmartImage';
import { EmptyRow, Field, IconButton, LocalizedField, Toggle } from './fields';
import { ConfirmDialog, Modal } from './Modal';

const ACTIONS: CtaAction[] = ['catalog', 'homeVisit', 'checkup', 'cart', 'contact', 'consult', 'sng'];

const blank = (): HeroSlide => ({
  id: '',
  image: 'hero-lab-reception',
  active: true,
  eyebrow: { uz: '' },
  title: { uz: '' },
  subtitle: { uz: '' },
  primaryCta: { action: 'catalog', label: { uz: 'Tahlil tanlash', ru: 'Выбрать анализ' } },
  secondaryCta: { action: 'contact', label: { uz: 'Bog‘lanish', ru: 'Связаться' } },
});

function CtaEditor({ label, value, onChange }: { label: string; value: HeroCta; onChange: (v: HeroCta) => void }) {
  const t = useT();
  return (
    <fieldset className="rounded-lg border border-line p-4">
      <legend className="px-1 text-sm font-semibold text-ink-900">{label}</legend>
      <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
        <LocalizedField label={t.admin.ctaText} value={value.label} onChange={(l) => onChange({ ...value, label: l })} />
        <Field label={t.admin.action}>
          <div className="relative">
            <select aria-label={t.admin.action} className="field appearance-none pr-9" value={value.action} onChange={(e) => onChange({ ...value, action: e.target.value as CtaAction })}>
              {ACTIONS.map((a) => (
                <option key={a} value={a}>
                  {t.admin.actionsMap[a]}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
          </div>
        </Field>
      </div>
    </fieldset>
  );
}

export function SlidesTab({ autoCreate = false }: { autoCreate?: boolean }) {
  const t = useT();
  const lang = useLang();
  const toast = useUi((s) => s.toast);
  const slides = useCatalog((s) => s.slides);
  const upsert = useCatalog((s) => s.upsertSlide);
  const remove = useCatalog((s) => s.deleteSlide);
  const toggle = useCatalog((s) => s.toggleSlide);
  const move = useCatalog((s) => s.moveSlide);

  const [editing, setEditing] = useState<HeroSlide | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState<HeroSlide | null>(null);
  const activeCount = slides.filter((s) => s.active).length;

  const guardLastActive = (s: HeroSlide) => s.active && activeCount <= 1;

  // "Yangi slayd" quick action from the overview opens the create form straight away.
  useEffect(() => {
    if (!autoCreate) return;
    setEditing(blank());
    setIsNew(true);
    setError('');
  }, [autoCreate]);

  const save = () => {
    if (!editing) return;
    if (!editing.title.uz.trim()) return setError(t.admin.required);
    if (!isNew && !editing.active && guardLastActive(slides.find((s) => s.id === editing.id)!)) {
      return toast({ title: t.admin.lastSlide, tone: 'error' });
    }
    upsert({ ...editing, id: isNew ? uid('slide-') : editing.id });
    toast({ title: t.admin.saved, tone: 'success' });
    setEditing(null);
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-4">
        <p className="text-sm text-ink-500">
          {activeCount} / {slides.length} {t.admin.active.toLowerCase()}
        </p>
        <Button
          onClick={() => {
            setEditing(blank());
            setIsNew(true);
            setError('');
          }}
          icon={<Plus className="h-4 w-4" aria-hidden="true" />}
        >
          {t.admin.add}
        </Button>
      </div>

      {!slides.length && <EmptyRow text={t.admin.empty} />}
      <ul className="space-y-3">
        {slides.map((s, i) => (
          <li key={s.id} className={cn('flex flex-col gap-4 rounded-xl border bg-white p-3 transition-opacity sm:flex-row sm:items-center', s.active ? 'border-line' : 'border-dashed border-line-strong opacity-70')}>
            <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-lg bg-mist sm:w-44">
              <SmartImage src={s.image} sizes="200px" className="block h-full w-full" />
              <span className="absolute left-2 top-2 rounded bg-ink-950/80 px-1.5 py-0.5 font-mono text-[0.68rem] font-bold text-white">{String(i + 1).padStart(2, '0')}</span>
            </div>
            <div className="min-w-0 flex-1 px-1 sm:px-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">{localize(s.eyebrow, lang) || '—'}</p>
              <p className="mt-1 line-clamp-2 font-display font-bold text-ink-950">
                <RichText text={localize(s.title, lang)} />
              </p>
              <p className="mt-1 truncate text-sm text-ink-500">{localize(s.subtitle, lang)}</p>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-line pt-3 sm:border-0 sm:pt-0">
              <label className="flex items-center gap-2 text-xs font-medium text-ink-500">
                <Toggle
                  checked={s.active}
                  label={`${t.admin.active}: ${s.title.uz}`}
                  onChange={() => {
                    if (guardLastActive(s)) return toast({ title: t.admin.lastSlide, tone: 'error' });
                    toggle(s.id);
                  }}
                />
                <span className="w-16">{s.active ? t.admin.active : t.admin.inactive}</span>
              </label>
              <div className="flex">
                <IconButton label={t.admin.moveUp} onClick={() => move(s.id, -1)} disabled={i === 0}>
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </IconButton>
                <IconButton label={t.admin.moveDown} onClick={() => move(s.id, 1)} disabled={i === slides.length - 1}>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </IconButton>
                <IconButton
                  label={t.admin.edit}
                  onClick={() => {
                    setEditing(structuredClone(s));
                    setIsNew(false);
                    setError('');
                  }}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </IconButton>
                <IconButton
                  label={t.admin.delete}
                  tone="danger"
                  onClick={() => (guardLastActive(s) ? toast({ title: t.admin.lastSlide, tone: 'error' }) : setConfirm(s))}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </IconButton>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        size="lg"
        title={isNew ? t.admin.newSlide : t.admin.edit}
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
            <Field label={t.admin.image}>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5" role="radiogroup" aria-label={t.admin.image}>
                {(Object.keys(IMAGE_LIBRARY) as ImageKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={editing.image === key}
                    aria-label={IMAGE_LIBRARY[key].alt}
                    onClick={() => setEditing({ ...editing, image: key })}
                    className={cn('relative aspect-[16/10] overflow-hidden rounded-md border-2 transition-colors', editing.image === key ? 'border-brand-500' : 'border-transparent hover:border-line-strong')}
                  >
                    <img src={imageSources(key).thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
              <input
                aria-label={t.admin.imageUrl}
                placeholder={t.admin.imageUrl}
                className="field mt-2 text-sm"
                value={isImageKey(editing.image) ? '' : editing.image}
                onChange={(e) => setEditing({ ...editing, image: e.target.value.trim() || 'hero-lab-reception' })}
              />
            </Field>
            <LocalizedField label={t.admin.eyebrow} value={editing.eyebrow} onChange={(eyebrow) => setEditing({ ...editing, eyebrow })} />
            <LocalizedField
              label={t.admin.slideTitle}
              value={editing.title}
              hint={t.admin.slideTitleHint}
              error={error}
              onChange={(title) => {
                setEditing({ ...editing, title });
                if (title.uz.trim()) setError('');
              }}
            />
            <LocalizedField label={t.admin.subtitle2} value={editing.subtitle} onChange={(subtitle) => setEditing({ ...editing, subtitle })} multiline />
            <CtaEditor label={t.admin.primaryCta} value={editing.primaryCta} onChange={(primaryCta) => setEditing({ ...editing, primaryCta })} />
            <CtaEditor label={t.admin.secondaryCta} value={editing.secondaryCta} onChange={(secondaryCta) => setEditing({ ...editing, secondaryCta })} />
            <label className="flex items-center justify-between gap-4 rounded-lg border border-line px-4 py-3">
              <span className="text-sm font-medium text-ink-800">{t.admin.active}</span>
              <Toggle checked={editing.active} onChange={(v) => setEditing({ ...editing, active: v })} label={t.admin.active} />
            </label>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        message={confirm ? localize(confirm.title, lang).replace(/\*/g, '') : ''}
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
