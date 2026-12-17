import { m } from 'motion/react';
import { ArrowRight, ArrowUpRight, Clock, ExternalLink, FlaskConical, Images, Inbox, Layers, Plus, Settings2 } from 'lucide-react';
import { useMemo } from 'react';
import { useCatalog } from '../../store/catalog';
import { useOrders } from '../../store/orders';
import { useSettings } from '../../store/settings';
import { useLang, useT } from '../../store/ui';
import { cn } from '../../utils/cn';
import { formatDateTime, formatPrice } from '../../utils/format';
import { fill, localize } from '../../utils/localize';
import { CategoryIcon } from '../ui/CategoryIcon';
import { STATUS_TONE } from './OrdersTab';

export type AdminTab = 'overview' | 'categories' | 'products' | 'slides' | 'orders' | 'settings';
export type AdminIntent = 'create-product' | 'create-slide' | null;

const EASE = [0.22, 1, 0.36, 1] as const;

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** Last 7 days of orders (count + sum), oldest first. */
function useWeek(weekdays: string[]) {
  const requests = useOrders((s) => s.requests);
  return useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (6 - i));
      return { date: d, key: dayKey(d), count: 0, sum: 0 };
    });
    const index = new Map(days.map((d) => [d.key, d]));
    for (const r of requests) {
      if (r.kind !== 'order') continue;
      const bucket = index.get(dayKey(new Date(r.createdAt)));
      if (bucket) {
        bucket.count += 1;
        bucket.sum += r.total;
      }
    }
    // Intl lacks uz/kk/ky/tg weekday names in many browsers, so labels come from translations (Mon first).
    return days.map((d) => ({ ...d, label: weekdays[(d.date.getDay() + 6) % 7] }));
  }, [requests, weekdays]);
}

function WeekChart() {
  const t = useT();
  const lang = useLang();
  const week = useWeek(t.admin.dash.weekdays);
  const max = Math.max(1, ...week.map((d) => d.count));
  const total = week.reduce((s, d) => s + d.count, 0);
  const sum = week.reduce((s, d) => s + d.sum, 0);

  return (
    <section aria-labelledby="dash-chart" className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="dash-chart" className="text-base font-bold">
            {t.admin.dash.chartTitle}
          </h2>
          <p className="mt-0.5 text-xs text-ink-400">{t.admin.dash.chartSubtitle}</p>
        </div>
        <div className="flex gap-6 text-right">
          <div>
            <p className="font-display text-2xl font-extrabold leading-none text-ink-950">{total}</p>
            <p className="mt-1 text-xs text-ink-400">{t.admin.stats.orders}</p>
          </div>
          <div>
            <p className="font-display text-2xl font-extrabold leading-none text-ink-950">{formatPrice(sum, lang)}</p>
            <p className="mt-1 text-xs text-ink-400">{t.admin.stats.revenue}</p>
          </div>
        </div>
      </div>
      <div className="mt-6 grid h-44 grid-cols-7 items-end gap-2 sm:gap-3" role="img" aria-label={`${t.admin.dash.chartTitle}: ${week.map((d) => `${d.label} ${d.count}`).join(', ')}`}>
        {week.map((d, i) => {
          const today = i === week.length - 1;
          const ratio = d.count / max;
          return (
            <div key={d.key} className="flex h-full flex-col items-center justify-end gap-2">
              <span className={cn('text-xs font-semibold tabular-nums', d.count ? 'text-ink-800' : 'text-ink-400/60')}>{d.count}</span>
              <div className="relative flex w-full flex-1 items-end overflow-hidden rounded-md bg-mist">
                <m.div
                  className={cn('w-full origin-bottom rounded-md', today ? 'bg-brand-500' : 'bg-ink-800/80')}
                  style={{ height: `${Math.max(ratio * 100, d.count ? 8 : 0)}%` }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ delay: 0.05 * i, duration: 0.6, ease: EASE }}
                />
              </div>
              <span className={cn('text-[0.7rem]', today ? 'font-bold text-brand-600' : 'text-ink-400')}>{d.label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function AdminOverview({ onNavigate }: { onNavigate: (tab: AdminTab, intent?: AdminIntent) => void }) {
  const t = useT();
  const lang = useLang();
  const d = t.admin.dash;
  const products = useCatalog((s) => s.products);
  const categories = useCatalog((s) => s.categories);
  const slides = useCatalog((s) => s.slides);
  const requests = useOrders((s) => s.requests);
  const settings = useSettings((s) => s.settings);
  const missingContacts = [settings.telegram, settings.instagram, settings.map || settings.mapEmbed].filter((v) => !v).length;

  const orders = useMemo(() => requests.filter((r) => r.kind === 'order'), [requests]);
  const today = dayKey(new Date());
  const todayCount = orders.filter((o) => dayKey(new Date(o.createdAt)) === today).length;
  const popular = products.filter((p) => p.popular).length;
  const perCategory = categories.length ? Math.round(products.length / categories.length) : 0;

  const byCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
    return categories.map((c) => ({ c, n: counts.get(c.id) ?? 0 })).sort((a, b) => b.n - a.n);
  }, [products, categories]);
  const maxCat = Math.max(1, ...byCategory.map((x) => x.n));

  const kpis = [
    { tab: 'products' as AdminTab, Icon: FlaskConical, label: t.admin.stats.products, value: products.length, sub: fill(d.kpi.popular, { n: popular }) },
    { tab: 'categories' as AdminTab, Icon: Layers, label: t.admin.stats.categories, value: categories.length, sub: fill(d.kpi.perCategory, { n: perCategory }) },
    { tab: 'slides' as AdminTab, Icon: Images, label: t.admin.stats.slides, value: slides.filter((s) => s.active).length, sub: fill(d.kpi.slides, { n: slides.length }) },
    { tab: 'orders' as AdminTab, Icon: Inbox, label: t.admin.stats.orders, value: orders.length, sub: fill(d.kpi.today, { n: todayCount }) },
  ];

  const quick = [
    { label: t.admin.newProduct, Icon: Plus, onClick: () => onNavigate('products', 'create-product') },
    { label: t.admin.newSlide, Icon: Images, onClick: () => onNavigate('slides', 'create-slide') },
    { label: t.admin.tabs.settings, Icon: Settings2, onClick: () => onNavigate('settings') },
  ];

  return (
    <div className="space-y-6">
      {missingContacts > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-sun-400/50 bg-sun-200/40 p-4 sm:flex-row sm:items-center">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-ink-800">
            <Clock className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-ink-900">{fill(t.admin.settings.missing, { n: missingContacts })}</p>
            <p className="text-xs text-ink-600">{t.admin.settings.missingText}</p>
          </div>
          <button type="button" onClick={() => onNavigate('settings')} className="inline-flex h-9 items-center gap-1.5 self-start rounded-lg bg-ink-900 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-500 sm:self-auto">
            {t.admin.settings.configure}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* KPIs */}
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {kpis.map(({ tab, Icon, label, value, sub }, i) => (
          <m.li key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i, duration: 0.4, ease: EASE }}>
            <button
              type="button"
              onClick={() => onNavigate(tab)}
              className="group relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-white p-4 text-left shadow-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift sm:p-5"
            >
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-brand-500 transition-transform duration-500 group-hover:scale-x-100" />
              <span className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-400">{label}</span>
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-500 group-hover:text-white">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </span>
              <span className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink-950 sm:text-4xl">{value}</span>
              <span className="mt-1 flex items-center gap-1 text-xs text-ink-500">
                {sub}
                <ArrowUpRight className="h-3.5 w-3.5 text-ink-400/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-500" aria-hidden="true" />
              </span>
            </button>
          </m.li>
        ))}
      </ul>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <WeekChart />
        </div>
        <section aria-labelledby="dash-quick" className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-6">
          <h2 id="dash-quick" className="text-base font-bold">
            {t.admin.quick}
          </h2>
          <ul className="mt-4 space-y-2">
            {quick.map(({ label, Icon, onClick }) => (
              <li key={label}>
                <button type="button" onClick={onClick} className="group flex w-full items-center gap-3 rounded-lg border border-line px-3.5 py-3 text-left text-sm font-semibold text-ink-900 transition-colors hover:border-brand-200 hover:bg-brand-50/50">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink-950 text-sun-400 transition-colors group-hover:bg-brand-500 group-hover:text-white">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="flex-1">{label}</span>
                  <ArrowRight className="h-4 w-4 text-ink-400/60 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-500" aria-hidden="true" />
                </button>
              </li>
            ))}
            <li>
              <a href="/" target="_blank" rel="noopener noreferrer" className="group flex w-full items-center gap-3 rounded-lg border border-line px-3.5 py-3 text-sm font-semibold text-ink-900 transition-colors hover:border-brand-200 hover:bg-brand-50/50">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink-950 text-sun-400 transition-colors group-hover:bg-brand-500 group-hover:text-white">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="flex-1">{d.viewSite}</span>
                <ArrowUpRight className="h-4 w-4 text-ink-400/60 group-hover:text-brand-500" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Recent orders */}
        <section aria-labelledby="dash-recent" className="overflow-hidden rounded-xl border border-line bg-white shadow-card xl:col-span-2">
          <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
            <h2 id="dash-recent" className="text-base font-bold">
              {t.admin.recent}
            </h2>
            <button type="button" onClick={() => onNavigate('orders')} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
              {t.admin.tabs.orders}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          {requests.length ? (
            <ul className="divide-y divide-line">
              {requests.slice(0, 6).map((r) => (
                <li key={r.id} className="flex items-center gap-4 px-5 py-3.5 text-sm sm:px-6">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mist font-display text-xs font-bold text-ink-700">
                    {r.customerName.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink-900">{r.customerName}</p>
                    <p className="truncate text-xs text-ink-400">
                      {r.id} · {formatDateTime(r.createdAt, lang)}
                    </p>
                  </div>
                  <span className={cn('hidden rounded-md px-2 py-0.5 text-[0.7rem] font-bold ring-1 ring-inset xs:inline', STATUS_TONE[r.status])}>{t.admin.status[r.status]}</span>
                  <span className="w-24 shrink-0 text-right font-semibold tabular-nums text-ink-900">{r.kind === 'order' ? formatPrice(r.total, lang) : t.admin.kind.contact}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-mist text-ink-400">
                <Inbox className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 font-semibold text-ink-900">{t.admin.noOrders}</p>
              <p className="mt-1 max-w-xs text-sm text-ink-500">{t.admin.noOrdersText}</p>
            </div>
          )}
        </section>

        {/* Catalog breakdown */}
        <section aria-labelledby="dash-cats" className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center justify-between">
            <h2 id="dash-cats" className="text-base font-bold">
              {d.byCategory}
            </h2>
            <button type="button" onClick={() => onNavigate('categories')} aria-label={t.admin.tabs.categories} className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 hover:bg-mist hover:text-ink-900">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <ul className="mt-4 space-y-3">
            {byCategory.map(({ c, n }, i) => (
              <li key={c.id}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2 text-ink-700">
                    <CategoryIcon icon={c.icon} className="h-4 w-4 shrink-0 text-brand-500" />
                    <span className="truncate">{localize(c.name, lang)}</span>
                  </span>
                  <span className="font-semibold tabular-nums text-ink-900">{n}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-mist">
                  <m.div
                    className="h-full origin-left rounded-full bg-gradient-to-r from-brand-500 to-brand-600"
                    style={{ width: `${(n / maxCat) * 100}%` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.04 * i, duration: 0.6, ease: EASE }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
