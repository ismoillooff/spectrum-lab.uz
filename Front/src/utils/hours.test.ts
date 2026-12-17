import { describe, expect, it } from 'vitest';
import { openStatus, tashkentMinutes } from './hours';

const at = (h: number, m = 0) => h * 60 + m;

describe('openStatus', () => {
  it('daytime range', () => {
    expect(openStatus('08:00 – 20:00', at(7, 59))).toEqual({ open: false, time: '08:00' });
    expect(openStatus('08:00 – 20:00', at(8))).toEqual({ open: true, time: '20:00' });
    expect(openStatus('08:00-20:00', at(19, 59))).toEqual({ open: true, time: '20:00' });
    expect(openStatus('8:00 — 20:00', at(20))).toEqual({ open: false, time: '08:00' });
  });
  it('overnight and 24h', () => {
    expect(openStatus('20:00 – 02:00', at(1))).toEqual({ open: true, time: '02:00' });
    expect(openStatus('20:00 – 02:00', at(12))).toEqual({ open: false, time: '20:00' });
    expect(openStatus('00:00 – 24:00', at(3))).toEqual({ open: true, time: null });
  });
  it('free text → no badge', () => {
    expect(openStatus('Du–Sha 08:00 – 20:00', at(10))).toBeNull();
    expect(openStatus('25:00 – 20:00', at(10))).toBeNull();
  });
  it('uses Tashkent time (UTC+5)', () => {
    expect(tashkentMinutes(new Date('2026-09-29T03:30:00Z'))).toBe(at(8, 30));
    expect(tashkentMinutes(new Date('2026-09-29T19:10:00Z'))).toBe(at(0, 10));
  });
});
