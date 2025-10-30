from io import BytesIO

from fastapi.testclient import TestClient

import asl_routes


def _multipart(image_bytes: bytes, fields: dict[str, str]):
    files = {
        "image": ("test.png", image_bytes, "image/png"),
    }
    data = fields
    return data, files


def test_asl_analyze_success_correct_letter(authed_client: TestClient, png_bytes_factory, openai_completion_stub_factory, monkeypatch):
    # OpenAI returns A with score 3
    client_stub = openai_completion_stub_factory("Your Sign Looks Like: A\nScore: 3 ⭐️\nFeedback: Great!")
    monkeypatch.setattr(asl_routes, "get_openai_client", lambda: client_stub)

    data, files = _multipart(
        png_bytes_factory(),
        {"letter_range": "A-N", "expected_letter": "A"},
    )
    resp = authed_client.post("/api/asl/analyze", data=data, files=files)
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is True
    assert body["is_correct"] is True
    assert body["analyzed_letter"] == "A"
    assert body["score"] == 3


def test_asl_analyze_success_incorrect_letter(authed_client: TestClient, png_bytes_factory, openai_completion_stub_factory, monkeypatch):
    client_stub = openai_completion_stub_factory("Your Sign Looks Like: B\nScore: 2 ⭐️\nFeedback: Try again")
    monkeypatch.setattr(asl_routes, "get_openai_client", lambda: client_stub)

    data, files = _multipart(
        png_bytes_factory(),
        {"letter_range": "A-N", "expected_letter": "A"},
    )
    resp = authed_client.post("/api/asl/analyze", data=data, files=files)
    assert resp.status_code == 200
    body = resp.json()
    assert body["is_correct"] is False
    assert body["analyzed_letter"] == "B"
    assert body["score"] == 2


def test_asl_analyze_not_identified(authed_client: TestClient, png_bytes_factory, openai_completion_stub_factory, monkeypatch):
    client_stub = openai_completion_stub_factory("Your Sign Looks Like: Not identified\nScore: 0 ⭐️\nFeedback: Letter not identified. Please try again.")
    monkeypatch.setattr(asl_routes, "get_openai_client", lambda: client_stub)

    data, files = _multipart(
        png_bytes_factory(),
        {"letter_range": "O-Z", "expected_letter": "O"},
    )
    resp = authed_client.post("/api/asl/analyze", data=data, files=files)
    assert resp.status_code == 200
    body = resp.json()
    assert body["is_correct"] is False
    assert body["analyzed_letter"] is None or body["analyzed_letter"] == None  # noqa: E711
    assert body["score"] == 0


def test_asl_analyze_invalid_letter_range(authed_client: TestClient, png_bytes_factory, openai_completion_stub_factory, monkeypatch):
    monkeypatch.setattr(asl_routes, "get_openai_client", lambda: openai_completion_stub_factory())
    data, files = _multipart(
        png_bytes_factory(),
        {"letter_range": "A-Z", "expected_letter": "A"},
    )
    resp = authed_client.post("/api/asl/analyze", data=data, files=files)
    assert resp.status_code == 400


def test_asl_analyze_expected_letter_length_invalid(authed_client: TestClient, png_bytes_factory, openai_completion_stub_factory, monkeypatch):
    monkeypatch.setattr(asl_routes, "get_openai_client", lambda: openai_completion_stub_factory())
    data, files = _multipart(
        png_bytes_factory(),
        {"letter_range": "A-N", "expected_letter": "AB"},
    )
    resp = authed_client.post("/api/asl/analyze", data=data, files=files)
    assert resp.status_code == 400


def test_asl_analyze_expected_letter_out_of_range(authed_client: TestClient, png_bytes_factory, openai_completion_stub_factory, monkeypatch):
    monkeypatch.setattr(asl_routes, "get_openai_client", lambda: openai_completion_stub_factory())
    data, files = _multipart(
        png_bytes_factory(),
        {"letter_range": "A-N", "expected_letter": "Z"},
    )
    resp = authed_client.post("/api/asl/analyze", data=data, files=files)
    assert resp.status_code == 400


def test_asl_analyze_non_image_rejected(authed_client: TestClient):
    files = {
        "image": ("note.txt", b"hello", "text/plain"),
    }
    data = {"letter_range": "A-N", "expected_letter": "A"}
    resp = authed_client.post("/api/asl/analyze", data=data, files=files)
    assert resp.status_code == 400


def test_asl_analyze_invalid_image_bytes(authed_client: TestClient, openai_completion_stub_factory, monkeypatch):
    monkeypatch.setattr(asl_routes, "get_openai_client", lambda: openai_completion_stub_factory())
    files = {
        "image": ("broken.png", b"not-a-png", "image/png"),
    }
    data = {"letter_range": "A-N", "expected_letter": "A"}
    resp = authed_client.post("/api/asl/analyze", data=data, files=files)
    assert resp.status_code == 400


def test_asl_analyze_openai_error_returns_500(authed_client: TestClient, png_bytes_factory, monkeypatch):
    class BadClient:
        class Chat:
            class Completions:
                def create(self, *args, **kwargs):
                    raise RuntimeError("API down")

            def __init__(self):
                self.completions = BadClient.Chat.Completions()

        def __init__(self):
            self.chat = BadClient.Chat()

    monkeypatch.setattr(asl_routes, "get_openai_client", lambda: BadClient())
    data, files = _multipart(
        png_bytes_factory(),
        {"letter_range": "A-N", "expected_letter": "A"},
    )
    resp = authed_client.post("/api/asl/analyze", data=data, files=files)
    assert resp.status_code == 500


def test_asl_test_endpoint_echoes_form(authed_client: TestClient):
    data = {"foo": "bar", "letter_range": "A-N", "expected_letter": "A"}
    resp = authed_client.post("/api/asl/test", data=data)
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is True
    assert body["form_data"]["foo"] == "bar"
    assert "user_id" in body


def test_asl_health_ok(authed_client: TestClient, openai_completion_stub_factory, monkeypatch):
    monkeypatch.setattr(asl_routes, "get_openai_client", lambda: openai_completion_stub_factory())
    resp = authed_client.get("/api/asl/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["service"] == "ASL Analysis"
    assert body["api_configured"] in (True, False)


def test_asl_health_unavailable_returns_503(authed_client: TestClient, monkeypatch):
    def bad_client():
        raise RuntimeError("no api key")

    monkeypatch.setattr(asl_routes, "get_openai_client", bad_client)
    resp = authed_client.get("/api/asl/health")
    assert resp.status_code == 503


