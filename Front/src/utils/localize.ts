import type { Lang, LocalizedText } from '../types';

/** Central Asian Cyrillic locales read Russian better than Uzbek Latin, so they fall back to RU first. */
const FALLBACKS: Record<Lang, Lang[]> = {
  uz: ['uz', 'ru'],
  ru: ['ru', 'uz'],
  kz: ['kz', 'ru', 'uz'],
  kg: ['kg', 'ru', 'uz'],
  tj: ['tj', 'ru', 'uz'],
};

export function localize(text: LocalizedText | undefined, lang: Lang): string {
  if (!text) return '';
  for (const l of FALLBACKS[lang]) {
    const value = text[l];
    if (value && value.trim()) return value;
  }
  return text.uz ?? '';
}

/** Simple `{name}` interpolation for translation strings. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? `{${key}}`));
}

export const HTML_LANG: Record<Lang, string> = { uz: 'uz', ru: 'ru', kz: 'kk', kg: 'ky', tj: 'tg' };
