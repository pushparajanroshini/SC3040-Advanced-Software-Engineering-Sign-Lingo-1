from typing import Any, Dict, List, Optional

from fastapi.testclient import TestClient

import leaderboard_routes


class ResponseStub:
    def __init__(self, data: Any = None, error: Optional[str] = None):
        self.data = data
        self.error = error


class TableQueryStub:
    def __init__(self, provider):
        self._provider = provider
        self._select = None
        self._orders = []
        self._range = None
        self._gt = None
        self._eq = None
        self._maybe_single = False
        self._limit = None

    def select(self, fields: str):
        self._select = fields
        return self

    def order(self, field: str, desc: bool = False):
        self._orders.append((field, desc))
        return self

    def range(self, start: int, end: int):
        self._range = (start, end)
        return self

    def gt(self, field: str, value: Any):
        self._gt = (field, value)
        return self

    def eq(self, field: str, value: Any):
        self._eq = (field, value)
        return self

    def maybe_single(self):
        self._maybe_single = True
        return self

    def limit(self, n: int):
        self._limit = n
        return self

    def execute(self):
        return self._provider(self)


class SupabaseAdminStub:
    def __init__(self, provider):
        self._provider = provider

    def table(self, name: str):
        assert name == "users"
        return TableQueryStub(self._provider)


def test_get_leaderboard_success_dense_ranks(client: TestClient, monkeypatch):
    # page data: two with 100 (tie), one with 90
    page_rows = [
        {"id": 1, "username": "u1", "avatar": None, "score": 100, "created_at": "2024-01-01"},
        {"id": 2, "username": "u2", "avatar": None, "score": 100, "created_at": "2024-01-02"},
        {"id": 3, "username": "u3", "avatar": None, "score": 90, "created_at": "2024-01-03"},
    ]

    def provider(q: TableQueryStub):
        # page query
        if q._select and "id" in q._select and q._range is not None:
            return ResponseStub(data=page_rows)
        # higher scores query
        if q._select == "score" and q._gt is not None:
            return ResponseStub(data=[])  # no higher than 100
        return ResponseStub(data=[])

    monkeypatch.setattr(leaderboard_routes, "get_supabase_admin_client", lambda: SupabaseAdminStub(provider))

    resp = client.get("/api/leaderboard", params={"page": 1, "page_size": 10})
    assert resp.status_code == 200
    data = resp.json()
    items = data["items"]
    assert [i["score"] for i in items] == [100, 100, 90]
    # dense ranks: 1,1,2
    assert [i["position"] for i in items] == [1, 1, 2]
    assert data["page"] == 1 and data["page_size"] == 10


def test_get_leaderboard_empty_page_returns_empty_items(client: TestClient, monkeypatch):
    def provider(q: TableQueryStub):
        if q._select and q._range is not None:
            return ResponseStub(data=[])
        return ResponseStub(data=[])

    monkeypatch.setattr(leaderboard_routes, "get_supabase_admin_client", lambda: SupabaseAdminStub(provider))

    resp = client.get("/api/leaderboard", params={"page": 2, "page_size": 5})
    assert resp.status_code == 200
    data = resp.json()
    assert data["items"] == []


def test_get_leaderboard_db_error_on_page_query(client: TestClient, monkeypatch):
    def provider(q: TableQueryStub):
        class Err:
            error = "db error"
            data = None

        return Err()

    monkeypatch.setattr(leaderboard_routes, "get_supabase_admin_client", lambda: SupabaseAdminStub(provider))

    resp = client.get("/api/leaderboard")
    assert resp.status_code == 500


def test_get_leaderboard_validation_errors(client: TestClient):
    assert client.get("/api/leaderboard", params={"page": 0}).status_code == 422
    assert client.get("/api/leaderboard", params={"page_size": 101}).status_code == 422


def test_get_my_rank_success(authed_client: TestClient, monkeypatch):
    user_row = {"id": "user_123", "username": "me", "avatar": None, "score": 50, "created_at": "2024"}

    def provider(q: TableQueryStub):
        # user row query uses maybe_single + eq(id, ...)
        if q._maybe_single and q._eq == ("id", "user_123"):
            return ResponseStub(data=user_row)
        # higher scores than 50
        if q._select == "score" and q._gt == ("score", 50):
            return ResponseStub(data=[{"score": 100}, {"score": 75}, {"score": 75}])
        return ResponseStub(data=[])

    monkeypatch.setattr(leaderboard_routes, "get_supabase_admin_client", lambda: SupabaseAdminStub(provider))

    resp = authed_client.get("/api/leaderboard/my-rank")
    assert resp.status_code == 200
    data = resp.json()
    assert data["id"] == "user_123"
    assert data["score"] == 50
    assert data["position"] == 3  # distinct higher scores: {100, 75}


def test_get_my_rank_user_not_found(authed_client: TestClient, monkeypatch):
    def provider(q: TableQueryStub):
        if q._maybe_single:
            return ResponseStub(data=None)
        return ResponseStub(data=[])

    monkeypatch.setattr(leaderboard_routes, "get_supabase_admin_client", lambda: SupabaseAdminStub(provider))

    resp = authed_client.get("/api/leaderboard/my-rank")
    assert resp.status_code == 404


def test_get_my_rank_db_error(authed_client: TestClient, monkeypatch):
    def provider(q: TableQueryStub):
        class Err:
            error = "db error"
            data = None

        return Err()

    monkeypatch.setattr(leaderboard_routes, "get_supabase_admin_client", lambda: SupabaseAdminStub(provider))

    resp = authed_client.get("/api/leaderboard/my-rank")
    assert resp.status_code == 500


def test_get_my_rank_requires_auth(client: TestClient):
    resp = client.get("/api/leaderboard/my-rank")
    assert resp.status_code == 403


