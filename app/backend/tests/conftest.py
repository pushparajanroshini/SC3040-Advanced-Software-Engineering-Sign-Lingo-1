import os
import sys
from io import BytesIO
from typing import Callable, Dict, Any

import pytest
from fastapi.testclient import TestClient
from PIL import Image


# Ensure backend package is importable when running pytest from repo root
BACKEND_DIR = os.path.dirname(os.path.dirname(__file__))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

import main  # noqa: E402
import auth  # noqa: E402


@pytest.fixture(scope="session")
def app():
    return main.app


@pytest.fixture()
def client(app) -> TestClient:
    return TestClient(app)


@pytest.fixture()
def fake_user() -> Dict[str, Any]:
    return {
        "id": "user_123",
        "email": "user@example.com",
        "user_metadata": {"full_name": "Test User", "is_admin": True},
        "app_metadata": {},
        "created_at": "2023-11-14T12:00:00Z",
        "updated_at": "2023-11-14T13:00:00Z",
    }


@pytest.fixture()
def authed_client(app, fake_user) -> TestClient:
    # Use override functions that accept optional args to avoid signature issues
    def _override_get_current_user(_credentials=None):
        return fake_user

    def _override_get_current_user_optional(_credentials=None):
        return fake_user

    app.dependency_overrides[auth.get_current_user] = _override_get_current_user
    app.dependency_overrides[auth.get_current_user_optional] = _override_get_current_user_optional
    try:
        yield TestClient(app)
    finally:
        app.dependency_overrides.pop(auth.get_current_user, None)
        app.dependency_overrides.pop(auth.get_current_user_optional, None)


@pytest.fixture()
def png_bytes_factory() -> Callable[..., bytes]:
    def _make_png_bytes(size=(32, 32), color=(255, 0, 0, 255)) -> bytes:
        image = Image.new("RGBA", size, color)
        buf = BytesIO()
        image.save(buf, format="PNG")
        return buf.getvalue()

    return _make_png_bytes


@pytest.fixture()
def openai_completion_stub_factory():
    class Message:
        def __init__(self, content: Any):
            self.content = content

    class Choice:
        def __init__(self, content: Any):
            self.message = Message(content)

    class Completion:
        def __init__(self, content: Any):
            self.choices = [Choice(content)]

    class Chat:
        class Completions:
            def create(self, model: str, messages: Any):
                # Return a Completion with a content decided by the test
                # The test can monkeypatch this method or wrap the client
                return Completion("Your Sign Looks Like: A\nScore: 3 ⭐️\nFeedback: Great!")

        def __init__(self):
            self.completions = Chat.Completions()

    class OpenAIClientStub:
        def __init__(self):
            self.chat = Chat()

    def _factory(with_content: str | None = None):
        client = OpenAIClientStub()
        if with_content is not None:
            def _create(model: str, messages: Any):
                return Completion(with_content)

            client.chat.completions.create = _create  # type: ignore[attr-defined]
        return client

    return _factory


