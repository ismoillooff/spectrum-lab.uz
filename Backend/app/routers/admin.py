"""Admin authentication and protected admin data."""

from __future__ import annotations

import logging
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request
from fastapi.responses import JSONResponse

from .. import deps
from ..schemas import LoginIn, SiteSettingsIn
from ..security import issue_token, verify_password

log = logging.getLogger("spectrum-lab")
router = APIRouter(prefix="/api/admin")

AdminUser = Annotated[str, Depends(deps.require_admin)]


@router.post("/login")
async def login(body: LoginIn, request: Request) -> JSONResponse:
    s = deps.settings(request)
    if not s.admin_configured:
        return JSONResponse(status_code=503, content={"ok": False, "error": "ADMIN_NOT_CONFIGURED"})

    ip = deps.client_ip(request)
    limiter = deps.limiter(request, "login")
    if limiter.hit(ip):
        log.warning("admin login rate limit hit from %s", ip)
        return JSONResponse(status_code=429, content={"ok": False, "error": "RATE_LIMITED"})

    user_ok = body.username == s.admin_username
    # Always run the password check so timing doesn't reveal whether the username exists.
    pass_ok = verify_password(body.password, hashed=s.admin_password_hash, plain="" if s.admin_password_hash else s.admin_password)
    if not (user_ok and pass_ok):
        log.warning("failed admin login for %r from %s", body.username[:32], ip)
        return JSONResponse(status_code=401, content={"ok": False, "error": "INVALID_CREDENTIALS"})

    limiter.reset(ip)
    token, expires_at = issue_token(s.admin_username, s.admin_secret, s.admin_token_ttl_hours * 3600)
    log.info("admin %s logged in from %s", s.admin_username, ip)
    return JSONResponse({"ok": True, "token": token, "username": s.admin_username, "expiresAt": expires_at})


@router.get("/me")
async def me(user: AdminUser) -> dict:
    return {"ok": True, "username": user}


@router.get("/requests")
async def list_requests(request: Request, _: AdminUser, limit: Annotated[int, Query(ge=1, le=500)] = 100) -> dict:
    """Orders / contact requests received by the server (newest first)."""
    return {"ok": True, "items": deps.repository(request).list_recent(limit)}


@router.put("/settings")
async def save_site_settings(body: SiteSettingsIn, request: Request, user: AdminUser) -> dict:
    """Validated server-side (phones, https links, map-provider embeds only), then stored."""
    record = deps.site_settings(request).save(body.model_dump())
    log.info("site settings updated by %s", user)
    return {"ok": True, **record}
