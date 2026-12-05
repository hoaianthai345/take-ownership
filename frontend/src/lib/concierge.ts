// The AI advisor call, after Sundew's live-test call (same author): the customer's microphone
// goes in 40 ms PCM16 chunks at 24 kHz to our backend, which relays GPT-Live. The reply audio
// goes to the Anam avatar (audio passthrough, so the face lip-syncs that exact voice) or, until
// the avatar is up, to the speaker through the same audio worklet. The customer's camera stays
// in the browser; only a frame they choose to show is sent, as one JPEG.
import { AnamEvent, createClient, type AgentAudioInputStream, type AnamClient } from "@anam-ai/js-sdk";
import workletUrl from "./callProcessor.worklet.js?url";

const RATE = 24_000;
const TURN_GAP_MS = 400;
const AVATAR_TIMEOUT_MS = 12_000;

export interface ConciergeEvents {
  onStatus(s: "connecting" | "live" | "ended"): void;
  onTranscript(role: "user" | "assistant", delta: string): void;
  onProducts(ids: string[]): void;
  onSeen(description: string, ids: string[]): void;
  onSpeaking(speaking: boolean): void;
  onAvatar(state: "off" | "loading" | "on"): void;
  onError(message: string): void;
}

const toB64 = (buf: ArrayBuffer) => {
  const bytes = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = (b64: string) => {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out.buffer;
};

class AnamFace {
  private turnEnd?: ReturnType<typeof setTimeout>;
  private constructor(private client: AnamClient, private voice: AgentAudioInputStream) {}

  static async open(token: string, videoId: string, audio: HTMLAudioElement) {
    const client = createClient(token, { disableInputAudio: true });
    client.addListener(AnamEvent.AUDIO_STREAM_STARTED, (stream: MediaStream) => {
      audio.srcObject = stream;
      void audio.play().catch(() => {});
    });
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        client.streamToVideoElement(videoId),
        new Promise((_, no) => { timer = setTimeout(() => no(new Error("avatar timeout")), AVATAR_TIMEOUT_MS); }),
      ]);
    } catch (e) {
      void client.stopStreaming().catch(() => {});
      throw e;
    } finally {
      clearTimeout(timer);
    }
    const voice = client.createAgentAudioInputStream({ encoding: "pcm_s16le", sampleRate: RATE, channels: 1 });
    return new AnamFace(client, voice);
  }

  send(pcm: ArrayBuffer) {
    this.voice.sendAudioChunk(pcm);
    clearTimeout(this.turnEnd);
    this.turnEnd = setTimeout(() => this.voice.endSequence(), TURN_GAP_MS);
  }
  clear() {
    clearTimeout(this.turnEnd);
    this.client.interruptPersona();
    this.voice.endSequence();
  }
  close() {
    clearTimeout(this.turnEnd);
    void this.client.stopStreaming().catch(() => {});
  }
}

export class ConciergeSession {
  private ws?: WebSocket;
  private ctx?: AudioContext;
  private node?: AudioWorkletNode;
  private mic?: MediaStream;
  private face?: AnamFace;
  private speakingTimer?: ReturnType<typeof setTimeout>;
  private stopped = false;

  constructor(private ev: ConciergeEvents) {}

  async start(opts: { videoId: string; audio: HTMLAudioElement; avatar: boolean }) {
    this.ev.onStatus("connecting");
    this.mic = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
    });
    const ctx = (this.ctx = new AudioContext({ sampleRate: RATE }));
    await ctx.audioWorklet.addModule(workletUrl);
    const node = (this.node = new AudioWorkletNode(ctx, "call-processor"));
    ctx.createMediaStreamSource(this.mic).connect(node);
    node.connect(ctx.destination);

    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const ws = (this.ws = new WebSocket(`${proto}//${location.host}/api/concierge/live`));
    node.port.onmessage = ({ data }) => {
      if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: "audio", audio: toB64(data) }));
    };
    ws.onmessage = (e) => this.handle(JSON.parse(e.data));
    ws.onclose = () => { if (!this.stopped) this.ev.onStatus("ended"); this.cleanup(); };
    ws.onerror = () => this.ev.onError("The connection to the advisor dropped.");

    if (opts.avatar) {
      this.ev.onAvatar("loading");
      fetch("/api/concierge/avatar", { method: "POST" })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error("no avatar"))))
        .then(({ session_token }) => AnamFace.open(session_token, opts.videoId, opts.audio))
        .then((face) => {
          if (this.stopped) return face.close();
          this.face = face;
          this.node?.port.postMessage("clear"); // the face speaks from here on
          this.ev.onAvatar("on");
        })
        .catch(() => this.ev.onAvatar("off"));
    }
  }

  private handle(m: { type: string; [k: string]: unknown }) {
    switch (m.type) {
      case "ready":
        this.ev.onStatus("live");
        break;
      case "audio": {
        const pcm = fromB64(m.audio as string);
        if (this.face) this.face.send(pcm);
        else this.node?.port.postMessage(pcm, [pcm]);
        this.ev.onSpeaking(true);
        clearTimeout(this.speakingTimer);
        this.speakingTimer = setTimeout(() => this.ev.onSpeaking(false), 700);
        break;
      }
      case "interrupt":
        this.face?.clear();
        this.node?.port.postMessage("clear");
        this.ev.onSpeaking(false);
        break;
      case "transcript":
        this.ev.onTranscript(m.role as "user" | "assistant", m.delta as string);
        break;
      case "products":
        this.ev.onProducts(m.ids as string[]);
        break;
      case "seen":
        this.ev.onSeen(m.description as string, (m.product_ids as string[]) ?? []);
        break;
      case "error":
        this.ev.onError(m.message as string);
        break;
      case "closed":
        this.ev.onStatus("ended");
        break;
    }
  }

  showFrame(dataUrl: string) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify({ type: "frame", image: dataUrl }));
  }

  context(text: string) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify({ type: "context", text }));
  }

  stop() {
    this.stopped = true;
    try { this.ws?.send(JSON.stringify({ type: "stop" })); } catch { /* closing */ }
    this.ws?.close();
    this.cleanup();
    this.ev.onStatus("ended");
  }

  private cleanup() {
    clearTimeout(this.speakingTimer);
    this.face?.close();
    this.face = undefined;
    this.mic?.getTracks().forEach((t) => t.stop());
    void this.ctx?.close().catch(() => {});
    this.ctx = undefined;
  }
}

// One JPEG of what the customer holds up, at most 768 px wide.
export function grabFrame(video: HTMLVideoElement): string | null {
  if (!video.videoWidth) return null;
  const scale = Math.min(1, 768 / video.videoWidth);
  const c = document.createElement("canvas");
  c.width = Math.round(video.videoWidth * scale);
  c.height = Math.round(video.videoHeight * scale);
  c.getContext("2d")!.drawImage(video, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.75);
}
