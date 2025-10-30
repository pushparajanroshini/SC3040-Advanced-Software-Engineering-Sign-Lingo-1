from typing import Dict, Any

import pytest
from fastapi.testclient import TestClient

import auth


def test_profile_requires_auth(client: TestClient):
    resp = client.get("/api/profile")
    # HTTPBearer returns 403 when missing credentials
    assert resp.status_code == 403


def test_profile_returns_user_data(authed_client: TestClient):
    resp = authed_client.get("/api/profile")
    assert resp.status_code == 200
    data = resp.json()
    assert data["id"] == "user_123"
    assert data["email"] == "user@example.com"
    assert "created_at" in data


def test_my_data_returns_expected_fields(authed_client: TestClient):
    resp = authed_client.get("/api/my-data")
    assert resp.status_code == 200
    data = resp.json()
    assert data["is_authenticated"] is True
    assert data["user_id"] == "user_123"
    assert "Hello user@example.com!" in data["message"]


def test_save_progress_ok(authed_client: TestClient):
    payload = {
        "user_id": "user_123",
        "module": "Basic Signs",
        "lesson": "Alphabet",
        "score": 95,
        "completed_at": "2024-01-15T10:30:00Z",
    }
    resp = authed_client.post("/api/progress", json=payload)
    assert resp.status_code == 200
    assert resp.json() == payload


def test_save_progress_forbidden_on_mismatch(authed_client: TestClient):
    payload = {
        "user_id": "other_user",
        "module": "Basic Signs",
        "lesson": "Alphabet",
        "score": 95,
        "completed_at": "2024-01-15T10:30:00Z",
    }
    resp = authed_client.post("/api/progress", json=payload)
    assert resp.status_code == 403


def test_public_data_guest(client: TestClient):
    resp = client.get("/api/public-data")
    assert resp.status_code == 200
    data = resp.json()
    assert data["is_authenticated"] is False


def test_public_data_authed(authed_client: TestClient):
    resp = authed_client.get("/api/public-data")
    assert resp.status_code == 200
    data = resp.json()
    assert data["is_authenticated"] is True
    assert data["user_id"] == "user_123"


def test_admin_stats_forbidden_when_not_admin(app, client: TestClient):
    # Override with non-admin user for this test only
    non_admin_user: Dict[str, Any] = {
        "id": "user_123",
        "email": "user@example.com",
        "user_metadata": {"full_name": "Test User", "is_admin": False},
        "app_metadata": {},
        "created_at": 1700000000,
        "updated_at": 1700003600,
    }
    app.dependency_overrides[auth.get_current_user] = lambda: non_admin_user
    try:
        resp = client.get("/api/admin/stats")
    finally:
        app.dependency_overrides.pop(auth.get_current_user, None)

    assert resp.status_code == 403


def test_admin_stats_ok(authed_client: TestClient):
    resp = authed_client.get("/api/admin/stats")
    assert resp.status_code == 200
    data = resp.json()
    assert data["message"] == "Admin statistics"
    assert "total_users" in data


def test_learning_history_requires_auth(client: TestClient):
    resp = client.get("/api/my-learning-history")
    assert resp.status_code == 403


def test_learning_history_ok(authed_client: TestClient):
    resp = authed_client.get("/api/my-learning-history")
    assert resp.status_code == 200
    data = resp.json()
    assert data["user_id"] == "user_123"
    assert isinstance(data["learning_sessions"], list)
    assert len(data["learning_sessions"]) >= 1


