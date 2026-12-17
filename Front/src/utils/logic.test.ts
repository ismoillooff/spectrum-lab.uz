import { describe, expect, it } from 'vitest';
import { initialProducts } from '../data/initialData';
import { translations } from '../data/translations';
import { resolveCart } from '../store/cart';
import { LANGS } from '../types';
import { formatPrice, formatTurnaround, groupDigits } from './format';
import { localize } from './localize';
import { isValidPhone, maskPhone } from './phone';

const NBSP = ' ';

describe('formatPrice', () => {
  it('formats sums as "1 250 000 so\'m"', () => {
    expect(formatPrice(1250000).replaceAll(NBSP, ' ')).toBe("1 250 000 so'm");
    expect(formatPrice(65000, 'ru').replaceAll(NBSP, ' ')).toBe('65 000 сум');
    expect(groupDigits(0)).toBe('0');
  });
});

describe('resolveCart', () => {
  it('computes line totals, count and grand total from live prices', () => {
    const cart = resolveCart(
      [
        { productId: 'cbc', qty: 2 },
        { productId: 'home-visit', qty: 1 },
        { productId: 'deleted-product', qty: 5 },
      ],
      initialProducts,
    );
    expect(cart.lines).toHaveLength(2);
    expect(cart.count).toBe(3);
    expect(cart.total).toBe(65000 * 2 + 100000);
  });

  it('reflects admin price edits immediately', () => {
    const edited = initialProducts.map((p) => (p.id === 'cbc' ? { ...p, price: 70000 } : p));
    expect(resolveCart([{ productId: 'cbc', qty: 3 }], edited).total).toBe(210000);
  });
});

describe('localize', () => {
  it('falls back kz/kg/tj → ru → uz', () => {
    expect(localize({ uz: 'Glukoza', ru: 'Глюкоза' }, 'kz')).toBe('Глюкоза');
    expect(localize({ uz: 'Faqat uz' }, 'tj')).toBe('Faqat uz');
    expect(localize({ uz: 'uz', kg: 'кг' }, 'kg')).toBe('кг');
  });
});

describe('translations', () => {
  const keys = (obj: object, prefix = ''): string[] =>
    Object.entries(obj).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));

  it('every language has the same keys and no empty strings', () => {
    const base = keys(translations.uz).sort();
    for (const lang of LANGS) {
      expect(keys(translations[lang]).sort()).toEqual(base);
      expect(JSON.stringify(translations[lang])).not.toMatch(/:""/);
    }
  });
});

describe('phone', () => {
  it('validates UZ and CIS numbers', () => {
    expect(isValidPhone('+998 99 818 01 11')).toBe(true);
    expect(isValidPhone('+998 99 818')).toBe(false);
    expect(isValidPhone('+7 701 123 45 67')).toBe(true);
    expect(maskPhone('998998180111')).toBe('+998 99 818 01 11');
  });
});

describe('turnaround', () => {
  const units = { minute: 'daqiqa', hour: 'soat', day: 'kun' };
  it('formats hours', () => {
    expect(formatTurnaround(0.5, units)).toBe('30 daqiqa');
    expect(formatTurnaround(6, units)).toBe('6 soat');
    expect(formatTurnaround(48, units)).toBe('2 kun');
  });
});
