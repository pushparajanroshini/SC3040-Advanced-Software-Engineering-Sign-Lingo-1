from typing import Any, Dict, List

from fastapi.testclient import TestClient

import images_routes


class _StorageBucketStub:
    def __init__(self, files: List[Dict[str, Any]] | None = None, url: str | None = None, throw_on_url: bool = False, throw_on_list: bool = False):
        self._files = files or []
        self._url = url or "https://example.com/bucket/file.png"
        self._throw_on_url = throw_on_url
        self._throw_on_list = throw_on_list

    def get_public_url(self, filename: str) -> str:
        if self._throw_on_url:
            raise RuntimeError("not found")
        return self._url

    def list(self):
        if self._throw_on_list:
            raise RuntimeError("storage failure")
        return self._files


class _StorageStub:
    def __init__(self, bucket: _StorageBucketStub):
        self._bucket = bucket

    def from_(self, bucket_name: str) -> _StorageBucketStub:
        return self._bucket


class _SupabaseStub:
    def __init__(self, bucket: _StorageBucketStub):
        self.storage = _StorageStub(bucket)


def test_get_image_url_success(client: TestClient, monkeypatch):
    bucket = _StorageBucketStub(url="https://example.com/images/asl-signs.png")
    supabase = _SupabaseStub(bucket)
    # Both admin and regular clients are used
    monkeypatch.setattr(images_routes, "get_supabase_admin_client", lambda: supabase)
    monkeypatch.setattr(images_routes, "get_supabase_client", lambda: supabase)

    resp = client.get("/api/images", params={"filename": "asl-signs.png"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["success"] is True
    assert data["filename"] == "asl-signs.png"
    assert data["url"] == "https://example.com/images/asl-signs.png"
    assert data["bucket"] == "Sign Images"


def test_get_image_url_not_found_returns_404(client: TestClient, monkeypatch):
    bucket = _StorageBucketStub(throw_on_url=True)
    supabase = _SupabaseStub(bucket)
    monkeypatch.setattr(images_routes, "get_supabase_admin_client", lambda: supabase)
    monkeypatch.setattr(images_routes, "get_supabase_client", lambda: supabase)

    resp = client.get("/api/images", params={"filename": "missing.png"})
    assert resp.status_code == 404


def test_list_images_success(client: TestClient, monkeypatch):
    files = [{"name": "a.png"}, {"name": "b.jpg"}, {"name": ""}]  # one empty name filtered
    bucket = _StorageBucketStub(files=files)
    supabase = _SupabaseStub(bucket)
    monkeypatch.setattr(images_routes, "get_supabase_admin_client", lambda: supabase)

    resp = client.get("/api/images/list")
    assert resp.status_code == 200
    data = resp.json()
    assert data["success"] is True
    assert data["count"] == 2
    assert data["images"] == ["a.png", "b.jpg"]


def test_list_images_storage_error_returns_500(client: TestClient, monkeypatch):
    bucket = _StorageBucketStub(throw_on_list=True)
    supabase = _SupabaseStub(bucket)
    monkeypatch.setattr(images_routes, "get_supabase_admin_client", lambda: supabase)

    resp = client.get("/api/images/list")
    assert resp.status_code == 500


def test_images_health(client: TestClient):
    resp = client.get("/api/images/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["service"] == "images"
    assert data["status"] == "healthy"


