// The call's audio, on the audio thread: microphone out in 40 ms PCM16 chunks, PCM16 in to the
// speaker. Playback starts once 350 ms are queued and fades over 5 ms where it starts or stops, so
// network bursts do not crackle (as PlaybackBuffer in backend/sundew/voice/audio_io.py).
const CHUNK = 960,
  PREBUFFER = 8400,
  MAX_WAIT = 9600,
  FADE = 120;

class CallProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.mic = new Int16Array(CHUNK);
    this.at = 0;
    this.queue = [];
    this.queued = 0;
    this.offset = 0;
    this.primed = false;
    this.gain = 0;
    this.last = 0; // where a fade to silence starts
    this.port.onmessage = ({ data }) => {
      if (data === "clear") {
        this.queue = [];
        this.queued = this.offset = 0;
        this.primed = false;
        return;
      }
      this.queue.push(new Int16Array(data));
      this.queued += this.queue.at(-1).length;
    };
  }

  process(inputs, outputs) {
    const input = inputs[0][0],
      out = outputs[0][0];
    if (input)
      for (const s of input) {
        const v = Math.max(-1, Math.min(1, s));
        this.mic[this.at++] = v < 0 ? v * 32768 : v * 32767;
        if (this.at === CHUNK) {
          const full = this.mic.buffer;
          this.port.postMessage(full, [full]);
          this.mic = new Int16Array(CHUNK);
          this.at = 0;
        }
      }
    if (!this.primed && this.queued >= PREBUFFER) this.primed = true;
    // A short last piece must still play: after 400 ms, stop waiting.
    if (!this.primed && this.queued) {
      this.idle = (this.idle ?? 0) + out.length;
      if (this.idle > MAX_WAIT) this.primed = true;
    } else this.idle = 0;
    for (let i = 0; i < out.length; i++) {
      if (!this.primed || !this.queue.length) {
        this.gain = 0;
        this.last = Math.abs(this.last) < 1e-4 ? 0 : this.last * 0.96;
        out[i] = this.last;
        continue;
      }
      this.gain = Math.min(1, this.gain + 1 / FADE);
      this.last = out[i] = (this.queue[0][this.offset++] / 32768) * this.gain;
      this.queued--;
      if (this.offset === this.queue[0].length) {
        this.queue.shift();
        this.offset = 0;
      }
      if (!this.queue.length) this.primed = false;
    }
    return true;
  }
}
registerProcessor("call-processor", CallProcessor);
