/**
 * Normalisation + validation for admin-editable contact links.
 * Every normaliser returns { value } (canonical https URL, or '' when empty) or { error }.
 */
import { digitsOnly, isValidPhone } from './phone';

export type Normalized = { value: string; error?: undefined } | { value?: undefined; error: 'url' | 'phone' | 'embed' };

const HANDLE = /^@?([A-Za-z0-9_.]{2,64})$/;

function parseUrl(input: string): URL | null {
  try {
    const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null;
  } catch {
    return null;
  }
}

const hostIs = (url: URL, ...hosts: string[]) => hosts.some((h) => url.hostname === h || url.hostname === `www.${h}`);

/** "@spectrumlab", "t.me/spectrumlab" or "https://t.me/spectrumlab" → "https://t.me/spectrumlab" */
export function normalizeTelegram(input: string): Normalized {
  const raw = input.trim();
  if (!raw) return { value: '' };
  const handle = raw.match(HANDLE);
  if (handle && !raw.includes('.')) return { value: `https://t.me/${handle[1]}` };
  const url = parseUrl(raw);
  if (!url || !hostIs(url, 't.me', 'telegram.me') || url.pathname.length < 3) return { error: 'url' };
  return { value: `https://t.me${url.pathname}${url.search}` };
}

/** "@spectrumlab.uz" or instagram.com URL → "https://instagram.com/spectrumlab.uz" */
export function normalizeInstagram(input: string): Normalized {
  const raw = input.trim();
  if (!raw) return { value: '' };
  if (raw.startsWith('@')) {
    const handle = raw.match(HANDLE);
    return handle ? { value: `https://instagram.com/${handle[1]}` } : { error: 'url' };
  }
  const url = parseUrl(raw);
  if (url && hostIs(url, 'instagram.com') && url.pathname.length > 1) return { value: `https://instagram.com${url.pathname.replace(/\/+$/, '')}` };
  const handle = raw.match(HANDLE);
  return handle && !raw.includes('/') && !/\.(com|uz|ru)$/i.test(raw) ? { value: `https://instagram.com/${handle[1]}` } : { error: 'url' };
}

/** "+998 99 818 01 11" or a wa.me link → "https://wa.me/998998180111" */
export function normalizeWhatsApp(input: string): Normalized {
  const raw = input.trim();
  if (!raw) return { value: '' };
  if (/^[+\d\s()-]+$/.test(raw)) return isValidPhone(raw) ? { value: `https://wa.me/${digitsOnly(raw)}` } : { error: 'phone' };
  const url = parseUrl(raw);
  if (!url) return { error: 'url' };
  if (hostIs(url, 'wa.me')) return /^\/\d{10,15}/.test(url.pathname) ? { value: `https://wa.me${url.pathname}` } : { error: 'url' };
  if (hostIs(url, 'api.whatsapp.com', 'whatsapp.com', 'chat.whatsapp.com')) return { value: `https://${url.hostname}${url.pathname}${url.search}` };
  return { error: 'url' };
}

/** Any https map link (Yandex, Google Maps, 2GIS …). */
export function normalizeMap(input: string): Normalized {
  const raw = input.trim();
  if (!raw) return { value: '' };
  const url = parseUrl(raw);
  return url && url.hostname.includes('.') ? { value: url.href.replace(/^http:/, 'https:') } : { error: 'url' };
}

/**
 * Map providers whose embed pages may be framed (keep in sync with Backend/app/schemas.py
 * `_EMBED_HOSTS` and the CSP `frame-src` in deploy/nginx/spectrum-lab-security-headers.conf).
 */
const EMBED_HOSTS: Record<string, string> = {
  'www.google.com': '/maps/embed',
  'maps.google.com': '/maps',
  'yandex.uz': '/map-widget/',
  'yandex.ru': '/map-widget/',
  'yandex.com': '/map-widget/',
  'www.openstreetmap.org': '/export/embed.html',
};

function embedUrl(value: string): URL | null {
  if (!/^https:\/\/[^\s"'<>]+$/i.test(value) || value.length > 2000) return null;
  try {
    const url = new URL(value);
    const prefix = EMBED_HOSTS[url.hostname];
    return url.protocol === 'https:' && !url.username && !url.port && prefix && url.pathname.startsWith(prefix) ? url : null;
  } catch {
    return null;
  }
}

/**
 * Accepts the whole `<iframe src="…" width="600" …>` snippet from Google Maps
 * ("Share → Embed a map") or just its src. Only the src is kept — pasted HTML is never rendered.
 */
export function normalizeMapEmbed(input: string): Normalized {
  const raw = input.trim();
  if (!raw) return { value: '' };
  const src = /<iframe\b/i.test(raw) ? raw.match(/\ssrc\s*=\s*(["'])(.*?)\1/is)?.[2] : raw;
  if (!src) return { error: 'embed' };
  const decoded = src.trim().replace(/&amp;/g, '&').replace(/^http:\/\//i, 'https://');
  const url = embedUrl(decoded);
  return url ? { value: url.href } : { error: 'embed' };
}

/** Render-time guard for the iframe src (tampered cache / old data can't frame other sites). */
export function safeEmbed(value: string | undefined | null): string | undefined {
  return value ? embedUrl(value)?.href : undefined;
}

/**
 * Google's pb embed carries the UI language (`…!3m2!1suz!2s…`). Swap it for the site language
 * so the map labels follow the language switcher. Other providers are returned unchanged.
 */
export function localizeEmbed(src: string | undefined, htmlLang: string): string | undefined {
  const url = src ? embedUrl(src) : null;
  if (!url || url.hostname !== 'www.google.com' || !/^[a-z]{2,3}$/.test(htmlLang)) return url?.href;
  return safeEmbed(url.href.replace(/(!\dm2!1s)[a-z]{2,3}(?:-[A-Za-z]{2})?(!2s)/g, `$1${htmlLang}$2`));
}

const COORD = /^-?\d{1,3}(\.\d+)?$/;

/**
 * "Open in maps" link derived from an embed src, used when the admin set only the embed:
 *  - Google `pb=…!2d<lng>!3d<lat>…` → maps search at those coordinates
 *  - Yandex `map-widget/v1/?…` → the same query on yandex.{uz,ru,com}/maps/
 *  - OSM `export/embed.html?…&marker=lat,lng` → openstreetmap.org marker
 */
export function mapLinkFromEmbed(value: string | undefined | null): string | undefined {
  const url = value ? embedUrl(value) : null;
  if (!url) return undefined;
  if (url.hostname.startsWith('yandex.')) return `https://${url.hostname}/maps/${url.search}`;
  if (url.hostname === 'www.openstreetmap.org') {
    const [lat, lng] = (url.searchParams.get('marker') ?? '').split(',');
    return COORD.test(lat ?? '') && COORD.test(lng ?? '') ? `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}` : undefined;
  }
  const pb = url.searchParams.get('pb') ?? '';
  const lat = pb.match(/!3d(-?\d+(?:\.\d+)?)/)?.[1];
  const lng = pb.match(/!2d(-?\d+(?:\.\d+)?)/)?.[1];
  if (lat && lng) return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const q = url.searchParams.get('q');
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : undefined;
}

/** "+998 99 818 01 11" → "+998998180111"; '' stays ''. */
export function normalizePhone(input: string): Normalized {
  const raw = input.trim();
  if (!raw) return { value: '' };
  return isValidPhone(raw) ? { value: `+${digitsOnly(raw)}` } : { error: 'phone' };
}

/**
 * Render-time guard: only https:// links and tel: numbers reach an href.
 * Protects against tampered localStorage (e.g. "javascript:" URLs).
 */
export function safeHref(value: string | undefined | null): string | undefined {
  if (!value) return undefined;
  if (/^tel:\+\d{7,15}$/.test(value)) return value;
  return /^https:\/\/[^\s"'<>]+$/i.test(value) ? value : undefined;
}
