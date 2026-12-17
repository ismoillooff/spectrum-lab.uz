<div align="center">

# SPECTRUM LAB

### Laboratoriya sayti · Buyurtmalar · Admin panel · Telegram xabarnomalari

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

[Sayt](https://spectrum-lab.uz) · [Dasturchi](https://t.me/ismoillooff)

</div>

---

## 📖 Loyiha haqida

Spectrum Lab klinik laboratoriya uchun React sayt va FastAPI backenddan iborat. Frontend statik build sifatida xizmat qiladi. Backend buyurtma/murojaatlarni qabul qiladi, lokal so‘rov jurnaliga yozadi va sozlangan bo‘lsa Telegram’ga yuboradi.

Admin interfeysi kontaktlar va sayt sozlamalarini boshqaradi. Haqiqiy murojaatlar jurnali, production sozlama JSON’i, admin kaliti va bot tokeni bu repoga kiritilmagan.

## 🧭 Mundarija

- [Imkoniyatlar](#-imkoniyatlar)
- [Arxitektura](#-arxitektura)
- [O‘rnatish](#-ornatish)
- [Muhit](#️-muhit)
- [Kontent va build](#-kontent-va-build)
- [Deploy](#-production)
- [Test](#-tekshiruv)
- [Aloqa](#-dasturchi)

## ✨ Imkoniyatlar

| Qism | Tavsif |
|---|---|
| Sayt | Laboratoriya xizmatlari, tahlillar, aloqa va murojaat interfeysi |
| Admin | Sayt kontaktlari va sozlamalarini boshqarish |
| API | Murojaat qabul qilish va holat endpointi |
| Bildirishnoma | Telegram Bot API orqali yetkazish |
| Himoya | Admin autentifikatsiyasi, login va so‘rov rate limitlari |
| Dizayn | React, Tailwind, Motion va Lenis asosidagi moslashuvchan UI |

## 🏗 Arxitektura

```text
Brauzer ──HTTPS──> Nginx
                    ├─ / va /admin  → Front/dist
                    └─ /api/*       → FastAPI
                                         ├─ data/requests.jsonl
                                         ├─ data/site-settings.json
                                         └─ Telegram Bot API
```

```text
Front/          React + TypeScript + Vite; komponentlar va testlar
Backend/
  main.py       ASGI entry
  app/          Config, API, autentifikatsiya va yordamchi xizmatlar
  .env.example  Maxfiy qiymatlarsiz namuna
assets/         Manba rasmlar
deploy/         Nginx va systemd shablonlari
```

## 🚀 O‘rnatish

Python 3.11+ va Node.js 22 kerak. Ikki komponentni alohida terminalda ishga tushiring.

```bash
git clone https://github.com/ismoillooff/spectrum-lab.uz.git
cd spectrum-lab.uz/Backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env
mkdir -p data
# .env ni to‘ldiring, admin uchun yangi secret va parol hashini yarating
.venv/bin/python -m app.security hash-password
.venv/bin/uvicorn main:app --host 127.0.0.1 --port 8115
```

```bash
cd spectrum-lab.uz/Front
npm ci
cp .env.example .env
# VITE_API_URL ni backend/proxy muhitiga moslang
npm run dev
```

## ⚙️ Muhit

| Sozlama | Vazifa |
|---|---|
| `APP_ENV` | Development yoki production |
| `HOST`, `PORT` | Loopback host va backend porti |
| `FRONTEND_ORIGIN` | Ruxsat etilgan frontend originlari |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Ixtiyoriy Telegram yetkazish |
| `ADMIN_USERNAME` | Admin login |
| `ADMIN_PASSWORD_HASH` | Tavsiya etilgan parol hash shakli |
| `ADMIN_SECRET` | Yangi, tasodifiy session kaliti |
| `REQUEST_LOG`, `SETTINGS_FILE` | Runtime fayllar yo‘li |
| `VITE_API_URL` | Frontenddan API manzili; maxfiy bo‘lmagan qiymat |

Bot sozlanmasa yetkazish imkoniyati cheklanadi. Health javobidagi `telegram` va `admin` belgilarini tekshiring; HTTP 200’ning o‘zi bu integratsiyalar sozlanganini bildirmaydi. Admin paroli yoki secret’i namunadagi holatda qolmasligi kerak.

## 📝 Kontent va build

Kontaktlar admin orqali runtime sozlama faylida saqlanadi. Boshlang‘ich qiymatlar `Front/src/config/site.ts` da. Telefon o‘zgarsa `Front/index.html` ichidagi JSON-LD bilan mosligini tekshiring.

```bash
cd Front
npm run check:config
npm run typecheck
npm test
npm run build
```

`npm run check:config:strict` to‘liq kontakt sozlamalarini tekshiradi. Rasm manbalari o‘zgarsa `npm run images` bajaring.

## 🌍 Production

Frontend `Front/dist/` dan statik beriladi. Nginx `/api/` ni backendga uzatadi; amaldagi ko‘chirilgan serverda API `127.0.0.1:8115`, servis `hostman-spectrum-lab-backend.service`.

Backend bitta worker bilan ishlatiladi: rate limit hisoblari jarayon xotirasida saqlanadi. `Backend/data/` yozish uchun ochiq, kod va boshqa yo‘llar esa systemd shablonida cheklangan. `deploy/` katalogidagi port va fayl yo‘llarini yangi muhitga moslang.

Production’da `/docs` va `/openapi.json` yopilishi mumkin. Nginx’dagi `/api/health` marshruti backend health holatini beradi.

## 🧪 Tekshiruv

```bash
cd Backend
.venv/bin/pip install -r requirements-dev.txt
.venv/bin/python -m pytest
cd ../Front
npm test
npm run build
curl https://spectrum-lab.uz/api/health
```

Qo‘shimcha hujjatlar: [Frontend](Front/README.md), [Backend](Backend/README.md). So‘rov jurnali JSONL fayliga asoslangan; ko‘p instansli deployment uchun markaziy DB va umumiy rate limit saqlagichi alohida ishlab chiqiladi.

## 🤝 Dasturchi

**Hayotbek Ismoilov — Ismoillooff** · [Portfolio](https://ismoillooff.uz/uz) · [Telegram](https://t.me/ismoillooff) · [GitHub](https://github.com/ismoillooff) · [Instagram](https://instagram.com/ismoillooff)

Brend, kod va tasvirlardan foydalanish shartlarini tegishli egasi bilan kelishing. Public repo mijoz murojaatlariga kirish bermaydi.
