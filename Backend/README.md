# Spectrum-lab.UZ — Backend (FastAPI)

Receives cart orders and contact requests and sends them to Telegram. Also provides the admin login and the admin list of incoming requests.
The Telegram token and admin credentials stay only on the server.

> For production deployment (systemd, nginx, SSL) see the **[root README](../README.md)**.

## Development

```bash
python3 -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env        # in dev: APP_ENV=development, FRONTEND_ORIGIN=http://localhost:5173
uvicorn main:app --host 127.0.0.1 --port 8015 --reload
python -m pytest -q
```

Port **8015** is this project's slot in the server port table.

## Structure

```
main.py                 entry: app = create_app()  (uvicorn main:app)
app/
  __init__.py           create_app(settings, repository, notifier): CORS, error handlers, routers
  config.py             Settings ← .env (placeholders like "change_me" count as NOT configured)
  schemas.py            Pydantic models: OrderIn, ContactIn, LoginIn
  formatting.py         Telegram HTML message (user input is HTML-escaped)
  repository.py         RequestRepository protocol → JsonlRequestRepository (DB later)
  settings_store.py     SettingsRepository protocol → JsonSettingsRepository (atomic write)
  telegram.py           TelegramNotifier (httpx, token is never logged)
  security.py           PBKDF2 password hashes, HMAC tokens, RateLimiter, CLI: hash-password
  deps.py               app.state access, require_admin dependency
  routers/public.py     /health, /api/order, /api/contact, /api/settings
  routers/admin.py      /api/admin/login, /me, /requests, /settings
tests/test_main.py      42 tests (demo/Telegram/failure paths, validation, rate limits, auth)
```

## API

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` (`/api/health`) | — | `{"status":"ok","env","telegram","admin","time"}` |
| POST | `/api/order` | — | Cart order → Telegram |
| POST | `/api/contact` | — | Contact form → Telegram |
| POST | `/api/admin/login` | — | `{username,password}` → `{token,username,expiresAt}` |
| GET | `/api/admin/me` | Bearer | Token check |
| GET | `/api/admin/requests?limit=100` | Bearer | Requests received by the server (newest first) |
| GET | `/api/settings` | — | Public contact settings `{settings \| null, updatedAt}` (null until the first admin save) |
| PUT | `/api/admin/settings` | Bearer | Save contacts + footer map. Phones are `+E.164`; Telegram/Instagram/WhatsApp host allow-list; `mapEmbed` must be an https embed src from Google Maps (`www.google.com/maps/embed`), Yandex (`yandex.*/map-widget/`) or OpenStreetMap (`/export/embed.html`) → 422 otherwise. Stored in `SETTINGS_FILE` |

`POST /api/order` body:

```json
{ "customerName": "Dilnoza", "phone": "+998 99 818 01 11", "address": "Chilonzor 5", "comment": "",
  "language": "uz", "items": [{ "id": "cbc", "name": "Umumiy qon tahlili", "price": 65000, "qty": 2 }], "total": 130000 }
```

Responses: `200 {"ok":true,"delivered":true,"mode":"telegram","orderId":"SL-260929-A1B2"}` ·
demo mode (no token): `200 {"ok":true,"delivered":false,"mode":"demo",…}` ·
Telegram error: `502 {"ok":false,"error":"TELEGRAM_FAILED","stored":true}` ·
`422 VALIDATION` · `429 RATE_LIMITED` · `401 UNAUTHORIZED / INVALID_CREDENTIALS` · `503 ADMIN_NOT_CONFIGURED`.

Security: the server recalculates `total` from the line items; there is a `website` honeypot; the rate limit is per IP; login is limited to 5 wrong attempts per 15 minutes; `/docs` is hidden in production; every `/api/*` response carries `Cache-Control: no-store`.

## Admin password

```bash
.venv/bin/python -m app.security hash-password     # put the output in .env as ADMIN_PASSWORD_HASH='…'
```
