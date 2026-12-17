import type { SiteSettings } from '../store/settings';
import type { Lang, OrderItemSnapshot, OrderStatus } from '../types';

/**
 * API base URL *including* the /api prefix.
 *  - production (.env.production): "/api"  → same origin, nginx proxies to 127.0.0.1:8015
 *  - dev: "/api" (Vite proxy) or "http://localhost:8015/api"
 */
const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
const TIMEOUT_MS = 10_000;

export interface OrderPayload {
  customerName: string;
  phone: string;
  address: string;
  comment: string;
  language: Lang;
  items: OrderItemSnapshot[];
  total: number;
}

export interface ContactPayload {
  name: string;
  phone: string;
  message: string;
  language: Lang;
}

export interface SubmitResult {
  status: OrderStatus;
  orderId?: string;
}

/** Error with the backend's machine-readable code (e.g. INVALID_CREDENTIALS) or NETWORK. */
export class ApiError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
  ) {
    super(code);
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT';
  body?: unknown;
  token?: string;
}

async function request<T>(path: string, { method = 'GET', body, token }: RequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch {
    throw new ApiError('NETWORK', 0);
  } finally {
    window.clearTimeout(timer);
  }
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string } & T;
  if (!res.ok || data.ok === false) throw new ApiError(data.error ?? `HTTP_${res.status}`, res.status);
  return data;
}

// ─── Public ────────────────────────────────────────────────────────────────

interface SubmitResponse {
  delivered?: boolean;
  orderId?: string;
}

/** Never throws: any failure maps to "offline" so the caller stores the request locally. */
async function submit(path: string, body: unknown): Promise<SubmitResult> {
  try {
    const data = await request<SubmitResponse>(path, { method: 'POST', body });
    return { status: data.delivered ? 'sent' : 'demo', orderId: data.orderId };
  } catch {
    return { status: 'offline' };
  }
}

export const submitOrder = (payload: OrderPayload) => submit('/order', payload);
export const submitContact = (payload: ContactPayload) => submit('/contact', payload);

export interface SettingsRecord {
  /** null until an admin saves settings for the first time. */
  settings: Partial<SiteSettings> | null;
  updatedAt: string | null;
}

export const siteApi = {
  settings: () => request<SettingsRecord>('/settings'),
};

// ─── Admin ─────────────────────────────────────────────────────────────────

export interface AdminSession {
  token: string;
  username: string;
  /** Unix seconds. */
  expiresAt: number;
}

export interface ServerRequest {
  id: string;
  kind: 'order' | 'contact';
  createdAt: string;
  delivered: boolean;
  mode: 'telegram' | 'demo' | 'failed';
  language: Lang;
  customerName?: string;
  name?: string;
  phone: string;
  address?: string;
  comment?: string;
  message?: string;
  items?: OrderItemSnapshot[];
  total?: number;
}

export const adminApi = {
  login: (username: string, password: string) => request<AdminSession>('/admin/login', { method: 'POST', body: { username, password } }),
  me: (token: string) => request<{ username: string }>('/admin/me', { token }),
  saveSettings: (token: string, settings: SiteSettings) => request<SettingsRecord>('/admin/settings', { method: 'PUT', body: settings, token }),
  requests: (token: string, limit = 200) => request<{ items: ServerRequest[] }>(`/admin/requests?limit=${limit}`, { token }).then((r) => r.items),
};
