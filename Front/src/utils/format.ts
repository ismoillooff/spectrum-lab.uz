import type { Lang } from '../types';

const CURRENCY: Record<Lang, string> = { uz: "so'm", ru: 'сум', kz: 'сум', kg: 'сум', tj: 'сум' };

/** Groups digits with non-breaking spaces: 1250000 → "1 250 000". */
export function groupDigits(value: number): string {
  const rounded = Math.round(Number.isFinite(value) ? value : 0);
  const sign = rounded < 0 ? '-' : '';
  return sign + String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** 1250000 → "1 250 000 so'm" */
export function formatPrice(value: number, lang: Lang = 'uz'): string {
  return `${groupDigits(value)} ${CURRENCY[lang]}`;
}

export interface TurnaroundUnits {
  minute: string;
  hour: string;
  day: string;
}

/** 0.5 → "30 daqiqa", 6 → "6 soat", 48 → "2 kun" */
export function formatTurnaround(hours: number, units: TurnaroundUnits): string {
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))} ${units.minute}`;
  if (hours < 24) return `${Math.round(hours)} ${units.hour}`;
  const days = Math.round((hours / 24) * 10) / 10;
  return `${String(days).replace('.', ',')} ${units.day}`;
}

export function formatDateTime(iso: string, lang: Lang): string {
  const locale = lang === 'uz' ? 'uz-UZ' : 'ru-RU';
  try {
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
