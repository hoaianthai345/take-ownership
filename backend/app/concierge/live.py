import asyncio
import base64
import json
import struct
from contextlib import suppress
from threading import BoundedSemaphore
from time import monotonic

from anyio import CancelScope, move_on_after
from fastapi import HTTPException, WebSocket, WebSocketDisconnect
from starlette.concurrency import run_in_threadpool

from . import providers
from .catalog import GREETING, ProductMentions, instructions, read_catalog

SESSION_SECONDS = 300
FRAME_INTERVAL = 3
SAMPLE_RATE = 24_000
slots = BoundedSemaphore(2)


def decode_pcm(audio: str) -> bytes:
    pcm = base64.b64decode(audio, validate=True)
    if not pcm or len(pcm) % 2:
        raise ValueError("Expected PCM16")
    return pcm


def audible(pcm: bytes) -> bool:
    # About -38 dBFS; GPT-Live also streams PCM silence between spoken replies.
    power = sum(sample * sample for (sample,) in struct.iter_unpack("<h", pcm))
    return power >= 400**2 * (len(pcm) // 2)


def note(kind: str, content: str) -> dict:
    return {"type": f"session.{kind}.append", "content": content, "delegation_id": None}


class LiveRelay:
    def __init__(self, ws, connection, catalog):
        self.ws = ws
        self.connection = connection
        self.mentions = ProductMentions(catalog)
        self.last_assistant_start_ms = -1
        self.playback_end = 0.0
        self.audible_until = 0.0
        self.mic_active_until = 0.0
        self.frames = asyncio.Queue(maxsize=1)
        self.frame_busy = False
        self.next_frame = 0.0
        self.provider_closed = False

    async def user_speech(self):
        self.mentions.reset()
        if monotonic() < self.audible_until:
            self.playback_end = self.audible_until = 0.0
            await self.ws.send_json({"type": "interrupt"})

    async def from_live(self) -> str:
        async for event in self.connection:
            if event.type == "session.started":
                await self.ws.send_json({"type": "ready"})
                await self.connection.send(note("commentary", GREETING))
            elif event.type == "session.output_audio.delta":
                pcm = decode_pcm(event.delta)
                self.playback_end = max(monotonic(), self.playback_end) + len(pcm) / (2 * SAMPLE_RATE)
                if audible(pcm):
                    self.audible_until = self.playback_end + 0.12
                await self.ws.send_json({"type": "audio", "audio": event.delta})
            elif event.type == "session.output_transcript.delta":
                self.last_assistant_start_ms = getattr(event, "start_ms", -1)
                await self.ws.send_json({"type": "transcript", "role": "assistant", "delta": event.delta})
                if ids := self.mentions.add(event.delta):
                    await self.ws.send_json({"type": "products", "ids": ids})
            elif event.type == "session.input_transcript.delta":
                # A late transcript of the previous question must not cut off its answer.
                end_ms = getattr(event, "end_ms", None)
                if event.delta.strip() and (end_ms is None or end_ms > self.last_assistant_start_ms):
                    await self.user_speech()
                await self.ws.send_json({"type": "transcript", "role": "user", "delta": event.delta})
            elif event.type == "session.closed":
                self.provider_closed = True
                return event.reason
            elif event.type == "error":
                raise ConnectionError
        raise ConnectionError

    async def from_browser(self) -> str:
        while True:
            raw = await self.ws.receive()
            if raw["type"] == "websocket.disconnect":
                raise WebSocketDisconnect(raw["code"])
            try:
                message = json.loads(raw.get("text") or "")
                if not isinstance(message, dict):
                    raise ValueError
                kind = message.get("type")
                if kind == "stop":
                    return "stop"
                if kind == "audio":
                    audio = message["audio"]
                    pcm = decode_pcm(audio)
                    if audible(pcm):
                        now = monotonic()
                        if now >= self.mic_active_until:
                            await self.user_speech()
                        self.mic_active_until = now + len(pcm) / (2 * SAMPLE_RATE) + 0.2
                    await self.connection.send({"type": "session.input_audio.append", "audio": audio})
                elif kind == "context" and isinstance(message.get("text"), str):
                    await self.connection.send(note("thinking", message["text"][:1000]))
                elif kind == "frame" and isinstance(message.get("image"), str):
                    now = monotonic()
                    if not self.frame_busy and now >= self.next_frame:
                        self.frame_busy = True
                        self.next_frame = now + FRAME_INTERVAL
                        self.frames.put_nowait(message["image"])
                else:
                    raise ValueError
            except (ValueError, TypeError, KeyError):
                await self.ws.send_json({"type": "error", "message": "Dữ liệu cuộc gọi không hợp lệ"})

    async def read_frames(self):
        while True:
            image = await self.frames.get()
            try:
                seen, suggestion = await providers.see(image)
            except HTTPException as exc:
                await self.ws.send_json({"type": "error", "message": exc.detail["message"]})
            else:
                await self.connection.send(note("thinking", "Khách đang đưa lên camera: " + seen.description))
                spoken = seen.description
                if suggestion:
                    spoken += f" Mình có thể tham khảo {suggestion} ở cửa hàng."
                await self.connection.send(note("commentary", spoken))
                await self.ws.send_json({"type": "seen", **seen.model_dump()})
            finally:
                self.frame_busy = False

    async def run(self) -> str:
        tasks = [asyncio.create_task(fn()) for fn in (self.from_live, self.from_browser, self.read_frames)]
        try:
            done, _ = await asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)
            return next(iter(done)).result()
        finally:
            # ASGI may cancel the handler as soon as the browser disconnects.
            with CancelScope(shield=True):
                for task in tasks:
                    task.cancel()
                await asyncio.gather(*tasks, return_exceptions=True)
                if not self.provider_closed:
                    with move_on_after(1), suppress(Exception):
                        await self.connection.send({"type": "session.close"})


async def serve_live(ws: WebSocket):
    await ws.accept()
    if not providers.status()["voice"]:
        await ws.send_json({"type": "error", "message": "Trợ lý giọng nói chưa được cấu hình"})
        await ws.close()
        return
    if not slots.acquire(blocking=False):
        await ws.send_json({"type": "error", "message": "Trợ lý đang bận, mình thử lại sau nhé"})
        await ws.close()
        return
    try:
        deadline = asyncio.timeout(SESSION_SECONDS)
        try:
            async with deadline:
                catalog = await run_in_threadpool(read_catalog)
                voice = providers.setting("LIVE_VOICE", "marin")
                async with providers.connect_live() as connection:
                    await connection.send({"type": "session.start", "session": {
                        "model": providers.setting("OPENAI_LIVE_MODEL", "gpt-live-1.1"),
                        "instructions": instructions(catalog), "store": False,
                        "audio": {
                            "format": {"type": "audio/pcm", "rate": SAMPLE_RATE},
                            "output": {"voice": {"id": voice} if voice.startswith("voice_") else voice},
                        },
                    }})
                    reason = await LiveRelay(ws, connection, catalog).run()
        except WebSocketDisconnect:
            return
        except Exception as exc:
            if isinstance(exc, TimeoutError) and deadline.expired():
                reason = "time"
            else:
                await ws.send_json({"type": "error", "message": "Trợ lý giọng nói hiện chưa sẵn sàng"})
                reason = "error"
        await ws.send_json({"type": "closed", "reason": reason})
        await ws.close()
    except WebSocketDisconnect:
        pass
    finally:
        slots.release()
