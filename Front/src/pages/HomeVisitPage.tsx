import { AnimatePresence, m } from 'motion/react';
import { Check, CircleCheck, ClipboardCheck, Clock, Database, House, LoaderCircle, MapPinned, PhoneCall, Plus, ShoppingBag, Syringe, WifiOff } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { Reveal } from '../components/ui/Reveal';
import { RichText } from '../components/ui/RichText';
import { SmartImage } from '../components/ui/SmartImage';
import { HOME_VISIT_ID } from '../data/initialData';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSiteActions } from '../hooks/useSiteActions';
import { submitOrder } from '../services/api';
import { useCart } from '../store/cart';
import { useCatalog } from '../store/catalog';
import { useOrders } from '../store/orders';
import { useContacts } from '../store/settings';
import { useLang, usePages, useT } from '../store/ui';
import type { OrderStatus } from '../types';
import { uid } from '../utils/cn';
import { formatPrice } from '../utils/format';
import { fill, localize } from '../utils/localize';
import { isValidPhone, maskPhone, prettyPhone } from '../utils/phone';

const EASE = [0.22, 1, 0.36, 1] as const;
const STEP_ICONS = [MapPinned, PhoneCall, Syringe, ClipboardCheck];

function HomeVisitForm() {
  const t = useT();
  const p = usePages();
  const lang = useLang();
  const product = useCatalog((s) => s.products.find((x) => x.id === HOME_VISIT_ID));
  const addRequest = useOrders((s) => s.add);
  const [form, setForm] = useState({ name: '', phone: '+998 ', address: '', time: '', comment: '' });
  const [errors, setErrors] = useState<{ name?: boolean; phone?: boolean; address?: boolean }>({});
  const [state, setState] = useState<'idle' | 'sending' | OrderStatus>('idle');
  const [orderId, setOrderId] = useState('');
  const set = (key: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (key in errors) setErrors((e) => ({ ...e, [key]: false }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next = { name: form.name.trim().length < 2, phone: !isValidPhone(form.phone), address: form.address.trim().length < 3 };
    setErrors(next);
    const first = (['name', 'phone', 'address'] as const).find((k) => next[k]);
    if (first) return document.getElementById(`hv-${first}`)?.focus();
    if (!product) return;
    setState('sending');
    const comment = [form.time.trim() && `${p.homeVisit.time}: ${form.time.trim()}`, form.comment.trim()].filter(Boolean).join('. ').slice(0, 500);
    const item = { id: product.id, name: localize(product.name, lang), price: product.price, qty: 1 };
    const payload = { customerName: form.name.trim(), phone: form.phone.trim(), address: form.address.trim(), comment, language: lang, items: [item], total: product.price };
    const res = await submitOrder(payload);
    const id = res.orderId ?? `SL-${uid().slice(0, 6).toUpperCase()}`;
    addRequest({ id, kind: 'order', createdAt: new Date().toISOString(), ...payload, status: res.status });
    setOrderId(id);
    setState(res.status);
  };

  const done = state === 'sent' || state === 'demo' || state === 'offline';
  const StatusIcon = state === 'sent' ? CircleCheck : state === 'demo' ? Database : WifiOff;
  const statusText = state === 'sent' ? t.order.sent : state === 'demo' ? t.order.demo : t.order.offline;

  const input = (key: 'name' | 'phone' | 'address' | 'time', label: string, opts: { required?: boolean; ph?: string; tel?: boolean; auto?: string } = {}) => (
    <div>
      <label htmlFor={`hv-${key}`} className="label">
        {label} {opts.required ? <span className="text-brand-500">*</span> : <span className="font-normal text-ink-400">({t.common.optional})</span>}
      </label>
      <input
        id={`hv-${key}`}
        className="field"
        value={form[key]}
        placeholder={opts.ph}
        type={opts.tel ? 'tel' : 'text'}
        inputMode={opts.tel ? 'tel' : undefined}
        autoComplete={opts.auto}
        maxLength={key === 'address' ? 200 : 80}
        aria-invalid={(key !== 'time' && errors[key]) || undefined}
        aria-describedby={key !== 'time' && errors[key] ? `hv-${key}-err` : undefined}
        onChange={(e) => set(key, opts.tel ? maskPhone(e.target.value) : e.target.value)}
      />
      {key !== 'time' && errors[key] && (
        <p id={`hv-${key}-err`} className="mt-1.5 text-xs font-medium text-brand-600">
          {key === 'name' ? t.order.errName : key === 'phone' ? t.order.errPhone : t.order.errAddress}
        </p>
      )}
    </div>
  );

  return (
    <div className="rounded-xl border border-line bg-white p-6 shadow-lift sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <m.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} role="status" className="flex min-h-[480px] flex-col items-center justify-center text-center">
            <m.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }} className={state === 'sent' ? 'grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600' : 'grid h-16 w-16 place-items-center rounded-full bg-sun-200 text-ink-900'}>
              <StatusIcon className="h-8 w-8" aria-hidden="true" />
            </m.span>
            <h3 className="mt-5 text-2xl font-extrabold">{state === 'sent' ? p.homeVisit.successTitle : state === 'demo' ? t.order.demoTitle : t.order.offlineTitle}</h3>
            <p className="mt-3 max-w-sm text-ink-500">{statusText}</p>
            <p className="mt-5 rounded-lg bg-mist px-3 py-2 font-mono text-sm font-bold text-ink-900">
              {t.order.number}: {orderId}
            </p>
            <Button variant="secondary" className="mt-6" onClick={() => setState('idle')}>
              {t.contact.another}
            </Button>
          </m.div>
        ) : (
          <m.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={onSubmit} noValidate>
            <h2 id="home-visit-form-title" className="text-2xl font-extrabold">
              {p.homeVisit.formTitle}
            </h2>
            <p className="mt-2 text-sm text-ink-500">{p.homeVisit.formText}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {input('name', t.order.name, { required: true, ph: t.order.namePh, auto: 'name' })}
              {input('phone', t.order.phone, { required: true, tel: true, auto: 'tel' })}
              <div className="sm:col-span-2">{input('address', t.order.address, { required: true, ph: t.order.addressPh, auto: 'street-address' })}</div>
              <div className="sm:col-span-2">{input('time', p.homeVisit.time, { ph: p.homeVisit.timePh })}</div>
              <div className="sm:col-span-2">
                <label htmlFor="hv-comment" className="label">
                  {t.order.comment} <span className="font-normal text-ink-400">({t.common.optional})</span>
                </label>
                <textarea id="hv-comment" rows={3} maxLength={400} className="field min-h-24 resize-y" placeholder={t.order.commentPh} value={form.comment} onChange={(e) => set('comment', e.target.value)} />
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between gap-4 rounded-lg bg-mist px-4 py-3">
              <span className="text-sm font-medium text-ink-600">{p.homeVisit.priceLabel}</span>
              <span className="font-display text-xl font-extrabold text-ink-950">{product ? formatPrice(product.price, lang) : '—'}</span>
            </div>
            <Button type="submit" size="lg" className="mt-4 w-full" disabled={state === 'sending' || !product} icon={state === 'sending' ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <House className="h-4 w-4" aria-hidden="true" />}>
              {state === 'sending' ? t.order.sending : p.homeVisit.submit}
            </Button>
            <p className="mt-3 text-center text-xs text-ink-400">{t.order.privacy}</p>
          </m.form>
        )}
      </AnimatePresence>
    </div>
  );
}

/** `/home-visit` — nurse visit: price, how it works, booking form, link to the cart. */
export function HomeVisitPage() {
  usePageMeta('homeVisit');
  const t = useT();
  const p = usePages();
  const h = p.homeVisit;
  const lang = useLang();
  const contacts = useContacts();
  const product = useCatalog((s) => s.products.find((x) => x.id === HOME_VISIT_ID));
  const inCart = useCart((s) => s.lines.some((l) => l.productId === HOME_VISIT_ID));
  const { addToCart } = useSiteActions();

  const addWithTests = () => {
    if (!inCart) addToCart(HOME_VISIT_ID, { silent: true });
    useCart.getState().open();
  };

  return (
    <>
      <PageHeader
        eyebrow={h.eyebrow}
        title={h.title}
        subtitle={h.subtitle}
        crumb={t.nav.callHome}
        image="hero-home-visit"
        imageClassName="object-[68%_center]"
        aside={
          product && (
            <div className="rounded-xl border border-white/60 bg-white/90 p-4 shadow-lift backdrop-blur-md">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">{h.priceLabel}</p>
              <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-ink-950">{formatPrice(product.price, lang)}</p>
              <p className="mt-1 text-xs text-ink-500">{h.priceNote}</p>
            </div>
          )
        }
      >
        <ul className="space-y-2.5">
          {h.perks.map((perk) => (
            <li key={perk} className="flex items-center gap-2.5 text-[0.97rem] font-medium text-ink-800">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-500 text-white">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              {perk}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap">
          <Link to="#home-visit-form" className="group/btn inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 font-semibold text-white shadow-cta transition-colors hover:bg-brand-600">
            <House className="h-4 w-4 transition-transform group-hover/btn:-translate-y-0.5" aria-hidden="true" />
            {h.submit}
          </Link>
          <button
            type="button"
            onClick={addWithTests}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-line-strong bg-white px-6 font-semibold text-ink-900 transition-colors hover:border-ink-900"
          >
            {inCart ? <ShoppingBag className="h-4 w-4 text-brand-500" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
            {inCart ? `${h.inCart} · ${t.cart.view}` : h.addToCart}
          </button>
        </div>
      </PageHeader>

      {/* How it works */}
      <section aria-labelledby="hv-steps" className="relative overflow-hidden bg-ink-950 py-20 text-white sm:py-24 lg:py-28">
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-40 h-[460px] w-[460px] rounded-full bg-brand-500/20 blur-[120px]" />
        <div className="container-x relative">
          <Reveal className="max-w-2xl">
            <p className="eyebrow !text-sun-400 before:!bg-sun-400">{h.stepsEyebrow}</p>
            <h2 id="hv-steps" className="mt-4 text-3xl font-extrabold leading-tight !text-white sm:text-4xl lg:text-[2.6rem] [&_.hl]:bg-none [&_.hl]:text-sun-400">
              <RichText text={h.stepsTitle} />
            </h2>
          </Reveal>
          <ol className="relative mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            <m.span
              aria-hidden="true"
              className="absolute left-7 right-7 top-7 hidden h-px origin-left bg-gradient-to-r from-brand-500 via-sun-400 to-brand-500 lg:block"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 1.4, ease: EASE }}
            />
            {h.steps.map((step, i) => {
              const Icon = STEP_ICONS[i] ?? ClipboardCheck;
              return (
                <m.li
                  key={step.title}
                  className="group relative"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ delay: 0.15 + i * 0.12, duration: 0.55, ease: EASE }}
                >
                  <span className="relative z-10 grid h-14 w-14 place-items-center rounded-xl border border-white/15 bg-ink-900 text-sun-400 shadow-[0_0_0_8px_var(--color-ink-950)] transition-colors duration-300 group-hover:bg-brand-500 group-hover:text-white">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <p className="mt-6 font-display text-xs font-bold tracking-[0.2em] text-white/40">{String(i + 1).padStart(2, '0')}</p>
                  <h3 className="mt-1 text-xl font-bold !text-white">{step.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-white/60">{step.text}</p>
                </m.li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Booking */}
      <section id="home-visit-form" aria-labelledby="home-visit-form-title" className="scroll-mt-20 bg-mist py-20 sm:py-24 lg:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-7">
            <HomeVisitForm />
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.1}>
            <div className="group overflow-hidden rounded-2xl shadow-lift">
              <SmartImage src="service-home-sampling" sizes="(min-width:1024px) 40vw, 100vw" className="block aspect-[4/3] w-full" imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
            </div>
            <dl className="mt-6 grid gap-px overflow-hidden rounded-xl border border-line bg-line">
              <div className="bg-white p-5">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">
                  <Clock className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                  {t.contact.hours}
                </dt>
                <dd className="mt-2 font-semibold text-ink-900">{fill(t.contact.hoursValue, { hours: contacts.hours })}</dd>
              </div>
              <div className="bg-white p-5">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">
                  <PhoneCall className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                  {t.contact.phones}
                </dt>
                {contacts.phones.map((phone) => (
                  <dd key={phone} className="mt-2">
                    <a href={`tel:${phone}`} className="font-semibold tabular-nums text-ink-900 transition-colors hover:text-brand-600">
                      {prettyPhone(phone)}
                    </a>
                  </dd>
                ))}
              </div>
            </dl>
          </Reveal>
        </div>
      </section>
    </>
  );
}
