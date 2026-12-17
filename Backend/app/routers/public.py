"""Public endpoints: health check, cart orders, contact requests."""

from __future__ import annotations

import logging

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

from .. import deps
from ..formatting import format_contact, format_order
from ..schemas import ContactIn, OrderIn
from ..telegram import NotifierError

log = logging.getLogger("spectrum-lab")
router = APIRouter()


async def _dispatch(request: Request, kind: str, request_id: str, text: str, record: dict) -> JSONResponse:
    notifier = deps.notifier(request)

    if notifier is None:
        deps.repository(request).save({"id": request_id, "kind": kind, "delivered": False, "mode": "demo", **record})
        log.info("%s %s stored (demo mode, Telegram not configured)", kind, request_id)
        return JSONResponse({"ok": True, "delivered": False, "mode": "demo", "orderId": request_id})

    try:
        await notifier.send(text)
    except NotifierError as exc:
        deps.repository(request).save({"id": request_id, "kind": kind, "delivered": False, "mode": "failed", **record})
        log.error("%s %s: Telegram delivery failed — %s", kind, request_id, exc)
        return JSONResponse(status_code=502, content={"ok": False, "error": "TELEGRAM_FAILED", "orderId": request_id, "stored": True})

    deps.repository(request).save({"id": request_id, "kind": kind, "delivered": True, "mode": "telegram", **record})
    log.info("%s %s delivered to Telegram", kind, request_id)
    return JSONResponse({"ok": True, "delivered": True, "mode": "telegram", "orderId": request_id})


def _rate_limited(request: Request) -> JSONResponse | None:
    if deps.limiter(request, "public").hit(deps.client_ip(request)):
        return JSONResponse(status_code=429, content={"ok": False, "error": "RATE_LIMITED"})
    return None


@router.get("/health")
@router.get("/api/health", include_in_schema=False)
async def health(request: Request) -> dict:
    s = deps.settings(request)
    return {"status": "ok", "env": s.env, "telegram": s.telegram_configured, "admin": s.admin_configured, "time": deps.now_local(request).isoformat(timespec="seconds")}


@router.get("/api/settings")
async def get_site_settings(request: Request) -> dict:
    """Public contacts / social links / map. `settings` is null until an admin saves them."""
    record = deps.site_settings(request).get()
    return {"ok": True, "settings": record["settings"] if record else None, "updatedAt": record["updatedAt"] if record else None}


@router.post("/api/order")
async def create_order(order: OrderIn, request: Request) -> JSONResponse:
    if limited := _rate_limited(request):
        return limited
    order_id = deps.new_id(request, "SL")
    if order.website:  # bot filled the honeypot — pretend success, store nothing
        return JSONResponse({"ok": True, "delivered": False, "mode": "demo", "orderId": order_id})

    # Never trust the client total: recompute from line items.
    total = sum(item.price * item.qty for item in order.items)
    if order.total and order.total != total:
        log.warning("order %s: client total %s != computed %s", order_id, order.total, total)

    created = deps.now_local(request)
    record = {"createdAt": created.isoformat(), **order.model_dump(exclude={"website", "total"}), "total": total}
    return await _dispatch(request, "order", order_id, format_order(order, order_id, total, created), record)


@router.post("/api/contact")
async def create_contact(contact: ContactIn, request: Request) -> JSONResponse:
    if limited := _rate_limited(request):
        return limited
    request_id = deps.new_id(request, "CR")
    if contact.website:
        return JSONResponse({"ok": True, "delivered": False, "mode": "demo", "orderId": request_id})

    created = deps.now_local(request)
    record = {"createdAt": created.isoformat(), **contact.model_dump(exclude={"website"})}
    return await _dispatch(request, "contact", request_id, format_contact(contact, request_id, created), record)
