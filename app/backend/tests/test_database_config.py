import os

import pytest

import database
import config as cfg


class ClientStub:
    def __init__(self, url: str, key: str):
        self.url = url
        self.key = key


def test_get_supabase_client_happy_path(monkeypatch):
    monkeypatch.setattr(database.settings, "supabase_url", "https://proj.supabase.co")
    monkeypatch.setattr(database.settings, "supabase_publishable_key", "anon-key")

    created = {}

    def fake_create(url, key):
        created["client"] = ClientStub(url, key)
        return created["client"]

    monkeypatch.setattr(database, "create_client", fake_create)

    client = database.get_supabase_client()
    assert isinstance(client, ClientStub)
    assert created["client"].url == "https://proj.supabase.co"
    assert created["client"].key == "anon-key"


def test_get_supabase_client_missing_url_raises():
    # Directly set settings to simulate missing env
    database.settings.supabase_url = ""
    database.settings.supabase_publishable_key = "anon-key"

    with pytest.raises(Exception) as exc:
        database.get_supabase_client()
    assert "SUPABASE_URL environment variable is not set" in str(exc.value)


def test_get_supabase_client_missing_key_raises():
    database.settings.supabase_url = "https://proj.supabase.co"
    database.settings.supabase_publishable_key = ""

    with pytest.raises(Exception) as exc:
        database.get_supabase_client()
    assert "SUPABASE_PUBLISHABLE_KEY environment variable is not set" in str(exc.value)


def test_get_supabase_admin_client_uses_service_role_key(monkeypatch):
    database.settings.supabase_url = "https://proj.supabase.co"
    database.settings.supabase_service_role_key = "service-key"

    created = {}

    def fake_create(url, key):
        created["url"] = url
        created["key"] = key
        return ClientStub(url, key)

    monkeypatch.setattr(database, "create_client", fake_create)

    client = database.get_supabase_admin_client()
    assert isinstance(client, ClientStub)
    assert created["url"] == "https://proj.supabase.co"
    assert created["key"] == "service-key"


def test_settings_env_overrides(monkeypatch):
    monkeypatch.setenv("ENVIRONMENT", "test")
    monkeypatch.setenv("OPENAI_API_KEY", "key-123")
    s = cfg.Settings()  # fresh instance reads env
    assert s.environment == "test"
    assert s.openai_api_key == "key-123"


def test_settings_default_allowed_origins_contains_wildcard():
    s = cfg.Settings()
    assert "*" in s.allowed_origins


