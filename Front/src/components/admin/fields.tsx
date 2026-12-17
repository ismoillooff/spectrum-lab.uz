import { useId, useState, type ReactNode } from 'react';
import { LANG_LABELS } from '../../data/translations';
import { LANGS, type Lang, type LocalizedText } from '../../types';
import { cn } from '../../utils/cn';

export function Field({ label, htmlFor, hint, error, children, className }: { label: string; htmlFor?: string; hint?: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="label">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-ink-400">{hint}</p>}
      {error && <p className="mt-1.5 text-xs font-medium text-brand-600">{error}</p>}
    </div>
  );
}

/** Text input with UZ/RU/KZ/KG/TJ tabs. UZ is required; empty languages fall back on the site. */
export function LocalizedField({
  label,
  value,
  onChange,
  multiline = false,
  hint,
  error,
}: {
  label: string;
  value: LocalizedText;
  onChange: (value: LocalizedText) => void;
  multiline?: boolean;
  hint?: string;
  error?: string;
}) {
  const [active, setActive] = useState<Lang>('uz');
  const id = useId();
  const current = value[active] ?? '';
  const set = (text: string) => onChange({ ...value, [active]: text } as LocalizedText);

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-ink-800">
          {label} <span className="text-ink-400">· {LANG_LABELS[active].short}</span>
        </label>
        <div className="flex gap-0.5 rounded-md bg-mist p-0.5" role="tablist" aria-label={label}>
          {LANGS.map((code) => (
            <button
              key={code}
              type="button"
              role="tab"
              aria-selected={code === active}
              onClick={() => setActive(code)}
              className={cn(
                'relative h-7 rounded px-2 text-[0.72rem] font-bold transition-colors',
                code === active ? 'bg-white text-brand-600 shadow-sm' : 'text-ink-500 hover:text-ink-900',
              )}
            >
              {LANG_LABELS[code].short}
              {code !== 'uz' && !value[code]?.trim() && <span className="absolute right-0.5 top-0.5 h-1 w-1 rounded-full bg-ink-400/50" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
      {multiline ? (
        <textarea id={id} className="field min-h-20 resize-y" rows={3} value={current} onChange={(e) => set(e.target.value)} aria-invalid={(!!error && active === 'uz') || undefined} />
      ) : (
        <input id={id} className="field" value={current} onChange={(e) => set(e.target.value)} aria-invalid={(!!error && active === 'uz') || undefined} />
      )}
      {hint && !error && <p className="mt-1.5 text-xs text-ink-400">{hint}</p>}
      {error && <p className="mt-1.5 text-xs font-medium text-brand-600">{error}</p>}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn('relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200', checked ? 'bg-emerald-500' : 'bg-line-strong')}
    >
      <span className={cn('inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200', checked ? 'translate-x-[22px]' : 'translate-x-0.5')} />
    </button>
  );
}

export function IconButton({ label, onClick, children, tone = 'default', disabled }: { label: string; onClick: () => void; children: ReactNode; tone?: 'default' | 'danger'; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      disabled={disabled}
      className={cn(
        'grid h-9 w-9 place-items-center rounded-lg border border-transparent transition-colors disabled:opacity-30',
        tone === 'danger' ? 'text-ink-400 hover:border-brand-100 hover:bg-brand-50 hover:text-brand-600' : 'text-ink-500 hover:border-line hover:bg-white hover:text-ink-900',
      )}
    >
      {children}
    </button>
  );
}

export function EmptyRow({ text }: { text: string }) {
  return <div className="rounded-xl border border-dashed border-line-strong bg-white px-6 py-12 text-center text-sm text-ink-400">{text}</div>;
}
