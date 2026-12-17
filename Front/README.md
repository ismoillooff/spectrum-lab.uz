# Spectrum-lab.UZ — Frontend

React 19 + Vite + TypeScript + Tailwind CSS v4 + Motion (Framer Motion) + Lenis smooth scroll + Zustand (localStorage).

> For production deployment see the **[root README](../README.md)**.

```bash
cd Front
npm install
cp .env.example .env      # VITE_API_URL=/api (the Vite proxy forwards to 127.0.0.1:8015)
npm run dev               # http://127.0.0.1:5173  (the backend must run on 8015)
npm run build             # dist/ — uses .env.production (VITE_API_URL=/api)
npm test                  # vitest (cart total, formatting, translation keys)
npm run check:config      # contacts: ⚠ = not set yet (non-blocking), ✗ = real inconsistency
npm run check:config:strict  # also fails while Telegram/Instagram/map/address defaults are empty
```

`VITE_API_URL` is the API base **including `/api`**: `/api` (same origin, nginx or the Vite proxy) or `http://localhost:8015/api`.

**Contacts and links** are edited in Admin → **"Sayt sozlamalari"** (`store/settings.ts`: loaded from `GET /api/settings` on start, saved with `PUT /api/admin/settings`; localStorage `spectrum:site-settings` is only a cache / offline fallback); the defaults are in [`src/config/site.ts`](src/config/site.ts). The navbar, mobile menu, contact section, footer, floating menu, stats strip and JSON-LD all read from `useContacts()`. An unset link renders as a disabled item with a "Tez orada" label (`ui/ContactLink.tsx`). Every href goes through `safeHref()` (only `https://` / `tel:`).

**Icons / logo mark:** generated from `../assets/brand/spectrum-drop.png` with `npm run icons` (`scripts/make-icons.mjs`: removes the edge speckles, then writes `public/favicon.ico`, `public/icons/*` — favicons, apple-touch, PWA/maskable icons for `public/manifest.json`, and the 36px logo mark used by `ui/Logo.tsx`). The original is never modified.

**Footer map:** the admin pastes Google Maps' "Embed a map" `<iframe …>` code (or just its src) into *Xarita kodi*. Only the src is kept (`normalizeMapEmbed`, host allow-list: Google Maps / Yandex map-widget / OpenStreetMap), the pasted HTML is never rendered. `ui/MapFrame.tsx` fills its container whatever width/height the code had (responsive, lazy, sandboxed). When the map link is empty, "Xaritada ochish" is derived from the embed's coordinates (`mapLinkFromEmbed`). The CSP `frame-src` in `deploy/nginx/spectrum-lab-security-headers.conf` must list the same providers.

## Pages (react-router-dom)

| Route | Page | Contents |
|---|---|---|
| `/` | `HomePage` | Hero slider, stats, service/test/check-up/SNG previews ("Batafsil" → page), contact CTA |
| `/about` | `AboutPage` | About, mission, why us, quality timeline, equipment, home visit, contacts |
| `/analyses` | `AnalysesPage` | Full catalog (search, filters, sort, cart) + ordering steps |
| `/services` | `ServicesPage` | 5 services: who it's for, what's included, CTA (`#svc-lab`, `#svc-pcr` …) |
| `/checkup` | `CheckupPage` | 7 packages, FAQ accordion, consultation CTA |
| `/sng` | `SngPage` | Partnership: audiences, benefits, request form |
| `/contacts` | `ContactsPage` | Contacts, map, callback form |
| `/home-visit` | `HomeVisitPage` | Price, 4 steps, booking form, add to cart |
| `/admin` | `AdminPage` (lazy) | Login + admin panel (its own layout) |
| `*`, `/404` | `NotFoundPage` | noindex |

`SiteLayout` is shared: Navbar, Footer, FloatingContact, CartDrawer, page transitions (fade + y, off under reduced motion), scroll to top on route change, `#hash` scrolling. SEO: per-page `usePageMeta()` sets the title/description/canonical/OG in the current language. When adding a route, also add it to `public/sitemap.xml` (a test checks this).

## Structure

```
src/
  App.tsx                 global: MotionConfig, Toaster, cross-tab sync, JSON-LD
  routes/                 AppRouter (routes, lazy pages + idle prefetch), paths.ts (ROUTES)
  pages/                  one component per route
  data/pages.ts           page copy + SEO (5 languages)
  components/
    layout/               Navbar, MobileMenu, LanguageSwitcher, Footer, FloatingContact
    sections/             HeroSlider, TrustStrip, Services, Catalog, ProductCard,
                          CheckupPackages, SngBanner, HowItWorks, AdminTeaser, Contact
    cart/CartDrawer.tsx   cart → form → result (sent / demo / offline)
    admin/                AdminRoute (login gate), AdminLogin, AdminPanel, Categories/Products/Slides/Orders/Settings tabs, Modal
    ui/                   Button, SmartImage, Reveal, RichText (*highlight*), Toaster …
  data/                   initialData.ts (8 categories, 26 tests, 3 slides), translations.ts (UZ/RU/KZ/KG/TJ), images.ts
  config/site.ts          default contacts (SITE.defaults)
  store/settings.ts       admin contact settings + useContacts() (safe, normalised)
  utils/links.ts          Telegram/Instagram/WhatsApp/map/phone normalisation, safeHref
  store/                  catalog, cart, orders, ui, auth (Zustand + persist)
  services/api.ts         /order, /contact (offline fallback), adminApi (login / me / requests, Bearer)
  services/storage.ts     persistence layer for every store (localStorage now, API/DB later)
  hooks/ utils/ types/
```

## Images

The original PNGs live in `../assets/images/` and are never modified. `npm run images` (sharp) generates optimized WebP files at 640/1024/1600 px plus a JPG fallback in `public/assets/images/`, along with `og-image.jpg`. That cuts about 17.5 MB down to about 2.8 MB. The hero image is preloaded; all other images are lazy-loaded.

## Admin

`/admin` shows the **login screen** first. The username and password come from `Backend/.env` and are checked on the server, and the signed session token is stored in localStorage (`spectrum:admin-session`). A session ends when it expires, on logout, or when the server returns 401.
Once in, the panel offers category, test and hero-slide CRUD, inline price editing, and active/inactive slides. Orders have two views: **Browser** (localStorage) and **Server** (requests received by the backend, read-only). You can also reset the demo data.
The catalog and slides are still stored in localStorage; `services/storage.ts` explains the move to a DB.
