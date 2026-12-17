"""Storage for incoming orders / contact requests.

The API depends only on the ``RequestRepository`` protocol. Today requests go to a
JSON Lines file; to move to a database (PostgreSQL, SQLite …) implement the same
two methods (e.g. ``SqlRequestRepository``) and pass it to ``create_app(repository=…)``.
"""

from __future__ import annotations

import json
import logging
import threading
from collections import deque
from pathlib import Path
from typing import Any, Protocol

log = logging.getLogger("spectrum-lab")


class RequestRepository(Protocol):
    def save(self, record: dict[str, Any]) -> None: ...

    def list_recent(self, limit: int = 100) -> list[dict[str, Any]]: ...


class JsonlRequestRepository:
    """Append-only JSON Lines file. Fine for a single server; swap for a DB when volume grows."""

    def __init__(self, path: Path) -> None:
        self.path = path
        self._lock = threading.Lock()

    def save(self, record: dict[str, Any]) -> None:
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            line = json.dumps(record, ensure_ascii=False) + "\n"
            with self._lock, self.path.open("a", encoding="utf-8") as fh:
                fh.write(line)
        except OSError as exc:  # storage must never break request handling
            log.warning("could not write request log: %s", exc)

    def list_recent(self, limit: int = 100) -> list[dict[str, Any]]:
        if not self.path.exists():
            return []
        with self._lock, self.path.open(encoding="utf-8") as fh:
            tail = deque(fh, maxlen=limit)
        records = []
        for line in reversed(tail):
            try:
                records.append(json.loads(line))
            except json.JSONDecodeError:
                continue
        return records


class MemoryRequestRepository:
    """In-memory implementation used by tests."""

    def __init__(self) -> None:
        self.records: list[dict[str, Any]] = []

    def save(self, record: dict[str, Any]) -> None:
        self.records.append(record)

    def list_recent(self, limit: int = 100) -> list[dict[str, Any]]:
        return list(reversed(self.records))[:limit]
