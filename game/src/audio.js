// Tiny synthesized sound effects (WebAudio, no files): a plip for planting,
// a splashy noise burst for watering, a happy arpeggio for harvest, and a
// soft chime when the day ends.

export class SoundBank {
  constructor() {
    this.ctx = null;
  }

  ensure() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  tone(freq, when, dur, type = 'sine', vol = 0.12) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + dur + 0.05);
  }

  plant() {
    this.tone(320, 0, 0.12, 'triangle');
    this.tone(520, 0.07, 0.14, 'triangle');
  }

  water() {
    const ctx = this.ensure();
    if (!ctx) return;
    const len = 0.5;
    const buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1200;
    const gain = ctx.createGain();
    gain.gain.value = 0.15;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  harvest() {
    this.tone(523, 0, 0.12, 'sine');
    this.tone(659, 0.09, 0.12, 'sine');
    this.tone(784, 0.18, 0.2, 'sine');
  }

  coin() {
    this.tone(988, 0, 0.1, 'square', 0.06);
    this.tone(1319, 0.08, 0.16, 'square', 0.06);
  }

  endDay() {
    this.tone(392, 0, 0.2, 'sine');
    this.tone(330, 0.15, 0.25, 'sine');
    this.tone(262, 0.3, 0.35, 'sine');
  }
}
