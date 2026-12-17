/** "08:00 – 20:00" style opening hours → live open/closed status in Tashkent time. */

const RANGE = /^(\d{1,2}):(\d{2})\s*[–—-]\s*(\d{1,2}):(\d{2})$/;

export interface OpenStatus {
  open: boolean;
  /** Closing time when open, opening time when closed; null = open around the clock. */
  time: string | null;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** `nowMinutes` = minutes since midnight. Returns null when the hours string isn't a simple range. */
export function openStatus(hours: string, nowMinutes: number): OpenStatus | null {
  const m = hours.trim().match(RANGE);
  if (!m) return null;
  const [oh, om, ch, cm] = m.slice(1).map(Number);
  if (oh > 24 || ch > 24 || om > 59 || cm > 59) return null;
  const from = oh * 60 + om;
  const to = ch * 60 + cm;
  if (from % 1440 === to % 1440) return { open: true, time: null };
  const open = from < to ? nowMinutes >= from && nowMinutes < to : nowMinutes >= from || nowMinutes < to;
  const [h, min] = open ? [ch, cm] : [oh, om];
  return { open, time: `${pad(h)}:${pad(min)}` };
}

const tashkentClock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** Minutes since midnight in Tashkent (the lab's time zone, regardless of the visitor's). */
export function tashkentMinutes(date = new Date()): number {
  const parts = tashkentClock.formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return (get('hour') % 24) * 60 + get('minute');
}
