import { m } from 'motion/react';
import { Check, Clock, Code2, ExternalLink, Info, Map as MapIcon, MapPin, Navigation, Phone, RotateCcw, Save, Share2 } from 'lucide-react';
import { useEffect, useId, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { useAuth } from '../../store/auth';
import { DEFAULT_SETTINGS, useSettings, type SaveResult, type SiteSettings } from '../../store/settings';
import { useT, useUi } from '../../store/ui';
import { cn } from '../../utils/cn';
import { mapLinkFromEmbed, normalizeInstagram, normalizeMap, normalizeMapEmbed, normalizePhone, normalizeTelegram, normalizeWhatsApp, safeHref, type Normalized } from '../../utils/links';
import { fill } from '../../utils/localize';
import { maskPhone, prettyPhone } from '../../utils/phone';
import { InstagramIcon, TelegramIcon, WhatsAppIcon } from '../ui/BrandIcons';
import { Button } from '../ui/Button';
import { MapFrame } from '../ui/MapFrame';
import { ConfirmDialog } from './Modal';

type Key = keyof SiteSettings;

/** How each field is validated / canonicalised before saving. */
const NORMALIZERS: Record<Key, (v: string) => Normalized> = {
  phone1: (v) => (v.trim() ? normalizePhone(v) : { error: 'phone' }),
  phone2: normalizePhone,
  whatsapp: normalizeWhatsApp,
  telegram: normalizeTelegram,
  instagram: normalizeInstagram,
  map: normalizeMap,
  mapEmbed: normalizeMapEmbed,
  address: (v) => ({ value: v.trim().replace(/\s+/g, ' ') }),
  hours: (v) => ({ value: v.trim().replace(/\s+/g, ' ') }),
};

const LINK_KEYS = new Set<Key>(['whatsapp', 'telegram', 'instagram', 'map']);

/** Stored → form display (phones get the +998 XX XXX XX XX mask). */
function toDraft(s: SiteSettings): SiteSettings {
  return { ...s, phone1: s.phone1 ? prettyPhone(s.phone1) : '', phone2: s.phone2 ? prettyPhone(s.phone2) : '' };
}

interface FieldProps {
  name: Key;
  label: string;
  hint: string;
  icon: ReactNode;
  value: string;
  error?: string;
  normalized?: string;
  placeholder?: string;
  optional?: boolean;
  notSet?: string;
  inputMode?: 'tel' | 'url' | 'text';
  maxLength?: number;
  /** Textarea (for pasted embed code). */
  rows?: number;
  onChange: (value: string) => void;
  onBlur: () => void;
}

function SettingField({ name, label, hint, icon, value, error, normalized, placeholder, optional, notSet, inputMode = 'text', maxLength = 200, rows, onChange, onBlur }: FieldProps) {
  const t = useT();
  const id = useId();
  const href = LINK_KEYS.has(name) ? safeHref(normalized) : undefined;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-ink-800">
          {label} {optional && <span className="font-normal text-ink-400">({t.common.optional})</span>}
        </label>
        {href && !error && (
          <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded text-xs font-semibold text-brand-600 hover:underline">
            {t.admin.settings.open}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
      </div>
      <div className="relative">
        <span className={cn('pointer-events-none absolute left-3.5 text-ink-400', rows ? 'top-3.5' : 'top-1/2 -translate-y-1/2')}>{icon}</span>
        {rows ? (
          <textarea
            id={id}
            name={name}
            rows={rows}
            className="field resize-y pl-10 font-mono text-xs leading-relaxed break-all"
            value={value}
            placeholder={placeholder}
            autoComplete="off"
            spellCheck={false}
            maxLength={maxLength}
            aria-invalid={!!error || undefined}
            aria-describedby={`${id}-hint`}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
          />
        ) : (
        <input
          id={id}
          name={name}
          className="field h-11 pl-10"
          value={value}
          placeholder={placeholder}
          inputMode={inputMode === 'text' ? undefined : inputMode}
          type={inputMode === 'url' ? 'url' : inputMode === 'tel' ? 'tel' : 'text'}
          autoComplete="off"
          spellCheck={false}
          maxLength={maxLength}
          aria-invalid={!!error || undefined}
          aria-describedby={`${id}-hint`}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
        />
        )}
      </div>
      <p id={`${id}-hint`} className={cn('mt-1.5 text-xs', error ? 'font-medium text-brand-600' : 'text-ink-400')}>
        {error ?? hint}
      </p>
      {!error && !value.trim() && notSet && (
        <p className="mt-1 inline-flex items-center gap-1.5 rounded bg-sun-200/60 px-1.5 py-0.5 text-[0.7rem] font-semibold text-ink-700">
          <Clock className="h-3 w-3" aria-hidden="true" />
          {notSet}
        </p>
      )}
    </div>
  );
}

function Group({ title, icon, children, delay = 0, className }: { title: string; icon: ReactNode; children: ReactNode; delay?: number; className?: string }) {
  return (
    <m.fieldset
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-xl border border-line bg-white p-5 sm:p-6"
    >
      <legend className="sr-only">{title}</legend>
      <div className="mb-5 flex items-center gap-3" aria-hidden="true">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-50 text-brand-600">{icon}</span>
        <h2 className="text-base font-bold">{title}</h2>
      </div>
      <div className={cn('grid gap-5 md:grid-cols-2', className)}>{children}</div>
    </m.fieldset>
  );
}

function Preview({ values }: { values: SiteSettings }) {
  const t = useT();
  const socials = [
    { label: 'Telegram', href: safeHref(values.telegram), Icon: TelegramIcon },
    { label: 'WhatsApp', href: safeHref(values.whatsapp), Icon: WhatsAppIcon },
    { label: 'Instagram', href: safeHref(values.instagram), Icon: InstagramIcon },
  ];
  const phones = [values.phone1, values.phone2].filter(Boolean);
  const mapLink = safeHref(values.map) ?? mapLinkFromEmbed(values.mapEmbed);
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">{t.admin.settings.preview}</p>
      <dl className="mt-4 space-y-4 text-sm">
        <div>
          <dt className="flex items-center gap-2 text-xs font-semibold text-ink-400">
            <Phone className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
            {t.contact.phones}
          </dt>
          {phones.map((p) => (
            <dd key={p} className="mt-1 font-semibold tabular-nums text-ink-900">
              {prettyPhone(p)}
            </dd>
          ))}
        </div>
        <div>
          <dt className="flex items-center gap-2 text-xs font-semibold text-ink-400">
            <Clock className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
            {t.contact.hours}
          </dt>
          <dd className="mt-1 font-semibold text-ink-900">{fill(t.contact.hoursValue, { hours: values.hours || DEFAULT_SETTINGS.hours })}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-2 text-xs font-semibold text-ink-400">
            <MapPin className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
            {t.contact.location}
          </dt>
          <dd className="mt-1 font-semibold text-ink-900">{values.address || t.contact.address}</dd>
          <dd className={cn('mt-2 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold', mapLink ? 'bg-ink-900 text-white' : 'border border-dashed border-line-strong bg-mist text-ink-400')}>
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            {t.contact.openMap}
            {!mapLink && <span className="rounded bg-ink-900/10 px-1 text-[0.6rem] uppercase">{t.common.soon}</span>}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-ink-400">{t.contact.socials}</dt>
          <dd className="mt-2 flex flex-wrap gap-2">
            {socials.map(({ label, href, Icon }) => (
              <span
                key={label}
                title={href ? label : `${label} — ${t.common.soon}`}
                className={cn(
                  'inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold',
                  href ? 'border border-line text-ink-800' : 'border border-dashed border-line-strong text-ink-400',
                )}
              >
                <Icon className="h-4 w-4" />
                {href ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-label="OK" /> : <span className="text-[0.6rem] uppercase">{t.common.soon}</span>}
              </span>
            ))}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/** Live preview of the footer map, exactly as visitors will see it (same component). */
function MapPreview({ src, error }: { src: string; error?: string }) {
  const t = useT();
  const s = t.admin.settings;
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink-800">{s.mapPreview}</p>
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-line bg-ink-950">
        {src && !error ? (
          <MapFrame src={src} title={t.footer.mapTitle} loadingLabel={t.footer.mapLoading} />
        ) : (
          <div className="absolute inset-0 grid place-items-center p-4 text-center">
            <div aria-hidden="true" className="map-grid absolute inset-0" />
            <p className="relative flex max-w-[16rem] flex-col items-center gap-2 text-xs font-medium text-white/60">
              <MapPin className="h-6 w-6 text-brand-500" aria-hidden="true" />
              {error ?? s.mapPreviewEmpty}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function SettingsTab() {
  const t = useT();
  const s = t.admin.settings;
  const toast = useUi((st) => st.toast);
  const stored = useSettings((st) => st.settings);
  const updatedAt = useSettings((st) => st.updatedAt);
  const saveRemote = useSettings((st) => st.saveRemote);
  const token = useAuth((st) => st.session?.token ?? '');
  const logout = useAuth((st) => st.logout);
  const [saving, setSaving] = useState(false);

  const [draft, setDraft] = useState<SiteSettings>(() => toDraft(stored));
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  // External change (reset, another tab) → reload the form.
  useEffect(() => {
    setDraft(toDraft(stored));
    setTouched({});
  }, [stored]);

  const result = useMemo(() => {
    const values = {} as SiteSettings;
    const errors: Partial<Record<Key, string>> = {};
    (Object.keys(NORMALIZERS) as Key[]).forEach((key) => {
      const r = NORMALIZERS[key](draft[key]);
      if (r.error) {
        errors[key] = key === 'phone1' && !draft.phone1.trim() ? s.required : r.error === 'phone' ? s.invalidPhone : r.error === 'embed' ? s.invalidEmbed : s.invalidUrl;
        values[key] = stored[key];
      } else values[key] = r.value;
    });
    if (!values.hours) values.hours = DEFAULT_SETTINGS.hours;
    return { values, errors };
  }, [draft, stored, s]);

  const hasErrors = Object.keys(result.errors).length > 0;
  const dirty = hasErrors || (Object.keys(stored) as Key[]).some((k) => result.values[k] !== stored[k]);
  const errorFor = (key: Key) => (touched[key] ? result.errors[key] : undefined);

  const bind = (key: Key, opts: { phone?: boolean } = {}) => ({
    name: key,
    value: draft[key],
    error: errorFor(key),
    normalized: result.values[key],
    onChange: (v: string) => setDraft((d) => ({ ...d, [key]: opts.phone ? maskPhone(v) : v })),
    onBlur: () => setTouched((tt) => ({ ...tt, [key]: true })),
  });

  /** Server first; offline → this browser only (with a warning); 401 → back to login. */
  const persist = async (values: SiteSettings) => {
    setSaving(true);
    const res: SaveResult = await saveRemote(token, values);
    setSaving(false);
    if (res.status === 'server') toast({ title: s.savedServer, tone: 'success' });
    else if (res.status === 'local') toast({ title: s.savedLocal, tone: 'error' });
    else if (res.status === 'unauthorized') {
      toast({ title: s.sessionExpired, tone: 'error' });
      logout();
    } else toast({ title: fill(s.saveFailed, { code: res.code }), tone: 'error' });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (hasErrors) {
      setTouched(Object.fromEntries(Object.keys(NORMALIZERS).map((k) => [k, true])));
      const first = (Object.keys(NORMALIZERS) as Key[]).find((k) => result.errors[k]);
      document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    void persist(result.values);
  };

  const icon = 'h-4 w-4';

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-5">
        <p className="flex gap-2 rounded-lg border border-line bg-white px-4 py-3 text-sm text-ink-500">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />
          {s.subtitle}
        </p>

        <Group title={s.groupPhones} icon={<Phone className={icon} aria-hidden="true" />}>
          <SettingField {...bind('phone1', { phone: true })} label={s.phone1} hint={s.phone1Hint} icon={<Phone className={icon} />} inputMode="tel" placeholder="+998 99 818 01 11" maxLength={24} />
          <SettingField {...bind('phone2', { phone: true })} label={s.phone2} hint={s.optionalHint} icon={<Phone className={icon} />} inputMode="tel" placeholder="+998 90 989 01 11" maxLength={24} optional />
        </Group>

        <Group title={s.groupSocial} icon={<Share2 className={icon} aria-hidden="true" />} delay={0.05}>
          <SettingField {...bind('whatsapp')} label={s.whatsapp} hint={s.whatsappHint} icon={<WhatsAppIcon className={icon} />} placeholder="+998 99 818 01 11" notSet={s.notSet} />
          <SettingField {...bind('telegram')} label={s.telegram} hint={s.telegramHint} icon={<TelegramIcon className={icon} />} placeholder="@spectrumlab_uz" notSet={s.notSet} />
          <SettingField {...bind('instagram')} label={s.instagram} hint={s.instagramHint} icon={<InstagramIcon className={icon} />} placeholder="@spectrumlab.uz" notSet={s.notSet} />
        </Group>

        <Group title={s.groupPlace} icon={<MapPin className={icon} aria-hidden="true" />} delay={0.1}>
          <SettingField {...bind('address')} label={s.address} hint={s.addressHint} icon={<MapPin className={icon} />} placeholder={t.contact.address} maxLength={160} optional />
          <SettingField {...bind('map')} label={s.map} hint={s.mapHint} icon={<Navigation className={icon} />} inputMode="url" placeholder="https://yandex.uz/maps/-/…" notSet={s.notSet} />
          <SettingField {...bind('hours')} label={s.hours} hint={s.hoursHint} icon={<Clock className={icon} />} placeholder={DEFAULT_SETTINGS.hours} maxLength={40} />
        </Group>

        <Group title={s.groupMap} icon={<MapIcon className={icon} aria-hidden="true" />} delay={0.15} className="md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="space-y-3">
            <SettingField
              {...bind('mapEmbed')}
              label={s.mapEmbed}
              hint={s.mapEmbedHint}
              icon={<Code2 className={icon} />}
              placeholder={'<iframe src="https://www.google.com/maps/embed?pb=…"></iframe>'}
              maxLength={4000}
              rows={6}
              notSet={s.notSet}
            />
            {!result.errors.mapEmbed && result.values.mapEmbed && !result.values.map && (
              <p className="flex gap-2 rounded-lg bg-mist px-3 py-2 text-xs text-ink-500">
                <Navigation className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" aria-hidden="true" />
                {s.mapLinkAuto}
              </p>
            )}
          </div>
          <MapPreview src={result.values.mapEmbed} error={draft.mapEmbed.trim() ? result.errors.mapEmbed : undefined} />
        </Group>

        {/* Action bar */}
        <div className="sticky bottom-3 z-10 flex flex-col gap-3 rounded-xl border border-line bg-white/95 p-3 shadow-lift backdrop-blur sm:flex-row sm:items-center">
          <p className={cn('flex items-center gap-2 px-1 text-sm font-medium', dirty ? 'text-ink-800' : 'text-ink-400')} aria-live="polite">
            <span className={cn('h-2 w-2 rounded-full', dirty ? 'bg-sun-400' : 'bg-emerald-500')} aria-hidden="true" />
            {dirty ? s.unsaved : s.upToDate}
          </p>
          <div className="flex gap-2 sm:ml-auto">
            <Button variant="secondary" onClick={() => setConfirmReset(true)} aria-label={s.resetDefaults} title={s.resetDefaults} icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />} className="px-4">
              <span className="hidden sm:inline">{s.resetDefaults}</span>
            </Button>
            <Button type="submit" disabled={!dirty || saving} aria-busy={saving || undefined} icon={<Save className="h-4 w-4" aria-hidden="true" />} className="flex-1 sm:flex-none">
              {saving ? s.saving : t.admin.save}
            </Button>
          </div>
        </div>
      </div>

      <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
        <Preview values={{ ...result.values, phone1: result.errors.phone1 ? stored.phone1 : result.values.phone1 }} />
        <p className="flex gap-2 rounded-lg border border-sun-400/40 bg-sun-200/40 p-3 text-xs leading-relaxed text-ink-700">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {s.storageNote}
            {updatedAt && (
              <span className="mt-1 block font-semibold">
                {fill(s.lastSaved, { date: new Date(updatedAt).toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', dateStyle: 'short', timeStyle: 'short' }) })}
              </span>
            )}
          </span>
        </p>
      </aside>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        message={s.resetConfirm}
        confirmLabel={s.resetDefaults}
        onConfirm={() => void persist(DEFAULT_SETTINGS)}
      />
    </form>
  );
}
