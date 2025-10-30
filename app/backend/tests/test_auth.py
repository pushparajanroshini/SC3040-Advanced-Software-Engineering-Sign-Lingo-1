from typing import Dict, Any

import pytest
from fastapi.security import HTTPAuthorizationCredentials
from jose import JWTError


import auth


def _make_payload(overrides: Dict[str, Any] | None = None) -> Dict[str, Any]:
    base = {
        "sub": "user_123",
        "email": "user@example.com",
        "user_metadata": {"full_name": "Test User", "is_admin": False},
        "app_metadata": {},
        "iat": 1700000000,
        "exp": 1700003600,
        "aud": "authenticated",
    }
    if overrides:
        base.update(overrides)
    return base


def test_verify_jwt_token_happy_path(monkeypatch):
    monkeypatch.setattr(auth.settings, "supabase_jwt_secret", "secret")

    # The function inspects headers first; stub to avoid parsing a real JWT
    monkeypatch.setattr(auth.jwt, "get_unverified_header", lambda token: {})

    def fake_decode(token, secret, algorithms, audience):
        assert token == "good-token"
        assert secret == "secret"
        assert "HS256" in algorithms
        assert audience == "authenticated"
        return _make_payload()

    monkeypatch.setattr(auth.jwt, "decode", fake_decode)

    user = auth.SupabaseAuth.verify_jwt_token("good-token")
    assert user["id"] == "user_123"
    assert user["email"] == "user@example.com"
    assert user["user_metadata"]["full_name"] == "Test User"


def test_verify_jwt_token_missing_secret(monkeypatch):
    monkeypatch.setattr(auth.settings, "supabase_jwt_secret", "")
    monkeypatch.setattr(auth.jwt, "get_unverified_header", lambda token: {})

    with pytest.raises(Exception) as exc:
        auth.SupabaseAuth.verify_jwt_token("any")
    assert getattr(exc.value, "status_code", None) == 500
    assert getattr(exc.value, "detail", "").startswith("JWT secret not configured") or "JWT secret not configured" in getattr(exc.value, "detail", "")


def test_verify_jwt_token_invalid_token_raises_401(monkeypatch):
    monkeypatch.setattr(auth.settings, "supabase_jwt_secret", "secret")
    monkeypatch.setattr(auth.jwt, "get_unverified_header", lambda token: {})

    def bad_decode(*args, **kwargs):
        raise JWTError("invalid")

    monkeypatch.setattr(auth.jwt, "decode", bad_decode)

    with pytest.raises(Exception) as exc:
        auth.SupabaseAuth.verify_jwt_token("bad")
    assert getattr(exc.value, "status_code", None) == 401
    assert getattr(exc.value, "detail", "") == "Invalid or expired token"


def test_verify_jwt_token_missing_sub_raises_401(monkeypatch):
    monkeypatch.setattr(auth.settings, "supabase_jwt_secret", "secret")
    monkeypatch.setattr(auth.jwt, "get_unverified_header", lambda token: {})

    def decode_no_sub(*args, **kwargs):
        return _make_payload({"sub": None})

    monkeypatch.setattr(auth.jwt, "decode", decode_no_sub)

    with pytest.raises(Exception) as exc:
        auth.SupabaseAuth.verify_jwt_token("token")
    assert getattr(exc.value, "status_code", None) == 401
    assert getattr(exc.value, "detail", "") == "Invalid token payload"


def test_get_current_user_direct_call(monkeypatch):
    monkeypatch.setattr(auth.settings, "supabase_jwt_secret", "secret")
    monkeypatch.setattr(auth.jwt, "get_unverified_header", lambda token: {})

    def fake_decode(*args, **kwargs):
        return _make_payload()

    monkeypatch.setattr(auth.jwt, "decode", fake_decode)

    creds = HTTPAuthorizationCredentials(scheme="Bearer", credentials="token")
    user = auth.get_current_user(creds)
    assert user["id"] == "user_123"


def test_get_current_user_optional_none_returns_none():
    assert auth.get_current_user_optional(None) is None


def test_get_current_user_optional_invalid_token_returns_none(monkeypatch):
    monkeypatch.setattr(auth.settings, "supabase_jwt_secret", "secret")

    def bad_decode(*args, **kwargs):
        raise JWTError("invalid")

    monkeypatch.setattr(auth.jwt, "decode", bad_decode)

    creds = HTTPAuthorizationCredentials(scheme="Bearer", credentials="bad")
    assert auth.get_current_user_optional(creds) is None


