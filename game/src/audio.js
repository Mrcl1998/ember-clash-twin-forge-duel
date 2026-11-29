// Synthesized sound effects — no audio files, everything is WebAudio oscillators.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
  }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }
  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || "square";
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  noise(dur, vol, low) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = low || 1200;
    const g = this.ctx.createGain();
    g.gain.value = vol || 0.2;
    src.connect(f).connect(g).connect(this.ctx.destination);
    src.start(t);
  }
  punch() { this.noise(0.09, 0.25, 900); this.tone(160, 0.08, "square", 0.14, 60); }
  kick() { this.noise(0.14, 0.3, 600); this.tone(110, 0.12, "sawtooth", 0.14, 45); }
  block() { this.tone(320, 0.06, "triangle", 0.12, 240); }
  special() { this.tone(220, 0.35, "sawtooth", 0.16, 880); this.noise(0.3, 0.18, 2400); }
  ko() { this.tone(440, 0.7, "sawtooth", 0.18, 55); this.noise(0.6, 0.3, 500); }
  round() { this.tone(523, 0.12, "square", 0.12); setTimeout(() => this.tone(784, 0.2, "square", 0.12), 130); }
  jump() { this.tone(300, 0.1, "sine", 0.07, 520); }
  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    const bass = [55, 55, 65.4, 49];
    let i = 0;
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      this.tone(bass[i % 4], 0.42, "triangle", 0.05);
      if (i % 2 === 0) this.tone(bass[i % 4] * 4, 0.1, "square", 0.02);
      i++;
    }, 430);
  }
}
