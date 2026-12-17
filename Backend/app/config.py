"""Settings loaded from environment variables (``Backend/.env``)."""

from __future__ import annotations

import logging
import os
import secrets
from dataclasses import dataclass, field
from pathlib import Path
from zoneinfo import ZoneInfo

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

log = logging.getLogger("spectrum-lab")

# Values copied from .env.example that must never count as "configured".
PLACEHOLDERS = {"", "your_bot_token_here", "your_chat_id_here", "change_me", "change-me", "changeme"}


def _env(name: str, default: str = "") -> str:
    return os.getenv(name, default).strip()


def _resolve(path: str) -> Path:
    """Relative paths are relative to Backend/, not to the process working directory."""
    p = Path(path)
    return p if p.is_absolute() else BASE_DIR / p


def _is_set(value: str) -> bool:
    return value not in PLACEHOLDERS


@dataclass(frozen=True)
class Settings:
    env: str = "development"
    host: str = "127.0.0.1"
    port: int = 8015

    telegram_bot_token: str = ""
    telegram_chat_id: str = ""

    frontend_origins: tuple[str, ...] = ("http://localhost:5173",)
    request_log: Path = BASE_DIR / "data" / "requests.jsonl"
    settings_file: Path = BASE_DIR / "data" / "site-settings.json"
    rate_limit_per_10_min: int = 20
    timezone: str = "Asia/Tashkent"

    admin_username: str = ""
    admin_password: str = ""
    admin_password_hash: str = ""
    admin_secret: str = field(default_factory=lambda: secrets.token_urlsafe(32))
    admin_token_ttl_hours: int = 12
    login_attempts_per_15_min: int = 5

    @property
    def is_production(self) -> bool:
        return self.env == "production"

    @property
    def tz(self) -> ZoneInfo:
        return ZoneInfo(self.timezone)

    @property
    def telegram_configured(self) -> bool:
        return _is_set(self.telegram_bot_token) and _is_set(self.telegram_chat_id)

    @property
    def admin_configured(self) -> bool:
        return _is_set(self.admin_username) and (_is_set(self.admin_password_hash) or _is_set(self.admin_password))

    @classmethod
    def from_env(cls) -> "Settings":
        secret = _env("ADMIN_SECRET")
        if not _is_set(secret):
            secret = secrets.token_urlsafe(32)
            log.warning("ADMIN_SECRET is not set: using a random secret, admin sessions end on every restart")
        origins = tuple(o.strip().rstrip("/") for o in _env("FRONTEND_ORIGIN", "http://localhost:5173").split(",") if o.strip())
        return cls(
            env=_env("APP_ENV", "development").lower(),
            host=_env("HOST", "127.0.0.1"),
            port=int(_env("PORT", "8015")),
            telegram_bot_token=_env("TELEGRAM_BOT_TOKEN"),
            telegram_chat_id=_env("TELEGRAM_CHAT_ID"),
            frontend_origins=origins,
            request_log=_resolve(_env("REQUEST_LOG") or "data/requests.jsonl"),
            settings_file=_resolve(_env("SETTINGS_FILE") or "data/site-settings.json"),
            rate_limit_per_10_min=int(_env("RATE_LIMIT_PER_10_MIN", "20")),
            timezone=_env("TIMEZONE", "Asia/Tashkent"),
            admin_username=_env("ADMIN_USERNAME"),
            admin_password=_env("ADMIN_PASSWORD"),
            admin_password_hash=_env("ADMIN_PASSWORD_HASH"),
            admin_secret=secret,
            admin_token_ttl_hours=int(_env("ADMIN_TOKEN_TTL_HOURS", "12")),
            login_attempts_per_15_min=int(_env("LOGIN_ATTEMPTS_PER_15_MIN", "5")),
        )
