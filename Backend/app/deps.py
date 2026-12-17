"""Shared request helpers: access to settings / services stored on ``app.state``."""

from __future__ import annotations

import secrets
from datetime import datetime

from fastapi import HTTPException, Request

from .config import Settings
from .repository import RequestRepository
from .security import RateLimiter, verify_token
from .settings_store import SettingsRepository
from .telegram import Notifier


def settings(request: Request) -> Settings:
    return request.app.state.settings


def repository(request: Request) -> RequestRepository:
    return request.app.state.repository


def site_settings(request: Request) -> SettingsRepository:
    return request.app.state.site_settings


def notifier(request: Request) -> Notifier | None:
    return request.app.state.notifier


def limiter(request: Request, name: str) -> RateLimiter:
    return request.app.state.limiters[name]


def client_ip(request: Request) -> str:
    # Behind nginx uvicorn runs with --proxy-headers, so this is the real client address.
    return request.client.host if request.client else "unknown"


def now_local(request: Request) -> datetime:
    return datetime.now(settings(request).tz)


def new_id(request: Request, prefix: str) -> str:
    return f"{prefix}-{now_local(request):%y%m%d}-{secrets.token_hex(2).upper()}"


def require_admin(request: Request) -> str:
    """FastAPI dependency: validates ``Authorization: Bearer <token>`` and returns the username."""
    header = request.headers.get("authorization", "")
    scheme, _, token = header.partition(" ")
    claims = verify_token(token, settings(request).admin_secret) if scheme.lower() == "bearer" and token else None
    if not claims:
        raise HTTPException(status_code=401, detail="UNAUTHORIZED", headers={"WWW-Authenticate": "Bearer"})
    return str(claims["sub"])
