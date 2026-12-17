"""Spectrum-lab.UZ API — application factory."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from .config import Settings
from .repository import JsonlRequestRepository, RequestRepository
from .routers import admin, public
from .security import RateLimiter
from .settings_store import JsonSettingsRepository, SettingsRepository
from .telegram import Notifier, TelegramNotifier

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
# httpx logs every request URL at INFO, and the Telegram URL contains the bot token.
for _name in ("httpx", "httpcore"):
    logging.getLogger(_name).setLevel(logging.WARNING)
log = logging.getLogger("spectrum-lab")

_UNSET = object()


def create_app(
    settings: Settings | None = None,
    repository: RequestRepository | None = None,
    notifier: Notifier | None | object = _UNSET,
    site_settings: SettingsRepository | None = None,
) -> FastAPI:
    """Builds the app. Pass ``repository`` / ``notifier`` to swap storage (e.g. a DB) or mock Telegram in tests."""
    settings = settings or Settings.from_env()
    repository = repository or JsonlRequestRepository(settings.request_log)
    site_settings = site_settings or JsonSettingsRepository(settings.settings_file)
    if notifier is _UNSET:
        notifier = TelegramNotifier(settings.telegram_bot_token, settings.telegram_chat_id) if settings.telegram_configured else None

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        mode = "telegram" if app.state.notifier else "demo (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID not set)"
        log.info("Spectrum-lab API · env=%s · mode=%s · admin=%s · CORS=%s", settings.env, mode, "on" if settings.admin_configured else "off", ", ".join(settings.frontend_origins))
        if settings.is_production and not settings.admin_configured:
            log.warning("ADMIN_USERNAME / ADMIN_PASSWORD(_HASH) are not set: admin login is disabled")
        yield
        if app.state.notifier:
            await app.state.notifier.aclose()

    app = FastAPI(
        title="Spectrum-lab.UZ API",
        version="1.1.0",
        lifespan=lifespan,
        # Interactive docs only outside production.
        docs_url=None if settings.is_production else "/docs",
        redoc_url=None,
        openapi_url=None if settings.is_production else "/openapi.json",
    )
    app.state.settings = settings
    app.state.repository = repository
    app.state.site_settings = site_settings
    app.state.notifier = notifier
    app.state.limiters = {
        "public": RateLimiter(settings.rate_limit_per_10_min, 600),
        "login": RateLimiter(settings.login_attempts_per_15_min, 900),
    }

    app.add_middleware(
        CORSMiddleware,
        allow_origins=list(settings.frontend_origins),
        allow_methods=["GET", "POST", "PUT", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization"],
        max_age=600,
    )

    @app.middleware("http")
    async def no_store_for_api(request: Request, call_next):
        response = await call_next(request)
        if request.url.path.startswith("/api/"):
            response.headers.setdefault("Cache-Control", "no-store")
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        return response

    @app.exception_handler(RequestValidationError)
    async def validation_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
        details = [{"field": ".".join(str(p) for p in err["loc"][1:]), "message": err["msg"]} for err in exc.errors()]
        return JSONResponse(status_code=422, content={"ok": False, "error": "VALIDATION", "details": details})

    @app.exception_handler(StarletteHTTPException)
    async def http_handler(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        return JSONResponse(status_code=exc.status_code, content={"ok": False, "error": str(exc.detail).upper().replace(" ", "_")}, headers=exc.headers)

    @app.exception_handler(Exception)
    async def unhandled_handler(_: Request, exc: Exception) -> JSONResponse:
        log.exception("unhandled error: %s", exc)
        return JSONResponse(status_code=500, content={"ok": False, "error": "INTERNAL"})

    app.include_router(public.router)
    app.include_router(admin.router)
    return app
