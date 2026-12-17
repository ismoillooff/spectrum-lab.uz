"""Persistence for admin-editable site settings (contacts, social links, map).

Same pattern as ``repository.py``: the API depends on the ``SettingsRepository``
protocol; today it is a JSON file, later a DB table can implement the same two methods.
"""

from __future__ import annotations

import json
import logging
import os
import tempfile
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Protocol

log = logging.getLogger("spectrum-lab")


class SettingsRepository(Protocol):
    def get(self) -> dict[str, Any] | None: ...

    def save(self, settings: dict[str, Any]) -> dict[str, Any]: ...


class JsonSettingsRepository:
    """One JSON document, written atomically (temp file + rename)."""

    def __init__(self, path: Path) -> None:
        self.path = path
        self._lock = threading.Lock()

    def get(self) -> dict[str, Any] | None:
        try:
            with self._lock:
                return json.loads(self.path.read_text(encoding="utf-8"))
        except FileNotFoundError:
            return None
        except (OSError, json.JSONDecodeError) as exc:
            log.warning("could not read site settings: %s", exc)
            return None

    def save(self, settings: dict[str, Any]) -> dict[str, Any]:
        record = {"settings": settings, "updatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds")}
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self._lock:
            fd, tmp = tempfile.mkstemp(dir=self.path.parent, prefix=".settings-", suffix=".json")
            try:
                with os.fdopen(fd, "w", encoding="utf-8") as fh:
                    json.dump(record, fh, ensure_ascii=False, indent=2)
                os.replace(tmp, self.path)
            except BaseException:
                Path(tmp).unlink(missing_ok=True)
                raise
        return record


class MemorySettingsRepository:
    def __init__(self) -> None:
        self.record: dict[str, Any] | None = None

    def get(self) -> dict[str, Any] | None:
        return self.record

    def save(self, settings: dict[str, Any]) -> dict[str, Any]:
        self.record = {"settings": settings, "updatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds")}
        return self.record
