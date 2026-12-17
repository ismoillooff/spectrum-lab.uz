/**
 * ─── Default contact data ─────────────────────────────────────────────────
 * These are the factory defaults. Admins override them in
 * Admin → "Sayt sozlamalari" (stored on the server: GET /api/settings, PUT /api/admin/settings).
 *
 * Empty string = not set yet: the site shows that button as disabled with a
 * "Tez orada" (coming soon) badge instead of linking to a placeholder.
 * Keep `phone1`/`phone2` in sync with the JSON-LD block in index.html
 * (`npm run check:config` verifies it).
 */
export const SITE = {
  name: 'Spectrum-lab.UZ',
  url: 'https://spectrum-lab.uz',

  defaults: {
    phone1: '+998998180111',
    phone2: '+998909890111',
    whatsapp: 'https://wa.me/998998180111',
    telegram: '',
    instagram: '',
    /** Empty → the translated city name ("Toshkent shahri" / "г. Ташкент" …). */
    address: '',
    map: '',
    /** Map iframe src for the footer (Google Maps / Yandex / OSM embed). Set in Admin. */
    mapEmbed: '',
    hours: '08:00 – 20:00',
  },
} as const;
