import asyncio
import base64
from contextlib import asynccontextmanager
from types import SimpleNamespace

import pytest
from starlette.websockets import WebSocketDisconnect

from backend.app.concierge import live, providers

PATH = "/api/concierge/live"
# One tenth of a second of mono, little-endian PCM16.
SPEECH = base64.b64encode(b"\x00\x10" * 2400).decode()
SILENCE = base64.b64encode(bytes(4800)).decode()
IMAGE = "data:image/jpeg;base64,/9j/2Q=="


class LiveConnection:
    def __init__(self):
        self.events = asyncio.Queue()
        self.sent = []
        self.exited = False
        self.time_ms = 0

    def emit(self, kind, **fields):
        if kind in {"session.input_transcript.delta", "session.output_transcript.delta"}:
            fields.setdefault("start_ms", self.time_ms)
            self.time_ms += 100
            fields.setdefault("end_ms", self.time_ms)
        self.events.put_nowait(SimpleNamespace(type=kind, **fields))

    async def send(self, message):
        self.sent.append(message)
        if message["type"] == "session.start":
            self.emit("session.started")
        elif message["type"] == "session.input_audio.append":
            self.emit("session.input_transcript.delta", delta="Dạ")
        elif message["type"] == "session.thinking.append" and message["content"] == "ping":
            self.emit("session.output_transcript.delta", delta="pong")

    async def __aiter__(self):
        while True:
            yield await self.events.get()


@pytest.fixture
def connections(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "configured")
    for name in ("OPENAI_LIVE_MODEL", "LIVE_VOICE"):
        monkeypatch.delenv(name, raising=False)
    opened = []

    @asynccontextmanager
    async def connect():
        conn = LiveConnection()
        opened.append(conn)
        try:
            yield conn
        finally:
            conn.exited = True

    monkeypatch.setattr(providers, "connect_live", connect)
    return opened


def emit(client, conn, kind, **fields):
    client.portal.call(lambda: conn.emit(kind, **fields))


def test_start_instructions_use_live_product_data(client, connections, monkeypatch):
    catalog = client.get("/api/products").json()
    changed = {**catalog[0], "name": "Laptop vừa cập nhật", "price": 1234567, "battery": 77}
    assert client.put("/api/products/" + changed["id"], json=changed).status_code == 200
    monkeypatch.setenv("LIVE_VOICE", "voice_shop")
    monkeypatch.setenv("OPENAI_LIVE_MODEL", "live-for-test")
    with client.websocket_connect(PATH) as ws:
        assert ws.receive_json() == {"type": "ready"}
        conn = connections[-1]
        session = conn.sent[0]["session"]
        assert session["model"] == "live-for-test" and session["store"] is False
        assert session["audio"] == {"format": {"type": "audio/pcm", "rate": 24000},
                                    "output": {"voice": {"id": "voice_shop"}}}
        prompt = session["instructions"]
        assert "Ngân" in prompt and "500000" in prompt and "30000" in prompt
        meta = client.get("/api/meta").json()
        grades = {g["code"]: g["name"] for g in meta["grades"]}
        for item in [changed, *catalog[1:]]:
            line = next(line for line in prompt.splitlines() if item["name"] in line)
            assert str(item["price"]) in line and grades[item["grade"]] in line
            assert ("không áp dụng" if item["battery"] is None else f'{item["battery"]}%') in line
            assert f'tồn kho {item["stock"]}' in line
        assert catalog[0]["name"] not in prompt
        assert any(m["type"] == "session.commentary.append" for m in conn.sent)


def test_relay_audio_context_and_stop(client, connections):
    with client.websocket_connect(PATH) as ws:
        assert ws.receive_json() == {"type": "ready"}
        conn = connections[-1]
        assert conn.sent[0]["session"]["model"] == "gpt-live-1.1"
        assert isinstance(conn.sent[0]["session"]["audio"]["output"]["voice"], str)
        ws.send_json({"type": "context", "text": "Khách đang xem MacBook Air M1"})
        ws.send_json({"type": "audio", "audio": SPEECH})
        assert ws.receive_json() == {"type": "transcript", "role": "user", "delta": "Dạ"}
        assert {"type": "session.thinking.append", "content": "Khách đang xem MacBook Air M1",
                "delegation_id": None} in conn.sent
        assert {"type": "session.input_audio.append", "audio": SPEECH} in conn.sent
        emit(client, conn, "session.output_audio.delta", delta=SPEECH)
        assert ws.receive_json() == {"type": "audio", "audio": SPEECH}
        ws.send_json({"type": "stop"})
        assert ws.receive_json() == {"type": "closed", "reason": "stop"}
        assert conn.sent[-1] == {"type": "session.close"} and conn.exited


def test_mentions_across_deltas_once_per_turn(client, connections):
    products = client.get("/api/products").json()
    aliases = ["macbook", "THINKPAD", "XPS", "iPhone 13", "Pixel", "Fairphone", "iPad",
               "Galaxy Tab", "sạc", "AirPods"]
    expected = [next(p["id"] for p in products if alias.casefold() in p["name"].casefold())
                for alias in aliases]
    with client.websocket_connect(PATH) as ws:
        assert ws.receive_json() == {"type": "ready"}
        conn = connections[-1]

        def assistant(delta):
            emit(client, conn, "session.output_transcript.delta", delta=delta)
            assert ws.receive_json() == {"type": "transcript", "role": "assistant", "delta": delta}

        assistant("Có Mac")
        assistant("Book, " + ", ".join(aliases[1:]))
        assert ws.receive_json() == {"type": "products", "ids": expected}
        assistant(" và MacBook.")
        emit(client, conn, "session.input_transcript.delta", delta="Máy nào nhẹ?")
        assert ws.receive_json()["role"] == "user"
        assistant("MacBook Air M1.")
        assert ws.receive_json() == {"type": "products", "ids": expected[:1]}
        emit(client, conn, "session.closed", reason="remote_hangup")
        assert ws.receive_json() == {"type": "closed", "reason": "remote_hangup"}


@pytest.mark.parametrize("signal", ["mic", "transcript"])
def test_barge_in_only_when_there_is_speech_to_flush(client, connections, signal):
    with client.websocket_connect(PATH) as ws:
        assert ws.receive_json()["type"] == "ready"
        conn = connections[-1]
        emit(client, conn, "session.output_audio.delta", delta=SILENCE)
        assert ws.receive_json()["type"] == "audio"
        emit(client, conn, "session.input_transcript.delta", delta="Chào")
        assert ws.receive_json()["type"] == "transcript"
        emit(client, conn, "session.output_audio.delta", delta=SPEECH)
        assert ws.receive_json()["audio"] == SPEECH
        if signal == "mic":
            ws.send_json({"type": "audio", "audio": SPEECH})
        else:
            emit(client, conn, "session.input_transcript.delta", delta="Khoan")
        assert ws.receive_json() == {"type": "interrupt"}
        assert ws.receive_json()["role"] == "user"


def test_camera_note_seen_and_frame_interval(client, connections, monkeypatch):
    times = [10.0]
    calls = []
    monkeypatch.setattr(live, "monotonic", lambda: times[0])

    async def see(image):
        calls.append(image)
        return providers.Observation(description="Vỏ máy hơi trầy.", product_ids=["d01"]), "MacBook Air M1"

    monkeypatch.setattr(providers, "see", see)
    with client.websocket_connect(PATH) as ws:
        assert ws.receive_json()["type"] == "ready"
        conn = connections[-1]
        for now, accepted in [(10, True), (12.99, False), (13, True)]:
            times[0] = now
            ws.send_json({"type": "frame", "image": IMAGE})
            if accepted:
                assert ws.receive_json() == {"type": "seen", "description": "Vỏ máy hơi trầy.",
                                             "product_ids": ["d01"]}
            ws.send_json({"type": "context", "text": "ping"})
            assert ws.receive_json()["delta"] == "pong"
        assert calls == [IMAGE, IMAGE]
        assert conn.sent.count({"type": "session.thinking.append", "delegation_id": None,
                                "content": "Khách đang đưa lên camera: Vỏ máy hơi trầy."}) == 2


def test_vision_in_flight_does_not_block_audio_or_stop(client, connections, monkeypatch):
    started = asyncio.Event()
    cancelled = []

    async def slow_vision(image):
        started.set()
        try:
            await asyncio.Future()
        finally:
            cancelled.append(image)

    monkeypatch.setattr(providers, "see", slow_vision)
    with client.websocket_connect(PATH) as ws:
        assert ws.receive_json()["type"] == "ready"
        ws.send_json({"type": "frame", "image": IMAGE})
        client.portal.call(asyncio.wait_for, started.wait(), 2)
        ws.send_json({"type": "audio", "audio": SPEECH})
        assert ws.receive_json()["role"] == "user"
        ws.send_json({"type": "stop"})
        assert ws.receive_json() == {"type": "closed", "reason": "stop"}
        assert cancelled == [IMAGE]


def test_oversize_ws_frame_does_not_end_voice_session(client, connections):
    with client.websocket_connect(PATH) as ws:
        assert ws.receive_json()["type"] == "ready"
        ws.send_json({"type": "frame", "image": "x" * (providers.MAX_IMAGE_SIZE + 1)})
        error = ws.receive_json()
        assert error["type"] == "error" and "1,5 MB" in error["message"]
        ws.send_json({"type": "audio", "audio": SPEECH})
        assert ws.receive_json()["role"] == "user"


def test_late_user_transcript_does_not_interrupt_or_repeat_product(client, connections):
    with client.websocket_connect(PATH) as ws:
        assert ws.receive_json()["type"] == "ready"
        conn = connections[-1]
        emit(client, conn, "session.output_transcript.delta", delta="MacBook", start_ms=1000, end_ms=1500)
        assert ws.receive_json()["role"] == "assistant"
        assert ws.receive_json()["type"] == "products"
        emit(client, conn, "session.output_audio.delta", delta=SPEECH)
        assert ws.receive_json()["type"] == "audio"
        emit(client, conn, "session.input_transcript.delta", delta="Máy nào?", start_ms=0, end_ms=900)
        assert ws.receive_json()["role"] == "user"
        emit(client, conn, "session.output_transcript.delta", delta=" Air M1, chiếc MacBook này nhẹ.")
        assert ws.receive_json()["role"] == "assistant"
        emit(client, conn, "session.closed", reason="remote_hangup")
        assert ws.receive_json()["type"] == "closed"


def test_session_limit_and_slot_returned_on_disconnect(client, connections):
    with client.websocket_connect(PATH) as one:
        assert one.receive_json()["type"] == "ready"
        with client.websocket_connect(PATH) as two:
            assert two.receive_json()["type"] == "ready"
            with client.websocket_connect(PATH) as three:
                assert three.receive_json()["type"] == "error"
                with pytest.raises(WebSocketDisconnect):
                    three.receive_json()
            assert len(connections) == 2
        with client.websocket_connect(PATH) as replacement:
            assert replacement.receive_json()["type"] == "ready"
        assert len(connections) == 3


def test_absolute_session_timeout(client, connections, monkeypatch):
    assert live.SESSION_SECONDS == 5 * 60
    monkeypatch.setattr(live, "SESSION_SECONDS", 0.2)
    with client.websocket_connect(PATH) as ws:
        assert ws.receive_json()["type"] == "ready"
        assert ws.receive_json() == {"type": "closed", "reason": "time"}
        with pytest.raises(WebSocketDisconnect):
            ws.receive_json()
        assert connections[-1].exited
        assert connections[-1].sent[-1] == {"type": "session.close"}


def test_provider_error_is_sanitized(client, connections):
    with client.websocket_connect(PATH) as ws:
        assert ws.receive_json()["type"] == "ready"
        emit(client, connections[-1], "error", error=SimpleNamespace(message="private upstream data"))
        error = ws.receive_json()
        assert error["type"] == "error" and "private upstream data" not in error["message"]
        assert ws.receive_json() == {"type": "closed", "reason": "error"}


def test_offline_live_connection_reports_error_and_returns_slot(client, connections, monkeypatch):
    @asynccontextmanager
    async def offline():
        raise TimeoutError("private upstream data")
        yield

    with monkeypatch.context() as patch:
        patch.setattr(providers, "connect_live", offline)
        for _ in range(3):
            with client.websocket_connect(PATH) as ws:
                error = ws.receive_json()
                assert error["type"] == "error" and "private upstream data" not in error["message"]
                assert ws.receive_json() == {"type": "closed", "reason": "error"}
    with client.websocket_connect(PATH) as ws:
        assert ws.receive_json()["type"] == "ready"
