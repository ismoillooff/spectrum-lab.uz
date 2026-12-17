import { Inbox, LoaderCircle, MapPin, MessageSquare, Phone, RefreshCw, Trash2, TriangleAlert } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { LANG_LABELS } from '../../data/translations';
import { adminApi, ApiError, type ServerRequest } from '../../services/api';
import { useAuth } from '../../store/auth';
import { useOrders } from '../../store/orders';
import { useLang, useT, useUi } from '../../store/ui';
import type { OrderStatus, StoredRequest } from '../../types';
import { cn } from '../../utils/cn';
import { formatDateTime, formatPrice } from '../../utils/format';
import { Button } from '../ui/Button';
import { IconButton } from './fields';
import { ConfirmDialog } from './Modal';

type Kind = 'all' | StoredRequest['kind'];
type Source = 'local' | 'server';

export const STATUS_TONE: Record<OrderStatus, string> = {
  sent: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  demo: 'bg-sun-200/70 text-ink-900 ring-sun-400/40',
  offline: 'bg-brand-50 text-brand-700 ring-brand-500/20',
};

/** Maps a server-side record (JSONL / future DB row) onto the shape the list renders. */
function fromServer(r: ServerRequest): StoredRequest {
  return {
    id: r.id,
    kind: r.kind,
    createdAt: r.createdAt,
    customerName: r.customerName ?? r.name ?? '—',
    phone: r.phone,
    address: r.address,
    comment: r.comment ?? r.message,
    language: r.language,
    items: r.items ?? [],
    total: r.total ?? 0,
    status: r.delivered ? 'sent' : r.mode === 'failed' ? 'offline' : 'demo',
  };
}

function RequestList({ list, onDelete }: { list: StoredRequest[]; onDelete?: (id: string) => void }) {
  const t = useT();
  const lang = useLang();
  return (
    <ul className="space-y-3">
      {list.map((r) => (
        <li key={r.id} className="rounded-xl border border-line bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-bold text-ink-900">{r.id}</span>
                <span className={cn('rounded-md px-2 py-0.5 text-[0.7rem] font-bold ring-1 ring-inset', STATUS_TONE[r.status])}>{t.admin.status[r.status]}</span>
                <span className="rounded-md bg-mist px-2 py-0.5 text-[0.7rem] font-semibold text-ink-500">{t.admin.kind[r.kind]}</span>
              </div>
              <p className="mt-1 text-xs text-ink-400">
                {formatDateTime(r.createdAt, lang)} · {LANG_LABELS[r.language]?.short ?? r.language}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {r.kind === 'order' && <p className="font-display text-lg font-extrabold tabular-nums text-ink-950">{formatPrice(r.total, lang)}</p>}
              {onDelete && (
                <IconButton label={t.admin.delete} tone="danger" onClick={() => onDelete(r.id)}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </IconButton>
              )}
            </div>
          </div>

          <div className="mt-4 grid gap-4 border-t border-line pt-4 md:grid-cols-2">
            <dl className="space-y-1.5 text-sm">
              <div className="flex gap-2">
                <dt className="sr-only">{t.admin.customer}</dt>
                <dd className="font-semibold text-ink-900">{r.customerName}</dd>
              </div>
              <div className="flex items-center gap-2 text-ink-600">
                <Phone className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
                <a href={`tel:${r.phone.replace(/\s/g, '')}`} className="tabular-nums hover:text-brand-600">
                  {r.phone}
                </a>
              </div>
              {r.address && (
                <div className="flex items-start gap-2 text-ink-600">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-400" aria-hidden="true" />
                  <span className="min-w-0 break-words">{r.address}</span>
                </div>
              )}
              {r.comment && (
                <div className="flex items-start gap-2 text-ink-600">
                  <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-400" aria-hidden="true" />
                  <span className="min-w-0 break-words">{r.comment}</span>
                </div>
              )}
            </dl>
            {r.items.length > 0 && (
              <ul className="space-y-1 rounded-lg bg-mist/70 p-3 text-sm">
                {r.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3">
                    <span className="min-w-0 truncate text-ink-700">
                      {item.name} <span className="text-ink-400">× {item.qty}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-ink-900">{formatPrice(item.price * item.qty, lang)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function useServerRequests(enabled: boolean) {
  const token = useAuth((s) => s.session?.token);
  const logout = useAuth((s) => s.logout);
  const [items, setItems] = useState<StoredRequest[]>([]);
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle');

  const load = useCallback(async () => {
    if (!token) return;
    setState('loading');
    try {
      setItems((await adminApi.requests(token)).map(fromServer));
      setState('idle');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) logout();
      setState('error');
    }
  }, [token, logout]);

  useEffect(() => {
    if (enabled) void load();
  }, [enabled, load]);

  return { items, state, reload: load };
}

export function OrdersTab() {
  const t = useT();
  const toast = useUi((s) => s.toast);
  const local = useOrders((s) => s.requests);
  const remove = useOrders((s) => s.remove);
  const clear = useOrders((s) => s.clear);
  const [source, setSource] = useState<Source>('local');
  const [kind, setKind] = useState<Kind>('all');
  const [confirmClear, setConfirmClear] = useState(false);
  const server = useServerRequests(source === 'server');

  const requests = source === 'local' ? local : server.items;
  const list = useMemo(() => (kind === 'all' ? requests : requests.filter((r) => r.kind === kind)), [requests, kind]);

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="flex gap-1 rounded-lg bg-ink-900 p-1" role="tablist" aria-label={t.admin.tabs.orders}>
            {(['local', 'server'] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={source === s}
                onClick={() => setSource(s)}
                className={cn('h-9 flex-1 rounded-md px-3 text-sm font-semibold transition-colors sm:flex-none', source === s ? 'bg-white text-ink-950' : 'text-white/70 hover:text-white')}
              >
                {s === 'local' ? t.admin.sourceLocal : t.admin.sourceServer}
              </button>
            ))}
          </div>
          <div className="flex gap-1 rounded-lg bg-white p-1 ring-1 ring-line" role="tablist" aria-label={t.admin.kind.all}>
            {(['all', 'order', 'contact'] as const).map((k) => {
              const n = k === 'all' ? requests.length : requests.filter((r) => r.kind === k).length;
              return (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={kind === k}
                  onClick={() => setKind(k)}
                  className={cn('h-9 flex-1 rounded-md px-3 text-sm font-semibold transition-colors sm:flex-none', kind === k ? 'bg-mist text-ink-950' : 'text-ink-600 hover:bg-mist')}
                >
                  {t.admin.kind[k]} <span className="opacity-60">{n}</span>
                </button>
              );
            })}
          </div>
        </div>
        {source === 'local' && local.length > 0 && (
          <Button variant="secondary" size="sm" onClick={() => setConfirmClear(true)} icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}>
            {t.admin.clearOrders}
          </Button>
        )}
        {source === 'server' && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void server.reload()}
            disabled={server.state === 'loading'}
            icon={server.state === 'loading' ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-4 w-4" aria-hidden="true" />}
          >
            {t.admin.refresh}
          </Button>
        )}
      </div>

      {source === 'server' && (
        <p className="mb-4 text-sm text-ink-500" aria-live="polite">
          {t.admin.serverHint}
        </p>
      )}
      {source === 'server' && server.state === 'error' && (
        <p role="alert" className="mb-4 flex items-center gap-2 rounded-lg border border-brand-100 bg-brand-50 px-3.5 py-3 text-sm font-medium text-brand-700">
          <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          {t.admin.serverError}
        </p>
      )}

      {!list.length ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-line-strong bg-white px-6 py-16 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-mist text-ink-400">
            {server.state === 'loading' && source === 'server' ? <LoaderCircle className="h-6 w-6 animate-spin" aria-hidden="true" /> : <Inbox className="h-6 w-6" aria-hidden="true" />}
          </span>
          <p className="mt-4 font-display text-lg font-bold text-ink-900">{t.admin.noOrders}</p>
          <p className="mt-1 max-w-sm text-sm text-ink-500">{t.admin.noOrdersText}</p>
        </div>
      ) : (
        <RequestList
          list={list}
          onDelete={
            source === 'local'
              ? (id) => {
                  remove(id);
                  toast({ title: t.admin.deleted, tone: 'info' });
                }
              : undefined
          }
        />
      )}

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        message={t.admin.clearConfirm}
        confirmLabel={t.admin.clearOrders}
        onConfirm={() => {
          clear();
          toast({ title: t.admin.deleted, tone: 'info' });
        }}
      />
    </div>
  );
}
