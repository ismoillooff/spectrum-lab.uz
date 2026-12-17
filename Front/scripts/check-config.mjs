// Config check for src/config/site.ts (default contacts) + the JSON-LD block in index.html.
//
//   npm run check:config            → prints warnings for contacts that aren't set yet (exit 0);
//                                     exits 1 only on real inconsistencies (bad phone format,
//                                     JSON-LD out of sync, invalid JSON)
//   node scripts/check-config.mjs --strict   → also fails while defaults are still empty
//
// Empty Telegram / Instagram / map / address are expected: admins fill them in
// Admin → "Sayt sozlamalari", and until then the site shows a disabled "Tez orada" state.
import { readFile } from 'node:fs/promises';
import * as nodeModule from 'node:module';

const strict = process.argv.includes('--strict');

// Load src/config/site.ts without a TS toolchain: strip its (erasable) type annotations.
async function loadSiteConfig() {
  const source = await readFile(new URL('../src/config/site.ts', import.meta.url), 'utf8');
  let js;
  try {
    js = nodeModule.stripTypeScriptTypes(source);
  } catch {
    // Older Node / builds without the TS stripper: site.ts only uses `as const`.
    js = source.replace(/\s+as\s+const\b/g, '');
  }
  return import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
}

process.removeAllListeners('warning'); // hide the "stripTypeScriptTypes is experimental" notice
const { SITE } = await loadSiteConfig();
const d = SITE.defaults;

const warnings = [];
const errors = [];
const digits = (s) => String(s).replace(/\D/g, '');
const phones = [d.phone1, d.phone2].filter(Boolean);

// ── defaults that admins are expected to fill later (warnings) ─────────────
if (!d.telegram) warnings.push('Telegram link is not set → shown as "Tez orada"');
if (!d.instagram) warnings.push('Instagram link is not set → shown as "Tez orada"');
if (!d.map) warnings.push('Map link is not set → "Xaritada ochish" shown as "Tez orada"');
if (!d.mapEmbed) warnings.push('Map embed is not set → footer shows a styled "map coming soon" card');
if (!d.address) warnings.push('Address is not set → translated "Toshkent shahri" is shown');

// ── real problems (errors) ────────────────────────────────────────────────
if (!d.phone1) errors.push('phone1 is required');
for (const p of phones) if (!/^\+\d{10,15}$/.test(p)) errors.push(`phone not in E.164 format: ${p}`);
if (d.whatsapp && !phones.some((p) => d.whatsapp.includes(digits(p)))) errors.push(`WhatsApp ${d.whatsapp} does not match phone1/phone2`);
for (const [key, value] of Object.entries({ telegram: d.telegram, instagram: d.instagram, whatsapp: d.whatsapp, map: d.map, mapEmbed: d.mapEmbed }))
  if (value && !/^https:\/\//.test(value)) errors.push(`${key} must be an https:// link: ${value}`);
if (!d.hours) errors.push('hours must not be empty');

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (!match) errors.push('index.html: JSON-LD block not found');
else {
  let ld;
  try {
    ld = JSON.parse(match[1]);
  } catch (e) {
    errors.push(`index.html: JSON-LD is not valid JSON (${e.message})`);
  }
  if (ld) {
    const ldPhones = [].concat(ld.telephone ?? []);
    if (JSON.stringify(ldPhones) !== JSON.stringify(phones)) errors.push(`index.html JSON-LD telephone ${JSON.stringify(ldPhones)} ≠ site.ts defaults ${JSON.stringify(phones)}`);
    if (d.address && ld.address?.streetAddress !== d.address) errors.push('index.html JSON-LD address.streetAddress ≠ site.ts default address');
    if (ld.url !== `${SITE.url}/`) errors.push(`index.html JSON-LD url ${ld.url} ≠ ${SITE.url}/`);
  }
}
const noscriptPhone = html.match(/<noscript>[\s\S]*?Tel: ([+\d ]+)/)?.[1];
if (noscriptPhone && digits(noscriptPhone) !== digits(d.phone1)) errors.push(`index.html <noscript> phone ${noscriptPhone.trim()} ≠ ${d.phone1}`);

// ── report ────────────────────────────────────────────────────────────────
for (const e of errors) console.error(`✗ config error: ${e}`);
for (const w of warnings) console.warn(`${strict ? '✗' : '⚠'} not set yet: ${w}`);
if (warnings.length && !strict) console.warn(`  → can be filled any time in Admin → "Sayt sozlamalari" (not a deploy blocker)`);
if (!errors.length) console.log(`✓ site config is consistent${warnings.length ? ` (${warnings.length} optional item(s) not set)` : ''}`);
process.exit(errors.length || (strict && warnings.length) ? 1 : 0);
