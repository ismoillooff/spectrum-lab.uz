import { AnimatePresence, m } from 'motion/react';
import { ArrowRight, BadgePercent, Building2, ChevronRight, CircleCheck, Database, Handshake, Languages, LoaderCircle, Phone, Send, ShieldCheck, Stethoscope, Truck, UserRound, WifiOff } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { TelegramIcon, WhatsAppIcon } from '../components/ui/BrandIcons';
import { Button } from '../components/ui/Button';
import { ContactLink } from '../components/ui/ContactLink';
import { Reveal, staggerChild, staggerParent } from '../components/ui/Reveal';
import { RichText } from '../components/ui/RichText';
import { SmartImage } from '../components/ui/SmartImage';
import { usePageMeta } from '../hooks/usePageMeta';
import { ROUTES } from '../routes/paths';
import { submitContact } from '../services/api';
import { useOrders } from '../store/orders';
import { useContacts } from '../store/settings';
import { useLang, usePages, useT } from '../store/ui';
import type { OrderStatus } from '../types';
import { uid } from '../utils/cn';
import { isValidPhone, maskPhone, prettyPhone } from '../utils/phone';

const EASE = [0.22, 1, 0.36, 1] as const;
const AUDIENCE_ICONS = [Building2, Stethoscope, ShieldCheck, Handshake];
const BENEFIT_ICONS = [UserRound, BadgePercent, Languages, Truck];
const COUNTRIES = ['UZ', 'KZ', 'KG', 'TJ', 'RU'];

function PartnerForm() {
  const t = useT();
  const p = usePages();
  const lang = useLang();
  const addRequest = useOrders((s) => s.add);
  const [form, setForm] = useState({ company: '', name: '', phone: '+998 ', country: '', message: '', website: '' });
  const [errors, setErrors] = useState<{ company?: boolean; name?: boolean; phone?: boolean }>({});
  const [state, setState] = useState<'idle' | 'sending' | OrderStatus>('idle');
  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next = { company: form.company.trim().length < 2, name: form.name.trim().length < 2, phone: !isValidPhone(form.phone) };
    setErrors(next);
    const first = (['company', 'name', 'phone'] as const).find((k) => next[k]);
    if (first) return document.getElementById(`sng-${first}`)?.focus();
    if (form.website) return;
    setState('sending');
    const message = [`[SNG hamkorlik] ${form.company.trim()}`, form.country.trim() && `(${form.country.trim()})`, form.message.trim()].filter(Boolean).join(' — ').slice(0, 1000);
    const name = form.name.trim().slice(0, 80);
    const result = await submitContact({ name, phone: form.phone.trim(), message, language: lang });
    addRequest({ id: result.orderId ?? uid('C-').toUpperCase(), kind: 'contact', createdAt: new Date().toISOString(), customerName: name, phone: form.phone.trim(), comment: message, language: lang, items: [], total: 0, status: result.status });
    setState(result.status);
  };

  const done = state === 'sent' || state === 'demo' || state === 'offline';
  const StatusIcon = state === 'sent' ? CircleCheck : state === 'demo' ? Database : WifiOff;
  const field = (key: 'company' | 'name' | 'phone' | 'country', label: string, opts: { ph?: string; required?: boolean; tel?: boolean; auto?: string } = {}) => (
    <div>
      <label htmlFor={`sng-${key}`} className="label">
        {label} {opts.required ? <span className="text-brand-500">*</span> : <span className="font-normal text-ink-400">({t.common.optional})</span>}
      </label>
      <input
        id={`sng-${key}`}
        className="field"
        value={form[key]}
        placeholder={opts.ph}
        type={opts.tel ? 'tel' : 'text'}
        inputMode={opts.tel ? 'tel' : undefined}
        autoComplete={opts.auto}
        maxLength={key === 'phone' ? 24 : 120}
        aria-invalid={(key !== 'country' && errors[key]) || undefined}
        onChange={(e) => set(key, opts.tel ? maskPhone(e.target.value) : e.target.value)}
      />
    </div>
  );

  return (
    <div className="rounded-xl border border-line bg-white p-6 shadow-lift sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <m.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} role="status" className="flex min-h-[460px] flex-col items-center justify-center text-center">
            <m.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }} className={state === 'sent' ? 'grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600' : 'grid h-16 w-16 place-items-center rounded-full bg-sun-200 text-ink-900'}>
              <StatusIcon className="h-8 w-8" aria-hidden="true" />
            </m.span>
            <p className="mt-5 max-w-xs font-display text-lg font-bold text-ink-950">{t.contact[state]}</p>
            <Button variant="secondary" className="mt-6" onClick={() => { setForm((f) => ({ ...f, message: '' })); setState('idle'); }}>
              {t.contact.another}
            </Button>
          </m.div>
        ) : (
          <m.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={onSubmit} noValidate>
            <h3 className="text-xl font-extrabold">{p.sng.formTitle}</h3>
            <p className="mt-2 text-sm text-ink-500">{p.sng.formText}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">{field('company', p.sng.company, { ph: p.sng.companyPh, required: true, auto: 'organization' })}</div>
              {field('name', t.contact.name, { required: true, auto: 'name' })}
              {field('phone', t.contact.phone, { required: true, tel: true, auto: 'tel' })}
              <div className="sm:col-span-2">{field('country', p.sng.country, { ph: p.sng.countryPh, auto: 'country-name' })}</div>
              <div className="sm:col-span-2">
                <label htmlFor="sng-message" className="label">
                  {t.contact.message} <span className="font-normal text-ink-400">({t.common.optional})</span>
                </label>
                <textarea id="sng-message" rows={4} maxLength={700} className="field min-h-28 resize-y" value={form.message} onChange={(e) => set('message', e.target.value)} />
              </div>
              <input tabIndex={-1} aria-hidden="true" autoComplete="off" className="absolute -left-[9999px] h-px w-px opacity-0" name="website" value={form.website} onChange={(e) => set('website', e.target.value)} />
            </div>
            {(errors.company || errors.name || errors.phone) && <p role="alert" className="mt-3 text-sm font-medium text-brand-600">{errors.phone ? t.order.errPhone : t.admin.required}</p>}
            <Button type="submit" size="lg" className="mt-6 w-full" disabled={state === 'sending'} icon={state === 'sending' ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}>
              {state === 'sending' ? t.contact.sending : p.sng.cta}
            </Button>
            <p className="mt-3 text-center text-xs text-ink-400">{t.order.privacy}</p>
          </m.form>
        )}
      </AnimatePresence>
    </div>
  );
}

/** `/sng` — partnership page for corporate clients, clinics, insurers and partners. */
export function SngPage() {
  usePageMeta('sng');
  const t = useT();
  const p = usePages();
  const s = p.sng;
  const contacts = useContacts();

  return (
    <>
      {/* Campaign hero */}
      <section className="relative isolate overflow-hidden bg-white">
        <div className="relative lg:min-h-[640px]">
          <m.div
            className="relative h-[clamp(240px,48svh,420px)] overflow-hidden lg:absolute lg:inset-0 lg:h-full"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: EASE }}
          >
            <SmartImage src="ad-sng-medical-campaign" priority sizes="100vw" className="block h-full w-full" imgClassName="object-[70%_center] lg:object-right" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-white via-white/0 via-40% to-transparent lg:hidden" />
            <div aria-hidden="true" className="absolute inset-0 hidden lg:block" style={{ background: 'linear-gradient(90deg,#fff 0%,#fff 30%,rgb(255 255 255/.85) 44%,rgb(255 255 255/0) 64%)' }} />
          </m.div>
          <m.div
            className="container-x relative -mt-12 pb-14 lg:absolute lg:inset-0 lg:mt-0 lg:flex lg:items-center lg:pb-16 lg:pt-[120px]"
            variants={staggerParent}
            initial="hidden"
            animate="show"
          >
            <div className="max-w-xl">
              <m.nav variants={staggerChild} aria-label={p.common.breadcrumb}>
                <ol className="flex items-center gap-1.5 text-sm text-ink-400">
                  <li>
                    <Link to={ROUTES.home} className="rounded transition-colors hover:text-brand-600">
                      {p.common.home}
                    </Link>
                  </li>
                  <li aria-hidden="true">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </li>
                  <li aria-current="page" className="font-medium text-ink-700">
                    {t.nav.sng}
                  </li>
                </ol>
              </m.nav>
              <m.p variants={staggerChild} className="eyebrow mt-6">
                {s.eyebrow}
              </m.p>
              <m.h1 variants={staggerChild} className="mt-4 text-[2.05rem] font-extrabold leading-[1.07] xs:text-[2.35rem] sm:text-5xl lg:text-[3.3rem]">
                <RichText text={s.title} />
              </m.h1>
              <m.p variants={staggerChild} className="mt-5 text-base leading-relaxed text-ink-600 sm:text-lg">
                {s.subtitle}
              </m.p>
              <m.div variants={staggerChild} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link to="#sng-form" className="group/btn inline-flex h-12 items-center gap-2 rounded-lg bg-brand-500 px-6 font-semibold text-white shadow-cta transition-colors hover:bg-brand-600 sm:h-[3.25rem] sm:px-7">
                  {s.cta}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
                </Link>
                <div className="flex -space-x-2" aria-hidden="true">
                  {COUNTRIES.map((c) => (
                    <span key={c} className="grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-ink-900 text-[0.65rem] font-bold text-white first:bg-brand-500 last:bg-sun-400 last:text-ink-950">
                      {c}
                    </span>
                  ))}
                </div>
              </m.div>
            </div>
          </m.div>
        </div>
      </section>

      {/* Audiences */}
      <section aria-labelledby="sng-audiences" className="border-t border-line bg-white py-20 sm:py-24 lg:py-28">
        <div className="container-x">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">{s.audiencesEyebrow}</p>
            <h2 id="sng-audiences" className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-[2.6rem]">
              <RichText text={s.audiencesTitle} />
            </h2>
          </Reveal>
          <m.ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" variants={staggerParent} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
            {s.audiences.map((item, i) => {
              const Icon = AUDIENCE_ICONS[i] ?? Building2;
              return (
                <m.li key={item.title} variants={staggerChild} className="group relative overflow-hidden rounded-xl border border-line bg-white p-6 shadow-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift">
                  <span className="font-display text-xs font-extrabold tracking-[0.2em] text-ink-400">{String(i + 1).padStart(2, '0')}</span>
                  <span className="mt-4 grid h-12 w-12 place-items-center rounded-xl bg-ink-950 text-sun-400 transition-colors duration-300 group-hover:bg-brand-500 group-hover:text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{item.text}</p>
                </m.li>
              );
            })}
          </m.ul>
        </div>
      </section>

      {/* Benefits */}
      <section aria-labelledby="sng-benefits" className="relative overflow-hidden bg-ink-950 py-20 text-white sm:py-24 lg:py-28">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-brand-500/20 blur-[120px]" />
        <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow !text-sun-400 before:!bg-sun-400">{s.benefitsEyebrow}</p>
            <h2 id="sng-benefits" className="mt-4 text-3xl font-extrabold leading-tight !text-white sm:text-4xl [&_.hl]:bg-none [&_.hl]:text-sun-400">
              <RichText text={s.benefitsTitle} />
            </h2>
            <h3 className="mt-10 text-xs font-semibold uppercase tracking-[0.16em] !text-white/50">{s.formatsTitle}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {s.formats.map((f) => (
                <li key={f} className="rounded-lg border border-white/15 px-3 py-2 text-sm text-white/80">
                  {f}
                </li>
              ))}
            </ul>
          </Reveal>
          <m.ul className="grid gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-2 lg:col-span-8" variants={staggerParent} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
            {s.benefits.map((b, i) => {
              const Icon = BENEFIT_ICONS[i] ?? CircleCheck;
              return (
                <li key={b.title} className="bg-ink-950">
                  <m.div variants={staggerChild} className="group h-full p-7 transition-colors duration-300 hover:bg-white/[0.03]">
                    <Icon className="h-6 w-6 text-sun-400 transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true" />
                    <h3 className="mt-5 text-lg font-bold !text-white">{b.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/60">{b.text}</p>
                  </m.div>
                </li>
              );
            })}
          </m.ul>
        </div>
      </section>

      {/* Form + direct contacts */}
      <section id="sng-form" aria-labelledby="sng-form-title" className="scroll-mt-20 border-t border-line bg-mist py-20 sm:py-24 lg:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{s.eyebrow}</p>
            <h2 id="sng-form-title" className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              {s.cta}
            </h2>
            <p className="mt-4 text-ink-500">{s.subtitle}</p>
            <p className="mt-10 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">{s.direct}</p>
            <div className="mt-4 grid gap-3">
              {contacts.phones.map((phone) => (
                <a key={phone} href={`tel:${phone}`} className="flex items-center gap-3 rounded-lg border border-line bg-white px-4 py-3 font-semibold tabular-nums text-ink-900 transition-colors hover:border-ink-900">
                  <Phone className="h-4 w-4 text-brand-500" aria-hidden="true" />
                  {prettyPhone(phone)}
                </a>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <ContactLink
                  href={contacts.whatsapp}
                  label="WhatsApp"
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-3 font-semibold text-white transition-[filter] hover:brightness-105"
                  disabledClassName="flex items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong bg-white px-4 py-3 font-semibold text-ink-400"
                >
                  <WhatsAppIcon className="h-[18px] w-[18px]" />
                  WhatsApp
                </ContactLink>
                <ContactLink
                  href={contacts.telegram}
                  label="Telegram"
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#229ED9] px-4 py-3 font-semibold text-white transition-[filter] hover:brightness-110"
                  disabledClassName="flex items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong bg-white px-4 py-3 text-sm font-semibold text-ink-400"
                  soonBadge
                >
                  <TelegramIcon className="h-[18px] w-[18px]" />
                  Telegram
                </ContactLink>
              </div>
            </div>
          </Reveal>
          <Reveal className="lg:col-span-7" delay={0.1}>
            <PartnerForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
