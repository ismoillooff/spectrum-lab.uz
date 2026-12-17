import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { SITE } from '../config/site';
import { DEFAULT_SETTINGS } from '../store/settings';
import { localizeEmbed, mapLinkFromEmbed, normalizeInstagram, normalizeMap, normalizeMapEmbed, normalizePhone, normalizeTelegram, normalizeWhatsApp, safeEmbed, safeHref } from './links';

describe('defaults', () => {
  it('match the agreed launch values', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({
      phone1: '+998998180111',
      phone2: '+998909890111',
      whatsapp: 'https://wa.me/998998180111',
      hours: '08:00 – 20:00',
      telegram: '',
      instagram: '',
      map: '',
      mapEmbed: '',
      address: '',
    });
    expect(SITE.url).toBe('https://spectrum-lab.uz');
  });
});

describe('normalizers', () => {
  it('telegram', () => {
    expect(normalizeTelegram('')).toEqual({ value: '' });
    expect(normalizeTelegram('@spectrumlab_uz').value).toBe('https://t.me/spectrumlab_uz');
    expect(normalizeTelegram('t.me/spectrumlab_uz').value).toBe('https://t.me/spectrumlab_uz');
    expect(normalizeTelegram('https://telegram.me/lab?start=1').value).toBe('https://t.me/lab?start=1');
    expect(normalizeTelegram('https://evil.com/x').error).toBe('url');
  });

  it('instagram', () => {
    expect(normalizeInstagram('@spectrumlab.uz').value).toBe('https://instagram.com/spectrumlab.uz');
    expect(normalizeInstagram('https://www.instagram.com/spectrumlab.uz/').value).toBe('https://instagram.com/spectrumlab.uz');
    expect(normalizeInstagram('spectrumlab_uz').value).toBe('https://instagram.com/spectrumlab_uz');
    expect(normalizeInstagram('https://instagram.com/').error).toBe('url');
    expect(normalizeInstagram('example.com').error).toBe('url');
  });

  it('whatsapp accepts a number or a wa.me link', () => {
    expect(normalizeWhatsApp('+998 99 818 01 11').value).toBe('https://wa.me/998998180111');
    expect(normalizeWhatsApp('https://wa.me/998909890111').value).toBe('https://wa.me/998909890111');
    expect(normalizeWhatsApp('+998 99 81').error).toBe('phone');
    expect(normalizeWhatsApp('https://example.com').error).toBe('url');
  });

  it('map and phone', () => {
    expect(normalizeMap('yandex.uz/maps/-/CDabc').value).toBe('https://yandex.uz/maps/-/CDabc');
    expect(normalizeMap('not a url').error).toBe('url');
    expect(normalizePhone('+998 90 989 01 11').value).toBe('+998909890111');
    expect(normalizePhone('').value).toBe('');
    expect(normalizePhone('12345').error).toBe('phone');
  });
});

describe('safeHref', () => {
  it('only lets https links and tel: numbers through', () => {
    expect(safeHref('https://t.me/lab')).toBe('https://t.me/lab');
    expect(safeHref('tel:+998998180111')).toBe('tel:+998998180111');
    expect(safeHref('javascript:alert(1)')).toBeUndefined();
    expect(safeHref('http://insecure.example')).toBeUndefined();
    expect(safeHref('')).toBeUndefined();
    expect(safeHref('https://x.com/"onmouseover=')).toBeUndefined();
  });
});

describe('check:config', () => {
  it('does not block the build while optional contacts are empty', () => {
    const out = execFileSync(process.execPath, ['scripts/check-config.mjs'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    expect(out).toContain('site config is consistent');
  });
});

describe('map embed', () => {
  const SRC =
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2953.437607447215!2d69.22227076375157!3d41.214245872261976!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38ae61ab97d3248f%3A0xb9583d01577b38d4!2zQXRsYW50aXMg0LDQutCy0LDQv9Cw0YDQug!5e1!3m2!1suz!2s!4v1790683310298!5m2!1suz!2s';
  const IFRAME = `<iframe src="${SRC}" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;

  it('extracts the src from pasted Google iframe HTML', () => {
    expect(normalizeMapEmbed(IFRAME).value).toBe(SRC);
    expect(normalizeMapEmbed(`  ${SRC}  `).value).toBe(SRC);
    expect(normalizeMapEmbed(IFRAME.replace(SRC, SRC.replace(/&/g, '&amp;')) ).value).toBe(SRC);
    expect(normalizeMapEmbed("<iframe width='600' src='https://yandex.uz/map-widget/v1/?ll=69.2%2C41.2&z=16'></iframe>").value).toBe('https://yandex.uz/map-widget/v1/?ll=69.2%2C41.2&z=16');
    expect(normalizeMapEmbed('')).toEqual({ value: '' });
  });

  it('rejects other hosts, schemes and non-embed pages', () => {
    for (const bad of [
      '<iframe src="https://evil.example/maps/embed?pb=1"></iframe>',
      'https://www.google.com/search?q=maps',
      'https://www.google.com.evil.example/maps/embed?pb=1',
      'javascript:alert(1)',
      '<iframe src="javascript:alert(1)"></iframe>',
      '<iframe></iframe>',
      'https://user@www.google.com/maps/embed?pb=1',
      'https://www.google.com:8443/maps/embed?pb=1',
    ])
      expect(normalizeMapEmbed(bad).error, bad).toBe('embed');
  });

  it('render-time guard', () => {
    expect(safeEmbed(SRC)).toBe(SRC);
    expect(safeEmbed('https://evil.example/maps/embed')).toBeUndefined();
    expect(safeEmbed('https://www.google.com/maps/embed?pb=1" onload="x')).toBeUndefined();
    expect(safeEmbed(undefined)).toBeUndefined();
  });

  it('follows the site language', () => {
    const ru = localizeEmbed(SRC, 'ru')!;
    expect(ru).toContain('!3m2!1sru!2s!4v');
    expect(ru).toContain('!5m2!1sru!2s');
    expect(ru).toContain('!1s0x38ae61ab97d3248f%3A0xb9583d01577b38d4'); // place id untouched
    expect(localizeEmbed(SRC, 'uz')).toBe(SRC);
    expect(localizeEmbed('https://yandex.uz/map-widget/v1/?z=16', 'ru')).toBe('https://yandex.uz/map-widget/v1/?z=16');
    expect(localizeEmbed('https://evil.example/', 'ru')).toBeUndefined();
  });

  it('derives an "open in maps" link', () => {
    expect(mapLinkFromEmbed(SRC)).toBe('https://www.google.com/maps/search/?api=1&query=41.214245872261976,69.22227076375157');
    expect(mapLinkFromEmbed('https://yandex.uz/map-widget/v1/?ll=69.2%2C41.2&z=16')).toBe('https://yandex.uz/maps/?ll=69.2%2C41.2&z=16');
    expect(mapLinkFromEmbed('https://www.openstreetmap.org/export/embed.html?bbox=1,2,3,4&marker=41.2,69.2')).toBe('https://www.openstreetmap.org/?mlat=41.2&mlon=69.2#map=17/41.2/69.2');
    expect(mapLinkFromEmbed('https://evil.example/x')).toBeUndefined();
  });
});
