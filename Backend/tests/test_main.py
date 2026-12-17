import time

import pytest
from fastapi.testclient import TestClient

from app import create_app
from app.config import Settings
from app.repository import JsonlRequestRepository, MemoryRequestRepository
from app.settings_store import JsonSettingsRepository, MemorySettingsRepository
from app.security import hash_password, issue_token, verify_password, verify_token
from app.telegram import NotifierError

ORDER = {
    "customerName": "Dilnoza",
    "phone": "+998 99 818 01 11",
    "address": "Toshkent, Chilonzor 5",
    "comment": "Ertalab <b>9</b> da",
    "language": "uz",
    "items": [
        {"id": "cbc", "name": "Umumiy qon tahlili", "price": 65000, "qty": 2},
        {"id": "home-visit", "name": "Uyga chaqirish", "price": 100000, "qty": 1},
    ],
    "total": 1,  # deliberately wrong: server must recompute
}


class FakeNotifier:
    def __init__(self, fail: bool = False):
        self.sent: list[str] = []
        self.fail = fail

    async def send(self, text: str) -> None:
        if self.fail:
            raise NotifierError("boom")
        self.sent.append(text)

    async def aclose(self) -> None:
        pass


def make(notifier=None, **overrides):
    settings = Settings(admin_secret="test-secret", **overrides)
    repo = MemoryRequestRepository()
    client = TestClient(create_app(settings=settings, repository=repo, notifier=notifier, site_settings=MemorySettingsRepository()))
    return client, repo


ADMIN = {"admin_username": "admin", "admin_password_hash": hash_password("S3cure-pass!", iterations=1000)}


def login(client, password="S3cure-pass!"):
    return client.post("/api/admin/login", json={"username": "admin", "password": password})


# --- public API -------------------------------------------------------------


def test_health():
    client, _ = make()
    body = client.get("/health").json()
    assert body["status"] == "ok" and body["telegram"] is False and body["admin"] is False


def test_order_demo_mode_without_token():
    client, repo = make()
    res = client.post("/api/order", json=ORDER)
    body = res.json()
    assert res.status_code == 200
    assert body == {"ok": True, "delivered": False, "mode": "demo", "orderId": body["orderId"]}
    assert body["orderId"].startswith("SL-")
    assert repo.records[0]["total"] == 230000  # 65000*2 + 100000, not the client's value
    assert res.headers["cache-control"] == "no-store"


def test_order_delivered_to_telegram():
    notifier = FakeNotifier()
    client, repo = make(notifier)
    res = client.post("/api/order", json=ORDER)
    assert res.json()["delivered"] is True
    text = notifier.sent[0]
    assert "Yangi buyurtma" in text and "230 000 so'm" in text
    assert "2 × 65 000 so'm = <b>130 000 so'm</b>" in text
    assert "&lt;b&gt;9&lt;/b&gt;" in text  # user input is HTML-escaped
    assert repo.records[0]["delivered"] is True


def test_telegram_failure_returns_502_but_stores():
    client, repo = make(FakeNotifier(fail=True))
    res = client.post("/api/order", json=ORDER)
    assert res.status_code == 502 and res.json()["stored"] is True
    assert repo.records[0]["mode"] == "failed"


@pytest.mark.parametrize(
    "patch",
    [{"items": []}, {"customerName": "A"}, {"phone": "+998 99 818"}, {"language": "de"}, {"items": [{"id": "x", "name": "X", "price": 100, "qty": 0}]}],
)
def test_order_validation(patch):
    client, _ = make()
    res = client.post("/api/order", json={**ORDER, **patch})
    assert res.status_code == 422 and res.json()["error"] == "VALIDATION"


def test_contact_demo():
    client, _ = make()
    res = client.post("/api/contact", json={"name": "Aziz", "phone": "+7 701 123 45 67", "message": "Salom", "language": "kz"})
    assert res.status_code == 200 and res.json()["orderId"].startswith("CR-")


def test_honeypot_is_silently_ignored():
    client, repo = make()
    assert client.post("/api/order", json={**ORDER, "website": "spam.example"}).status_code == 200
    assert repo.records == []


def test_rate_limit():
    client, _ = make(rate_limit_per_10_min=2)
    payload = {"name": "Aziz", "phone": "+998901234567"}
    codes = [client.post("/api/contact", json=payload).status_code for _ in range(3)]
    assert codes == [200, 200, 429]


def test_cors_allows_frontend_origin_and_auth_header():
    client, _ = make()
    res = client.options(
        "/api/admin/me",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "GET", "Access-Control-Request-Headers": "authorization"},
    )
    assert res.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_docs_hidden_in_production():
    client, _ = make(env="production")
    assert client.get("/docs").status_code == 404
    assert client.get("/openapi.json").status_code == 404


# --- admin auth -------------------------------------------------------------


def test_login_disabled_when_not_configured():
    client, _ = make()
    assert login(client).status_code == 503


def test_placeholder_password_counts_as_not_configured():
    client, _ = make(admin_username="admin", admin_password="change_me")
    assert login(client, "change_me").status_code == 503


def test_login_success_and_protected_endpoints():
    client, _ = make(**ADMIN)
    client.post("/api/order", json=ORDER)
    res = login(client)
    body = res.json()
    assert res.status_code == 200 and body["username"] == "admin" and body["expiresAt"] > time.time()
    auth = {"Authorization": f"Bearer {body['token']}"}
    assert client.get("/api/admin/me", headers=auth).json()["username"] == "admin"
    items = client.get("/api/admin/requests", headers=auth).json()["items"]
    assert len(items) == 1 and items[0]["kind"] == "order"


def test_login_with_plain_password():
    client, _ = make(admin_username="admin", admin_password="plain-Pass-123")
    assert login(client, "plain-Pass-123").status_code == 200


def test_wrong_password_and_lockout():
    client, _ = make(login_attempts_per_15_min=3, **ADMIN)
    codes = [login(client, "wrong").status_code for _ in range(4)]
    assert codes == [401, 401, 401, 429]


@pytest.mark.parametrize("header", [None, "Bearer nope", "Bearer abc.def", "Basic xyz"])
def test_protected_endpoints_reject_bad_tokens(header):
    client, _ = make(**ADMIN)
    headers = {"Authorization": header} if header else {}
    res = client.get("/api/admin/requests", headers=headers)
    assert res.status_code == 401 and res.json()["error"] == "UNAUTHORIZED"


def test_expired_and_foreign_tokens_rejected():
    expired, _ = issue_token("admin", "test-secret", -10)
    foreign, _ = issue_token("admin", "other-secret", 3600)
    client, _ = make(**ADMIN)
    for token in (expired, foreign):
        assert client.get("/api/admin/me", headers={"Authorization": f"Bearer {token}"}).status_code == 401


def test_password_hashing_roundtrip():
    hashed = hash_password("hello-world-1", iterations=1000)
    assert verify_password("hello-world-1", hashed=hashed)
    assert not verify_password("hello-world-2", hashed=hashed)
    assert not verify_password("x", hashed="garbage")
    token, _ = issue_token("admin", "s", 60)
    assert verify_token(token, "s")["sub"] == "admin"


def test_jsonl_repository(tmp_path):
    repo = JsonlRequestRepository(tmp_path / "r.jsonl")
    for i in range(5):
        repo.save({"id": i})
    assert [r["id"] for r in repo.list_recent(3)] == [4, 3, 2]


# --- site settings -------------------------------------------------------------

EMBED = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2953.4!2d69.2222!3d41.2142!2m3!1f0!2f0!3f0"
SETTINGS = {
    "phone1": "+998998180111",
    "phone2": "",
    "whatsapp": "https://wa.me/998998180111",
    "telegram": "https://t.me/spectrumlab_uz",
    "instagram": "",
    "address": "Toshkent sh., Namuna ko'chasi 1",
    "map": "",
    "mapEmbed": EMBED,
    "hours": "08:00 – 20:00",
}


def auth_headers(client):
    return {"Authorization": f"Bearer {login(client).json()['token']}"}


def test_public_settings_null_until_saved():
    client, _ = make()
    assert client.get("/api/settings").json() == {"ok": True, "settings": None, "updatedAt": None}


def test_admin_saves_settings_and_public_reads_them():
    client, _ = make(**ADMIN)
    res = client.put("/api/admin/settings", json=SETTINGS, headers=auth_headers(client))
    assert res.status_code == 200 and res.json()["settings"]["mapEmbed"] == EMBED
    public = client.get("/api/settings").json()
    assert public["settings"]["telegram"] == "https://t.me/spectrumlab_uz" and public["updatedAt"]


def test_settings_require_admin():
    client, _ = make(**ADMIN)
    assert client.put("/api/admin/settings", json=SETTINGS).status_code == 401


@pytest.mark.parametrize(
    "patch",
    [
        {"mapEmbed": '<iframe src="https://evil.example/x"></iframe>'},
        {"mapEmbed": "https://evil.example/maps/embed?pb=1"},
        {"mapEmbed": "javascript:alert(1)"},
        {"mapEmbed": "http://www.google.com/maps/embed?pb=1"},
        {"telegram": "https://evil.example/x"},
        {"instagram": "javascript:alert(1)"},
        {"phone1": "998998180111"},
        {"map": "http://insecure.example"},
        {"address": "x" * 200},
    ],
)
def test_settings_validation_rejects_unsafe_values(patch):
    client, _ = make(**ADMIN)
    res = client.put("/api/admin/settings", json={**SETTINGS, **patch}, headers=auth_headers(client))
    assert res.status_code == 422


@pytest.mark.parametrize(
    "embed",
    [
        "https://yandex.uz/map-widget/v1/?ll=69.22%2C41.21&z=16",
        "https://www.openstreetmap.org/export/embed.html?bbox=69.2,41.2,69.3,41.3",
        "",
    ],
)
def test_settings_accept_other_map_providers(embed):
    client, _ = make(**ADMIN)
    assert client.put("/api/admin/settings", json={**SETTINGS, "mapEmbed": embed}, headers=auth_headers(client)).status_code == 200


def test_json_settings_repository_is_atomic(tmp_path):
    repo = JsonSettingsRepository(tmp_path / "s.json")
    assert repo.get() is None
    repo.save({"a": 1})
    repo.save({"a": 2})
    assert repo.get()["settings"] == {"a": 2}
    assert [p.name for p in tmp_path.iterdir()] == ["s.json"]  # no leftover temp files
