import { m } from 'motion/react';
import { ArrowRight, ClipboardList, MousePointerClick, PhoneCall, ShoppingBag, Send } from 'lucide-react';
import { useMemo } from 'react';
import { resolveCart, useCart } from '../../store/cart';
import { useCatalog } from '../../store/catalog';
import { useContacts } from '../../store/settings';
import { useLang, useT } from '../../store/ui';
import { formatPrice } from '../../utils/format';
import { fill, localize } from '../../utils/localize';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../routes/paths';
import { scrollToSection } from '../../utils/scroll';
import { Button } from '../ui/Button';
import { Reveal } from '../ui/Reveal';
import { RichText } from '../ui/RichText';

const STEP_ICONS = [MousePointerClick, ShoppingBag, ClipboardList, PhoneCall];
const PREVIEW = 4;

function OrderSummary() {
  const t = useT();
  const lang = useLang();
  const lines = useCart((s) => s.lines);
  const open = useCart((s) => s.open);
  const products = useCatalog((s) => s.products);
  const cart = useMemo(() => resolveCart(lines, products), [lines, products]);
  const { hours } = useContacts();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const browse = () => (pathname === ROUTES.analyses ? scrollToSection('catalog') : navigate(ROUTES.analyses));

  return (
    <div id="order" className="scroll-mt-24 rounded-xl bg-white p-6 text-ink-900 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-extrabold">{t.how.summaryTitle}</h3>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-brand-50 px-2 py-1 text-xs font-bold text-brand-700">
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          {fill(t.how.summaryItems, { n: cart.count })}
        </span>
      </div>

      {cart.lines.length ? (
        <>
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {cart.lines.slice(0, PREVIEW).map(({ product, qty, lineTotal }) => (
              <li key={product.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span className="min-w-0 truncate text-ink-700">
                  {localize(product.name, lang)} <span className="text-ink-400">× {qty}</span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums">{formatPrice(lineTotal, lang)}</span>
              </li>
            ))}
            {cart.lines.length > PREVIEW && <li className="py-3 text-sm text-ink-400">+ {cart.lines.length - PREVIEW}</li>}
          </ul>
          <div className="mt-5 flex items-baseline justify-between gap-3">
            <span className="text-sm font-medium text-ink-500">{t.how.total}</span>
            <span className="font-display text-2xl font-extrabold tracking-tight">{formatPrice(cart.total, lang)}</span>
          </div>
          <Button className="mt-5 w-full" size="lg" onClick={() => open('checkout')} trailing={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
            {t.how.checkout}
          </Button>
        </>
      ) : (
        <>
          <div className="mt-5 flex flex-col items-center rounded-lg border border-dashed border-line-strong bg-mist px-5 py-8 text-center">
            <ShoppingBag className="h-8 w-8 text-ink-400" aria-hidden="true" />
            <p className="mt-3 max-w-[16rem] text-sm text-ink-500">{t.how.summaryEmpty}</p>
          </div>
          <Button className="mt-5 w-full" size="lg" variant="dark" onClick={browse} trailing={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
            {t.how.browse}
          </Button>
        </>
      )}
      <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-ink-400">
        <Send className="h-3.5 w-3.5" aria-hidden="true" />
        Telegram · {hours}
      </p>
    </div>
  );
}

export function HowItWorks() {
  const t = useT();
  return (
    <section id="how" aria-labelledby="how-title" className="relative overflow-hidden bg-ink-950 py-20 text-white sm:py-24 lg:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-brand-500/20 blur-[120px]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />

      <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="eyebrow !text-sun-400 before:!bg-sun-400">{t.how.eyebrow}</p>
            <h2 id="how-title" className="mt-4 text-[1.85rem] font-extrabold leading-[1.1] !text-white sm:text-4xl lg:text-[2.75rem] [&_.hl]:bg-none [&_.hl]:text-sun-400">
              <RichText text={t.how.title} />
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/65 sm:text-lg">{t.how.subtitle}</p>
          </Reveal>

          <ol className="relative mt-12">
            {/* Timeline rail, drawn on scroll */}
            <span aria-hidden="true" className="absolute bottom-6 left-[1.35rem] top-6 w-px bg-white/10" />
            <m.span
              aria-hidden="true"
              className="absolute bottom-6 left-[1.35rem] top-6 w-px origin-top bg-gradient-to-b from-brand-500 to-sun-400"
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            />
            {t.how.steps.map((step, i) => {
              const Icon = STEP_ICONS[i] ?? ClipboardList;
              return (
                <m.li
                  key={i}
                  className="relative flex gap-5 pb-9 last:pb-0"
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ delay: 0.15 + i * 0.12, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-white/15 bg-ink-900 text-sun-400 shadow-[0_0_0_6px_var(--color-ink-950)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="pt-1">
                    <p className="font-display text-xs font-bold tracking-[0.2em] text-white/40">{String(i + 1).padStart(2, '0')}</p>
                    <h3 className="mt-1 text-lg font-bold !text-white sm:text-xl">{step.title}</h3>
                    <p className="mt-1.5 max-w-md text-[0.95rem] leading-relaxed text-white/60">{step.text}</p>
                  </div>
                </m.li>
              );
            })}
          </ol>
        </div>

        <Reveal className="lg:col-span-5 lg:pt-10" delay={0.1}>
          <div className="lg:sticky lg:top-24">
            <OrderSummary />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
