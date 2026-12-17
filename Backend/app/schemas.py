"""Request / response models (API contract with the frontend)."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

Lang = Literal["uz", "ru", "kz", "kg", "tj"]
LANG_NAMES: dict[str, str] = {"uz": "UZ · Oʻzbekcha", "ru": "RU · Русский", "kz": "KZ · Қазақша", "kg": "KG · Кыргызча", "tj": "TJ · Тоҷикӣ"}


def validate_phone(value: str) -> str:
    digits = "".join(ch for ch in value if ch.isdigit())
    if digits.startswith("998") and len(digits) != 12:
        raise ValueError("Uzbek phone numbers must have 12 digits (+998 XX XXX XX XX)")
    if not 10 <= len(digits) <= 15:
        raise ValueError("Phone number must contain 10–15 digits")
    return value.strip()


class _Base(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="ignore")


class OrderItem(_Base):
    id: Annotated[str, Field(min_length=1, max_length=64)]
    name: Annotated[str, Field(min_length=1, max_length=200)]
    price: Annotated[int, Field(ge=0, le=1_000_000_000)]
    qty: Annotated[int, Field(ge=1, le=99)]


class OrderIn(_Base):
    customerName: Annotated[str, Field(min_length=2, max_length=80)]
    phone: Annotated[str, Field(min_length=7, max_length=24)]
    address: Annotated[str, Field(max_length=200)] = ""
    comment: Annotated[str, Field(max_length=500)] = ""
    language: Lang = "uz"
    items: Annotated[list[OrderItem], Field(min_length=1, max_length=50)]
    total: Annotated[int, Field(ge=0)] = 0
    website: str = ""  # honeypot — real users never fill it

    @field_validator("phone")
    @classmethod
    def _check_phone(cls, value: str) -> str:
        return validate_phone(value)


class ContactIn(_Base):
    name: Annotated[str, Field(min_length=2, max_length=80)]
    phone: Annotated[str, Field(min_length=7, max_length=24)]
    message: Annotated[str, Field(max_length=1000)] = ""
    language: Lang = "uz"
    website: str = ""

    @field_validator("phone")
    @classmethod
    def _check_phone(cls, value: str) -> str:
        return validate_phone(value)


class LoginIn(_Base):
    username: Annotated[str, Field(min_length=1, max_length=64)]
    password: Annotated[str, Field(min_length=1, max_length=256)]


# ── Site settings (contacts, social links, map) ─────────────────────────────

_EMBED_HOSTS = {
    "www.google.com": "/maps/embed",
    "maps.google.com": "/maps",
    "yandex.uz": "/map-widget/",
    "yandex.ru": "/map-widget/",
    "yandex.com": "/map-widget/",
    "www.openstreetmap.org": "/export/embed.html",
}
_LINK_HOSTS = {
    "telegram": ("t.me", "telegram.me"),
    "instagram": ("instagram.com", "www.instagram.com"),
    "whatsapp": ("wa.me", "api.whatsapp.com", "whatsapp.com", "chat.whatsapp.com"),
}


def _https_url(value: str, hosts: tuple[str, ...] | None = None) -> str:
    from urllib.parse import urlparse

    if not value:
        return ""
    parsed = urlparse(value)
    if parsed.scheme != "https" or not parsed.netloc or any(c in value for c in ' "\'<>'):
        raise ValueError("must be an https:// URL")
    if hosts and parsed.hostname not in hosts:
        raise ValueError(f"host must be one of: {', '.join(hosts)}")
    return value


def validate_map_embed(value: str) -> str:
    """Only map-provider embed URLs (never raw HTML) are accepted."""
    from urllib.parse import urlparse

    if not value:
        return ""
    _https_url(value)
    parsed = urlparse(value)
    prefix = _EMBED_HOSTS.get(parsed.hostname or "")
    if not prefix or not parsed.path.startswith(prefix):
        raise ValueError("only Google Maps, Yandex Maps or OpenStreetMap embed URLs are allowed")
    return value


class SiteSettingsIn(_Base):
    phone1: Annotated[str, Field(max_length=24)] = ""
    phone2: Annotated[str, Field(max_length=24)] = ""
    whatsapp: Annotated[str, Field(max_length=300)] = ""
    telegram: Annotated[str, Field(max_length=300)] = ""
    instagram: Annotated[str, Field(max_length=300)] = ""
    address: Annotated[str, Field(max_length=160)] = ""
    map: Annotated[str, Field(max_length=1000)] = ""
    mapEmbed: Annotated[str, Field(max_length=2000)] = ""
    hours: Annotated[str, Field(max_length=40)] = ""

    @field_validator("phone1", "phone2")
    @classmethod
    def _check_phones(cls, value: str) -> str:
        if not value:
            return ""
        if not value.startswith("+") or not value[1:].isdigit() or not 7 <= len(value) - 1 <= 15:
            raise ValueError("phone must be in +E.164 format, e.g. +998998180111")
        return value

    @field_validator("telegram", "instagram", "whatsapp")
    @classmethod
    def _check_social(cls, value: str, info) -> str:
        return _https_url(value, _LINK_HOSTS[info.field_name])

    @field_validator("map")
    @classmethod
    def _check_map(cls, value: str) -> str:
        return _https_url(value)

    @field_validator("mapEmbed")
    @classmethod
    def _check_embed(cls, value: str) -> str:
        return validate_map_embed(value)
