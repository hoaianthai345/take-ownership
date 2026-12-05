import json
from contextlib import asynccontextmanager
from types import SimpleNamespace

import httpx
import pytest
from starlette.websockets import WebSocketDisconnect

from backend.app.concierge import providers

BASE = "/api/concierge"
IMAGE = "data:image/jpeg;base64,/9j/2Q=="


@pytest.fixture(autouse=True)
def no_credentials(monkeypatch):
    for name in ("OPENAI_API_KEY", "ANAM_API_KEY", "ANAM_AVATAR_ID", "ANAM_AVATAR_MODEL",
                 "OPENAI_VISION_MODEL"):
        monkeypatch.delenv(name, raising=False)


def test_status_flags_are_independent(client, monkeypatch):
    def flags():
        return client.get(BASE + "/status").json()

    assert flags() == {"voice": False, "vision": False, "avatar": False}
    monkeypatch.setenv("ANAM_API_KEY", "configured")
    assert not flags()["avatar"]
    monkeypatch.setenv("ANAM_AVATAR_ID", "avatar-for-test")
    assert flags() == {"voice": False, "vision": False, "avatar": True}
    monkeypatch.setenv("OPENAI_API_KEY", "configured")
    assert flags() == {"voice": True, "vision": True, "avatar": True}
    monkeypatch.delenv("ANAM_API_KEY")
    assert not flags()["avatar"]


def test_unconfigured_services(client):
    for path, body in [("/avatar", {}), ("/see", {"image": IMAGE})]:
        response = client.post(BASE + path, json=body)
        assert response.status_code == 503
        assert response.json()["detail"]["message"]
    with client.websocket_connect(BASE + "/live") as ws:
        assert ws.receive_json() == {"type": "error", "message": "Trợ lý giọng nói chưa được cấu hình"}
        with pytest.raises(WebSocketDisconnect):
            ws.receive_json()
    assert client.get("/api/products").status_code == 200


def anam_http(monkeypatch, respond):
    monkeypatch.setenv("ANAM_API_KEY", "configured")
    monkeypatch.setenv("ANAM_AVATAR_ID", "avatar-for-test")
    factory = httpx.AsyncClient
    monkeypatch.setattr(providers.httpx, "AsyncClient", lambda **kw: factory(
        transport=httpx.MockTransport(respond), **kw,
    ))


def test_avatar_passthrough(client, monkeypatch):
    def respond(request):
        assert request.method == "POST"
        assert str(request.url) == "https://api.anam.ai/v1/auth/session-token"
        assert request.headers["Authorization"].split()[0] == "Bearer"
        assert json.loads(request.content) == {"personaConfig": {
            "avatarId": "avatar-for-test", "avatarModel": "cara-4.1-express",
            "enableAudioPassthrough": True,
        }}
        return httpx.Response(200, json={"sessionToken": "browser-session"})

    anam_http(monkeypatch, respond)
    assert client.post(BASE + "/avatar").json() == {"session_token": "browser-session"}


@pytest.mark.parametrize("code,body", [(403, {"detail": "private upstream data"}), (200, {})])
def test_avatar_provider_failure(client, monkeypatch, code, body):
    anam_http(monkeypatch, lambda _: httpx.Response(code, json=body))
    response = client.post(BASE + "/avatar")
    assert response.status_code == 503
    assert response.json()["detail"]["message"]
    assert "private upstream data" not in response.text


@pytest.mark.parametrize("extra", [1, 50_000])
def test_see_caps_image_and_request_body(client, extra):
    response = client.post(BASE + "/see", json={"image": "x" * (providers.MAX_IMAGE_SIZE + extra)})
    assert response.status_code == 413


@pytest.mark.parametrize("image", ["https://example.invalid/image", "data:image/jpeg;base64,%!", ""])
def test_see_requires_a_base64_image(client, image):
    assert client.post(BASE + "/see", json={"image": image}).status_code == 422


@pytest.mark.parametrize("malformed", [False, True])
def test_see_uses_current_catalog_and_validates_model_output(client, monkeypatch, malformed):
    product = client.get("/api/products").json()[0]
    product["name"] = "Framework Laptop 13"
    new_id = client.post("/api/products", json=product).json()["id"]
    description = "Em thấy một chiếc laptop, mép vỏ hơi trầy."
    monkeypatch.setenv("OPENAI_API_KEY", "configured")
    monkeypatch.setenv("OPENAI_VISION_MODEL", "vision-for-test")

    async def create(**kw):
        assert kw["model"] == "vision-for-test"
        prompt, frame = kw["messages"]
        assert new_id in prompt["content"] and product["name"] in prompt["content"]
        assert frame["content"][0]["image_url"]["url"] == IMAGE
        content = " " if malformed else json.dumps({
            "description": description, "product_ids": [new_id, "missing-id", new_id],
        })
        return SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content=content))])

    @asynccontextmanager
    async def fake_client():
        yield SimpleNamespace(chat=SimpleNamespace(completions=SimpleNamespace(create=create)))

    monkeypatch.setattr(providers, "openai_client", fake_client)
    response = client.post(BASE + "/see", json={"image": IMAGE})
    if malformed:
        assert response.status_code == 503
        assert response.json()["detail"]["message"]
    else:
        assert response.status_code == 200
        assert response.json() == {"description": description, "product_ids": [new_id]}
