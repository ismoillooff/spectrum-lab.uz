"""Telegram delivery. The bot token lives only here, on the server."""

from __future__ import annotations

from typing import Protocol

import httpx


class NotifierError(RuntimeError):
    pass


class Notifier(Protocol):
    async def send(self, text: str) -> None: ...

    async def aclose(self) -> None: ...


class TelegramNotifier:
    def __init__(self, token: str, chat_id: str, timeout: float = 10.0) -> None:
        self._url = f"https://api.telegram.org/bot{token}/sendMessage"
        self._chat_id = chat_id
        self._client = httpx.AsyncClient(timeout=httpx.Timeout(timeout, connect=5.0))

    async def send(self, text: str) -> None:
        payload = {"chat_id": self._chat_id, "text": text, "parse_mode": "HTML", "disable_web_page_preview": True}
        try:
            res = await self._client.post(self._url, json=payload)
            data = res.json()
        except (httpx.HTTPError, ValueError) as exc:
            raise NotifierError(f"network error: {exc.__class__.__name__}") from exc
        if res.status_code != 200 or not data.get("ok"):
            # Never log the URL: it contains the bot token.
            raise NotifierError(f"telegram api {res.status_code}: {data.get('description', 'unknown error')}")

    async def aclose(self) -> None:
        await self._client.aclose()
