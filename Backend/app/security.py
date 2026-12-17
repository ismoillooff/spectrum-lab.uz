"""Admin authentication and abuse protection (standard library only).

* Passwords: PBKDF2-SHA256 hashes (``ADMIN_PASSWORD_HASH``) or a plain ``ADMIN_PASSWORD``.
  Generate a hash with:  ``python -m app.security hash-password``
* Sessions: stateless HMAC-signed tokens ``<payload>.<signature>`` with an expiry.
* Rate limiting: in-memory sliding window per client IP (single process).
"""

from __future__ import annotations

import base64
import getpass
import hashlib
import hmac
import json
import secrets
import sys
import time
from collections import defaultdict, deque

PBKDF2_ITERATIONS = 600_000


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _unb64(data: str) -> bytes:
    return base64.urlsafe_b64decode(data + "=" * (-len(data) % 4))


def hash_password(password: str, iterations: int = PBKDF2_ITERATIONS) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, iterations)
    return f"pbkdf2_sha256${iterations}${_b64(salt)}${_b64(digest)}"


def verify_password(password: str, *, hashed: str = "", plain: str = "") -> bool:
    """Checks against the hash when present, otherwise against the plain env password (constant time)."""
    if hashed:
        try:
            algo, iterations, salt, expected = hashed.split("$")
            if algo != "pbkdf2_sha256":
                return False
            digest = hashlib.pbkdf2_hmac("sha256", password.encode(), _unb64(salt), int(iterations))
            return hmac.compare_digest(digest, _unb64(expected))
        except (ValueError, TypeError):
            return False
    if plain:
        return hmac.compare_digest(password.encode(), plain.encode())
    return False


def issue_token(subject: str, secret: str, ttl_seconds: int) -> tuple[str, int]:
    expires_at = int(time.time()) + ttl_seconds
    payload = _b64(json.dumps({"sub": subject, "exp": expires_at, "jti": secrets.token_hex(8)}, separators=(",", ":")).encode())
    signature = _b64(hmac.new(secret.encode(), payload.encode(), hashlib.sha256).digest())
    return f"{payload}.{signature}", expires_at


def verify_token(token: str, secret: str) -> dict | None:
    try:
        payload, signature = token.split(".", 1)
        expected = _b64(hmac.new(secret.encode(), payload.encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(signature, expected):
            return None
        claims = json.loads(_unb64(payload))
        if int(claims.get("exp", 0)) < time.time():
            return None
        return claims
    except (ValueError, TypeError, json.JSONDecodeError):
        return None


class RateLimiter:
    """Sliding-window limiter. In-memory, so run the API as a single process (see README)."""

    def __init__(self, limit: int, window_seconds: float) -> None:
        self.limit = limit
        self.window = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def hit(self, key: str) -> bool:
        """Registers a hit; returns True when the key is over the limit."""
        now = time.monotonic()
        bucket = self._hits[key]
        while bucket and now - bucket[0] > self.window:
            bucket.popleft()
        if len(bucket) >= self.limit:
            return True
        bucket.append(now)
        return False

    def reset(self, key: str) -> None:
        self._hits.pop(key, None)


def _cli() -> None:
    if len(sys.argv) >= 2 and sys.argv[1] == "hash-password":
        password = getpass.getpass("Admin password: ")
        if len(password) < 10:
            sys.exit("Password must be at least 10 characters.")
        if password != getpass.getpass("Repeat: "):
            sys.exit("Passwords do not match.")
        print(hash_password(password))
        print("\nPut this into .env as ADMIN_PASSWORD_HASH=… and quote it with single quotes if your tooling expands '$'.", file=sys.stderr)
        return
    print("usage: python -m app.security hash-password")


if __name__ == "__main__":
    _cli()
