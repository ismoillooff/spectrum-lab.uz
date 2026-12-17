// Formatting / validation only — numbers and links live in config/site.ts.

/** +998998180111 → "+998 99 818 01 11" */
export function prettyPhone(raw: string): string {
  const d = raw.replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('998')) {
    return `+998 ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10, 12)}`;
  }
  return raw;
}

export function digitsOnly(raw: string): string {
  return raw.replace(/\D/g, '');
}

/** Accepts Uzbek (+998, 12 digits) and other CIS numbers (10–15 digits with country code). */
export function isValidPhone(raw: string): boolean {
  const d = digitsOnly(raw);
  if (d.startsWith('998')) return d.length === 12;
  return d.length >= 10 && d.length <= 15;
}

/** Soft input mask for +998 numbers; other country codes are left as typed. */
export function maskPhone(raw: string): string {
  const hasPlus = raw.trim().startsWith('+');
  const d = digitsOnly(raw).slice(0, 15);
  if (!d) return hasPlus ? '+' : '';
  if (!d.startsWith('998')) return `+${d}`;
  const parts = [d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)].filter(Boolean);
  return `+${parts.join(' ')}`;
}
