"""Telegram message formatting (HTML parse mode)."""

from __future__ import annotations

import html
from datetime import datetime

from .schemas import LANG_NAMES, ContactIn, OrderIn

MAX_LEN = 4000  # Telegram limit is 4096


def money(value: int) -> str:
    """1250000 -> "1 250 000 so'm" """
    return f"{value:,}".replace(",", " ") + " so'm"


def _e(text: str) -> str:
    return html.escape(text or "—", quote=False)


def format_order(order: OrderIn, order_id: str, total: int, created: datetime) -> str:
    lines = [
        f"🧪 <b>Yangi buyurtma</b> · <code>{order_id}</code>",
        "",
        f"👤 <b>Mijoz:</b> {_e(order.customerName)}",
        f"📞 <b>Telefon:</b> {_e(order.phone)}",
        f"📍 <b>Manzil:</b> {_e(order.address)}",
        f"🌐 <b>Til:</b> {LANG_NAMES[order.language]}",
        f"💬 <b>Izoh:</b> {_e(order.comment)}",
        "",
        "🧾 <b>Mahsulotlar:</b>",
    ]
    for i, item in enumerate(order.items, 1):
        lines.append(f"{i}. {_e(item.name)}")
        lines.append(f"    {item.qty} × {money(item.price)} = <b>{money(item.price * item.qty)}</b>")
    lines += [
        "",
        f"💰 <b>Umumiy summa:</b> {money(total)}",
        f"🕒 <b>Sana/vaqt:</b> {created:%d.%m.%Y %H:%M} (Toshkent)",
    ]
    return "\n".join(lines)[:MAX_LEN]


def format_contact(contact: ContactIn, request_id: str, created: datetime) -> str:
    lines = [
        f"📩 <b>Yangi murojaat</b> · <code>{request_id}</code>",
        "",
        f"👤 <b>Ism:</b> {_e(contact.name)}",
        f"📞 <b>Telefon:</b> {_e(contact.phone)}",
        f"🌐 <b>Til:</b> {LANG_NAMES[contact.language]}",
        f"💬 <b>Xabar:</b> {_e(contact.message)}",
        "",
        f"🕒 <b>Sana/vaqt:</b> {created:%d.%m.%Y %H:%M} (Toshkent)",
    ]
    return "\n".join(lines)[:MAX_LEN]
