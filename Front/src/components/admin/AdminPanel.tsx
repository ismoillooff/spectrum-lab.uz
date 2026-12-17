import { AnimatePresence, m } from 'motion/react';
import { ChevronRight, ExternalLink, FlaskConical, Images, Inbox, Info, Layers, LayoutDashboard, LogOut, Menu, RotateCcw, Settings2, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOverlay } from '../../hooks/useOverlay';
import { ROUTES } from '../../routes/paths';
import { useAuth } from '../../store/auth';
import { useCatalog } from '../../store/catalog';
import { useOrders } from '../../store/orders';
import { useSettings } from '../../store/settings';
import { useT, useUi } from '../../store/ui';
import { cn } from '../../utils/cn';
import { fill } from '../../utils/localize';
import { LanguageSwitcher } from '../layout/LanguageSwitcher';
import { Logo } from '../ui/Logo';
import { AdminOverview, type AdminIntent, type AdminTab } from './AdminOverview';
import { CategoriesTab } from './CategoriesTab';
import { ConfirmDialog } from './Modal';
import { OrdersTab } from './OrdersTab';
import { ProductsTab } from './ProductsTab';
import { SettingsTab } from './SettingsTab';
import { SlidesTab } from './SlidesTab';

const TAB_KEY = 'spectrum:admin-tab';
const TAB_ICONS: Record<AdminTab, typeof Layers> = {
  overview: LayoutDashboard,
  categories: Layers,
  products: FlaskConical,
  slides: Images,
  orders: Inbox,
  settings: Settings2,
};
const GROUPS: Array<{ key: 'main' | 'content' | 'sales' | 'system'; tabs: AdminTab[] }> = [
  { key: 'main', tabs: ['overview'] },
  { key: 'content', tabs: ['categories', 'products', 'slides'] },
  { key: 'sales', tabs: ['orders'] },
  { key: 'system', tabs: ['settings'] },
];

function readTab(): AdminTab {
  try {
    const saved = sessionStorage.getItem(TAB_KEY) as AdminTab | null;
    return saved && saved in TAB_ICONS ? saved : 'overview';
  } catch {
    return 'overview';
  }
}

/** Navy sidebar: brand, grouped navigation with live counters, demo tools, user card. */
function Sidebar({ tab, onSelect, onReset, onClose }: { tab: AdminTab; onSelect: (tab: AdminTab) => void; onReset: () => void; onClose?: () => void }) {
  const t = useT();
  const username = useAuth((s) => s.session?.username ?? '');
  const logout = useAuth((s) => s.logout);
  const productCount = useCatalog((s) => s.products.length);
  const categoryCount = useCatalog((s) => s.categories.length);
  const slideCount = useCatalog((s) => s.slides.filter((x) => x.active).length);
  const requestCount = useOrders((s) => s.requests.length);
  const settings = useSettings((s) => s.settings);
  const missing = [settings.telegram, settings.instagram, settings.map || settings.mapEmbed].filter((v) => !v).length;

  const badge: Partial<Record<AdminTab, ReactNode>> = {
    categories: categoryCount,
    products: productCount,
    slides: slideCount,
    orders: requestCount || null,
    settings: missing ? <span className="block h-2 w-2 rounded-full bg-sun-400" aria-label={fill(t.admin.settings.missing, { n: missing })} /> : null,
  };
  const groupLabel = { main: null, content: t.admin.dash.groups.content, sales: t.admin.dash.groups.sales, system: t.admin.dash.groups.system };

  return (
    <div className="flex h-full flex-col bg-ink-950 text-white">
      <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/10 px-5">
        <div className="flex items-center gap-2">
          <Logo invert className="min-w-0 [&>span:last-child]:whitespace-nowrap [&>span:last-child]:text-base" />
          <span className="rounded bg-sun-400 px-1.5 py-0.5 text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-950">Admin</span>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} aria-label={t.common.close} className="grid h-9 w-9 place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav aria-label={t.admin.title} className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
        {GROUPS.map((group) => (
          <div key={group.key} className="mb-5 last:mb-0">
            {groupLabel[group.key] && <p className="mb-2 px-3 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-white/35">{groupLabel[group.key]}</p>}
            <ul className="space-y-1">
              {group.tabs.map((key) => {
                const Icon = TAB_ICONS[key];
                const active = key === tab;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => onSelect(key)}
                      className={cn(
                        'group relative flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                        active ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white',
                      )}
                    >
                      <span aria-hidden="true" className={cn('absolute inset-y-2 left-0 w-[3px] rounded-full bg-brand-500 transition-transform duration-300', active ? 'scale-y-100' : 'scale-y-0')} />
                      <Icon className={cn('h-[18px] w-[18px] shrink-0 transition-colors', active ? 'text-sun-400' : 'text-white/45 group-hover:text-white/80')} aria-hidden="true" />
                      <span className="flex-1 truncate text-left">{t.admin.tabs[key]}</span>
                      {badge[key] !== undefined && badge[key] !== null && (
                        typeof badge[key] === 'number' ? (
                          <span className={cn('min-w-6 rounded-md px-1.5 py-0.5 text-center text-[0.7rem] font-bold tabular-nums', active ? 'bg-brand-500 text-white' : 'bg-white/10 text-white/70')}>{badge[key]}</span>
                        ) : (
                          badge[key]
                        )
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-3 border-t border-white/10 p-4">
        <p className="flex gap-2 text-[0.72rem] leading-relaxed text-white/45">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {t.admin.demoNote}
        </p>
        <button type="button" onClick={onReset} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-white/55 transition-colors hover:bg-white/5 hover:text-white">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {t.admin.reset}
        </button>
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sun-400 font-display text-sm font-extrabold uppercase text-ink-950">{username.slice(0, 2) || 'A'}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{username}</p>
            <p className="text-xs text-white/45">{t.admin.dash.role}</p>
          </div>
          <button type="button" onClick={logout} aria-label={t.admin.logout} title={t.admin.logout} className="grid h-9 w-9 place-items-center rounded-lg text-white/60 transition-colors hover:bg-brand-500 hover:text-white">
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

function MobileSidebar(props: { open: boolean; onClose: () => void; tab: AdminTab; onSelect: (tab: AdminTab) => void; onReset: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const t = useT();
  useOverlay(props.open, ref, props.onClose);
  return (
    <AnimatePresence>
      {props.open && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <m.div className="absolute inset-0 bg-ink-950/50 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={props.onClose} />
          <m.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={t.admin.title}
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 left-0 w-[290px] max-w-[85vw] shadow-2xl"
          >
            <Sidebar tab={props.tab} onSelect={props.onSelect} onReset={props.onReset} onClose={props.onClose} />
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function AdminPanel() {
  const t = useT();
  const toast = useUi((s) => s.toast);
  const resetDemo = useCatalog((s) => s.resetDemo);
  const username = useAuth((s) => s.session?.username ?? '');
  const navigate = useNavigate();
  const [tab, setTab] = useState<AdminTab>(readTab);
  const [intent, setIntent] = useState<AdminIntent>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem(TAB_KEY, tab);
    } catch {
      /* ignore */
    }
  }, [tab]);

  const select = (next: AdminTab, nextIntent: AdminIntent = null) => {
    setTab(next);
    setIntent(nextIntent);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };
  const openReset = () => {
    setMenuOpen(false);
    setConfirmReset(true);
  };

  const title = tab === 'overview' ? fill(t.admin.dash.welcome, { name: username }) : t.admin.tabs[tab];

  return (
    <div className="min-h-[100dvh] bg-mist lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
      <div className="hidden bg-ink-950 lg:block">
        <aside aria-label={t.admin.title} data-admin-sidebar className="sticky top-0 h-[100dvh]">
          <Sidebar tab={tab} onSelect={(k) => select(k)} onReset={openReset} />
        </aside>
      </div>
      <MobileSidebar open={menuOpen} onClose={() => setMenuOpen(false)} tab={tab} onSelect={(k) => select(k)} onReset={openReset} />

      <div className="flex min-w-0 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-10">
            <button type="button" onClick={() => setMenuOpen(true)} aria-label={t.admin.dash.openMenu} aria-expanded={menuOpen} className="grid h-10 w-10 place-items-center rounded-lg border border-line text-ink-900 hover:bg-mist lg:hidden">
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <nav aria-label={t.admin.title} className="min-w-0 flex-1">
              <ol className="flex items-center gap-1.5 text-sm">
                <li className="hidden text-ink-400 sm:block">
                  <button type="button" onClick={() => select('overview')} className="rounded hover:text-ink-900">
                    {t.admin.title}
                  </button>
                </li>
                <li aria-hidden="true" className="hidden sm:block">
                  <ChevronRight className="h-3.5 w-3.5 text-ink-400" />
                </li>
                <li aria-current="page" className="truncate font-semibold text-ink-900">
                  {t.admin.tabs[tab]}
                </li>
              </ol>
            </nav>
            <LanguageSwitcher />
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.admin.dash.viewSite}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm font-semibold text-ink-800 transition-colors hover:border-ink-900"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">{t.admin.dash.viewSite}</span>
            </a>
            <button
              type="button"
              onClick={() => navigate(ROUTES.home)}
              aria-label={t.admin.back}
              title={t.admin.back}
              className="hidden h-10 items-center gap-2 rounded-lg bg-ink-900 px-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 xl:inline-flex"
            >
              {t.admin.back}
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-8">
          <div className="mx-auto max-w-[1240px]">
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={tab}
                id="admin-tabpanel"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              >
                <header className="mb-6 sm:mb-8">
                  <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
                  <p className="mt-1.5 text-sm text-ink-500 sm:text-base">{t.admin.dash.tabDesc[tab]}</p>
                </header>
                {tab === 'overview' && <AdminOverview onNavigate={select} />}
                {tab === 'categories' && <CategoriesTab />}
                {tab === 'products' && <ProductsTab autoCreate={intent === 'create-product'} />}
                {tab === 'slides' && <SlidesTab autoCreate={intent === 'create-slide'} />}
                {tab === 'orders' && <OrdersTab />}
                {tab === 'settings' && <SettingsTab />}
              </m.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        message={t.admin.resetConfirm}
        confirmLabel={t.admin.reset}
        onConfirm={() => {
          resetDemo();
          toast({ title: t.admin.resetDone, tone: 'success' });
        }}
      />
    </div>
  );
}
