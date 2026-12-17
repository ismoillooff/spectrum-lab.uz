import { AnimatePresence, m } from 'motion/react';
import { ArrowLeft, ArrowRight, CircleCheck, Database, House, LoaderCircle, Minus, Plus, Send, ShoppingBag, Trash2, WifiOff, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { HOME_VISIT_ID } from '../../data/initialData';
import { LANG_LABELS } from '../../data/translations';
import { useOverlay } from '../../hooks/useOverlay';
import { submitOrder } from '../../services/api';
import { resolveCart, useCart, type ResolvedLine } from '../../store/cart';
import { useCatalog } from '../../store/catalog';
import { useOrders } from '../../store/orders';
import { useLang, useT } from '../../store/ui';
import { LANGS, type Lang, type OrderStatus } from '../../types';
import { cn, uid } from '../../utils/cn';
import { formatPrice } from '../../utils/format';
import { fill, localize } from '../../utils/localize';
import { isValidPhone, maskPhone } from '../../utils/phone';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../routes/paths';
import { Button } from '../ui/Button';
import { CategoryIcon } from '../ui/CategoryIcon';

const slide = {
  initial: (dir: number) => ({ opacity: 0, x: dir * 40 }),
  animate: { opacity: 1, x: 0, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const } },
  exit: (dir: number) => ({ opacity: 0, x: dir * -40, transition: { duration: 0.18 } }),
};

function CartLineRow({ line }: { line: ResolvedLine }) {
  const t = useT();
  const lang = useLang();
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const category = useCatalog((s) => s.categories.find((c) => c.id === line.product.categoryId));
  const name = localize(line.product.name, lang);

  return (
    <m.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
      className="flex gap-3.5 py-4"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
        <CategoryIcon icon={category?.icon ?? 'flask'} className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="font-semibold leading-snug text-ink-900">{name}</p>
          <button type="button" onClick={() => remove(line.product.id)} aria-label={`${t.cart.remove}: ${name}`} className="-mr-1.5 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-md text-ink-400 transition-colors hover:bg-brand-50 hover:text-brand-600">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-0.5 text-xs text-ink-400">{formatPrice(line.product.price, lang)}</p>
        <div className="mt-2.5 flex items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-lg border border-line" role="group" aria-label={`${t.cart.qty}: ${name}`}>
            <button type="button" onClick={() => setQty(line.product.id, line.qty - 1)} aria-label={t.cart.decrease} className="grid h-8 w-8 place-items-center rounded-l-lg text-ink-700 hover:bg-mist">
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
              {line.qty}
            </span>
            <button type="button" onClick={() => setQty(line.product.id, line.qty + 1)} aria-label={t.cart.increase} className="grid h-8 w-8 place-items-center rounded-r-lg text-ink-700 hover:bg-mist">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="font-display font-bold tabular-nums text-ink-950">{formatPrice(line.lineTotal, lang)}</p>
        </div>
      </div>
    </m.li>
  );
}

interface FormState {
  name: string;
  phone: string;
  address: string;
  comment: string;
  language: Lang;
}

export function CartDrawer() {
  const t = useT();
  const lang = useLang();
  const isOpen = useCart((s) => s.isOpen);
  const close = useCart((s) => s.close);
  const view = useCart((s) => s.view);
  const setView = useCart((s) => s.setView);
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const products = useCatalog((s) => s.products);
  const addRequest = useOrders((s) => s.add);
  const cart = useMemo(() => resolveCart(lines, products), [lines, products]);
  const needsAddress = cart.lines.some((l) => l.product.id === HOME_VISIT_ID);

  const panel = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  useOverlay(isOpen, panel, close);

  const [form, setForm] = useState<FormState>({ name: '', phone: '+998 ', address: '', comment: '', language: lang });
  const [errors, setErrors] = useState<Partial<Record<'name' | 'phone' | 'address', boolean>>>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ status: OrderStatus; id: string; total: number } | null>(null);
  const [dir, setDir] = useState(1);

  // Default the contact language to the site language each time the drawer opens.
  useEffect(() => {
    if (isOpen) setForm((f) => ({ ...f, language: lang }));
  }, [isOpen, lang]);

  const goView = (next: typeof view, direction: number) => {
    setDir(direction);
    setView(next);
  };

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key as keyof typeof errors]) setErrors((e) => ({ ...e, [key]: false }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next = {
      name: form.name.trim().length < 2,
      phone: !isValidPhone(form.phone),
      address: needsAddress && form.address.trim().length < 3,
    };
    setErrors(next);
    const firstInvalid = (['name', 'phone', 'address'] as const).find((k) => next[k]);
    if (firstInvalid) {
      document.getElementById(`o-${firstInvalid}`)?.focus();
      return;
    }
    if (!cart.lines.length) return;

    setSending(true);
    const items = cart.lines.map((l) => ({ id: l.product.id, name: localize(l.product.name, form.language), price: l.product.price, qty: l.qty }));
    const payload = {
      customerName: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      comment: form.comment.trim(),
      language: form.language,
      items,
      total: cart.total,
    };
    const res = await submitOrder(payload);
    const id = res.orderId ?? `SL-${uid().slice(0, 6).toUpperCase()}`;
    addRequest({ id, kind: 'order', createdAt: new Date().toISOString(), ...payload, status: res.status });
    setResult({ status: res.status, id, total: cart.total });
    setSending(false);
    clear();
    goView('success', 1);
  };

  const finish = () => {
    close();
    window.setTimeout(() => {
      setView('cart');
      setResult(null);
      setForm((f) => ({ ...f, comment: '' }));
    }, 350);
  };

  const effectiveView = view === 'checkout' && !cart.lines.length ? 'cart' : view === 'success' && !result ? 'cart' : view;
  const statusMeta = result && {
    sent: { Icon: CircleCheck, tone: 'bg-emerald-50 text-emerald-600', title: t.order.successTitle, text: t.order.sent },
    demo: { Icon: Database, tone: 'bg-sun-200 text-ink-900', title: t.order.demoTitle, text: t.order.demo },
    offline: { Icon: WifiOff, tone: 'bg-brand-50 text-brand-600', title: t.order.offlineTitle, text: t.order.offline },
  }[result.status];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70]">
          <m.div className="absolute inset-0 bg-ink-950/45 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={finish} />
          <m.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 right-0 flex h-[100dvh] w-full flex-col bg-white shadow-2xl sm:max-w-[460px]"
          >
            {/* Header */}
            <div className="flex h-16 shrink-0 items-center gap-3 border-b border-line px-4 sm:px-6">
              {effectiveView === 'checkout' ? (
                <button type="button" onClick={() => goView('cart', -1)} aria-label={t.cart.back} className="-ml-2 grid h-10 w-10 place-items-center rounded-lg text-ink-800 hover:bg-mist">
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              ) : (
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-500 text-white">
                  <ShoppingBag className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              )}
              <h2 id="cart-title" className="flex-1 text-lg font-extrabold">
                {effectiveView === 'checkout' ? t.order.title : t.cart.title}
                {effectiveView === 'cart' && cart.count > 0 && <span className="ml-2 text-sm font-semibold text-ink-400">{fill(t.cart.count, { n: cart.count })}</span>}
              </h2>
              <button type="button" onClick={finish} aria-label={t.cart.close} className="-mr-2 grid h-10 w-10 place-items-center rounded-lg text-ink-800 hover:bg-mist">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
              <AnimatePresence mode="wait" custom={dir} initial={false}>
                {effectiveView === 'cart' && (
                  <m.div key="cart" custom={dir} variants={slide} initial="initial" animate="animate" exit="exit" className="flex min-h-0 flex-1 flex-col">
                    {cart.lines.length ? (
                      <>
                        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6">
                          {needsAddress && (
                            <p className="mt-4 flex items-center gap-2 rounded-lg bg-sun-200/60 px-3 py-2.5 text-[0.82rem] font-medium text-ink-800">
                              <House className="h-4 w-4 shrink-0" aria-hidden="true" />
                              {t.cart.homeNote}
                            </p>
                          )}
                          <ul className="divide-y divide-line">
                            <AnimatePresence initial={false}>
                              {cart.lines.map((line) => (
                                <CartLineRow key={line.product.id} line={line} />
                              ))}
                            </AnimatePresence>
                          </ul>
                        </div>
                        <div className="shrink-0 border-t border-line bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
                          <dl className="space-y-1.5 text-sm">
                            <div className="flex justify-between text-ink-500">
                              <dt>{t.cart.subtotal}</dt>
                              <dd className="tabular-nums">{formatPrice(cart.total, lang)}</dd>
                            </div>
                            <div className="flex items-baseline justify-between pt-1">
                              <dt className="font-semibold text-ink-900">{t.cart.total}</dt>
                              <dd className="font-display text-2xl font-extrabold tracking-tight text-ink-950 tabular-nums">{formatPrice(cart.total, lang)}</dd>
                            </div>
                          </dl>
                          <div className="mt-4 flex gap-2">
                            <Button variant="secondary" size="lg" className="px-4" onClick={clear} aria-label={t.cart.clear}>
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </Button>
                            <Button size="lg" className="flex-1" onClick={() => goView('checkout', 1)} trailing={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
                              {t.cart.checkout}
                            </Button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                        <m.span initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid h-20 w-20 place-items-center rounded-full bg-mist text-ink-400">
                          <ShoppingBag className="h-9 w-9" aria-hidden="true" />
                        </m.span>
                        <h3 className="mt-6 text-xl font-extrabold">{t.cart.empty}</h3>
                        <p className="mt-2 max-w-xs text-sm text-ink-500">{t.cart.emptyText}</p>
                        <Button
                          className="mt-7"
                          size="lg"
                          onClick={() => {
                            finish();
                            navigate(ROUTES.analyses);
                          }}
                          trailing={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                        >
                          {t.cart.browse}
                        </Button>
                      </div>
                    )}
                  </m.div>
                )}

                {effectiveView === 'checkout' && (
                  <m.form key="checkout" custom={dir} variants={slide} initial="initial" animate="animate" exit="exit" onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
                    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
                      <div>
                        <label htmlFor="o-name" className="label">
                          {t.order.name} <span className="text-brand-500">*</span>
                        </label>
                        <input id="o-name" data-autofocus className="field" value={form.name} onChange={(e) => update('name', e.target.value)} placeholder={t.order.namePh} autoComplete="name" maxLength={80} aria-invalid={errors.name || undefined} aria-describedby={errors.name ? 'o-name-err' : undefined} />
                        {errors.name && <p id="o-name-err" className="mt-1.5 text-xs font-medium text-brand-600">{t.order.errName}</p>}
                      </div>
                      <div>
                        <label htmlFor="o-phone" className="label">
                          {t.order.phone} <span className="text-brand-500">*</span>
                        </label>
                        <input id="o-phone" className="field tabular-nums" type="tel" inputMode="tel" value={form.phone} onChange={(e) => update('phone', maskPhone(e.target.value))} autoComplete="tel" aria-invalid={errors.phone || undefined} aria-describedby={errors.phone ? 'o-phone-err' : undefined} />
                        {errors.phone && <p id="o-phone-err" className="mt-1.5 text-xs font-medium text-brand-600">{t.order.errPhone}</p>}
                      </div>
                      <div>
                        <label htmlFor="o-address" className="label">
                          {t.order.address} {needsAddress ? <span className="text-brand-500">*</span> : <span className="font-normal text-ink-400">({t.common.optional})</span>}
                        </label>
                        <input id="o-address" className="field" value={form.address} onChange={(e) => update('address', e.target.value)} placeholder={t.order.addressPh} autoComplete="street-address" maxLength={200} aria-invalid={errors.address || undefined} aria-describedby={errors.address ? 'o-address-err' : undefined} />
                        {errors.address && <p id="o-address-err" className="mt-1.5 text-xs font-medium text-brand-600">{t.order.errAddress}</p>}
                      </div>
                      <div>
                        <label htmlFor="o-comment" className="label">
                          {t.order.comment} <span className="font-normal text-ink-400">({t.common.optional})</span>
                        </label>
                        <textarea id="o-comment" className="field min-h-24 resize-y" rows={3} value={form.comment} onChange={(e) => update('comment', e.target.value)} placeholder={t.order.commentPh} maxLength={500} />
                      </div>
                      <fieldset>
                        <legend className="label">{t.order.language}</legend>
                        <div className="grid grid-cols-5 gap-1 rounded-lg bg-mist p-1">
                          {LANGS.map((code) => (
                            <label key={code} className={cn('grid h-9 cursor-pointer place-items-center rounded-md text-sm font-semibold transition-all has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-500', form.language === code ? 'bg-white text-brand-600 shadow-sm' : 'text-ink-600 hover:text-ink-900')}>
                              <input type="radio" name="order-language" value={code} checked={form.language === code} onChange={() => update('language', code)} className="sr-only" aria-label={LANG_LABELS[code].name} />
                              {LANG_LABELS[code].short}
                            </label>
                          ))}
                        </div>
                      </fieldset>

                      <div className="rounded-lg border border-line bg-mist/60 p-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">{t.admin.items}</p>
                        <ul className="mt-2 space-y-1.5 text-sm">
                          {cart.lines.map((l) => (
                            <li key={l.product.id} className="flex justify-between gap-3">
                              <span className="min-w-0 truncate text-ink-700">
                                {localize(l.product.name, lang)} <span className="text-ink-400">× {l.qty}</span>
                              </span>
                              <span className="shrink-0 tabular-nums">{formatPrice(l.lineTotal, lang)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="shrink-0 border-t border-line bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
                      <div className="flex items-baseline justify-between">
                        <span className="font-semibold text-ink-900">{t.cart.total}</span>
                        <span className="font-display text-2xl font-extrabold tracking-tight tabular-nums">{formatPrice(cart.total, lang)}</span>
                      </div>
                      <Button type="submit" size="lg" className="mt-4 w-full" disabled={sending} icon={sending ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}>
                        {sending ? t.order.sending : t.order.submit}
                      </Button>
                      <p className="mt-2.5 text-center text-[0.72rem] leading-snug text-ink-400">{t.order.privacy}</p>
                    </div>
                  </m.form>
                )}

                {effectiveView === 'success' && result && statusMeta && (
                  <m.div key="success" custom={dir} variants={slide} initial="initial" animate="animate" exit="exit" role="status" className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-8 py-10 text-center">
                    <m.span initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 15, delay: 0.1 }} className={cn('grid h-20 w-20 place-items-center rounded-full', statusMeta.tone)}>
                      <statusMeta.Icon className="h-10 w-10" aria-hidden="true" />
                    </m.span>
                    <h3 className="mt-6 text-2xl font-extrabold">{statusMeta.title}</h3>
                    <p className="mt-3 max-w-sm text-[0.95rem] leading-relaxed text-ink-500">{statusMeta.text}</p>
                    <dl className="mt-7 grid w-full max-w-xs grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line text-left">
                      <div className="bg-white p-3">
                        <dt className="text-[0.7rem] font-semibold uppercase tracking-wider text-ink-400">{t.order.number}</dt>
                        <dd className="mt-1 font-mono text-sm font-bold text-ink-900">{result.id}</dd>
                      </div>
                      <div className="bg-white p-3">
                        <dt className="text-[0.7rem] font-semibold uppercase tracking-wider text-ink-400">{t.cart.total}</dt>
                        <dd className="mt-1 text-sm font-bold tabular-nums text-ink-900">{formatPrice(result.total, lang)}</dd>
                      </div>
                    </dl>
                    <Button className="mt-8 w-full max-w-xs" size="lg" variant="dark" onClick={finish}>
                      {t.order.done}
                    </Button>
                  </m.div>
                )}
              </AnimatePresence>
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}
