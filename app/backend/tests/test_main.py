from fastapi.testclient import TestClient


def test_root_ok(client: TestClient):
    resp = client.get("/")
    assert resp.status_code == 200
    data = resp.json()
    assert data.get("message") == "SignLingo API is running!"
    assert data.get("version") == "1.0.0"


def test_health_ok(client: TestClient):
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data.get("status") == "healthy"
    assert "environment" in data


def test_public_endpoint_ok(client: TestClient):
    resp = client.get("/api/public")
    assert resp.status_code == 200
    data = resp.json()
    assert data.get("message") == "This is a public endpoint - no authentication required"


def test_images_router_loaded_smoke(client: TestClient):
    # Ensures images router is mounted
    resp = client.get("/api/images/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data.get("service") == "images"
    assert data.get("status") == "healthy"


