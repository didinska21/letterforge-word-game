export class AudioEngine {
  constructor() { this.context = null; this.muted = false; }

  unlock() {
    if (this.context || typeof window === 'undefined' || !window.AudioContext) return;
    try { this.context = new AudioContext(); } catch { this.context = null; }
  }

  setMuted(value) { this.muted = value; }

  tone(frequency, duration, type = 'sine', volume = 0.04, slide = 0) {
    if (this.muted || !this.context) return;
    try {
      const now = this.context.currentTime;
      const oscillator = this.context.createOscillator(); const gain = this.context.createGain();
      oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, now); oscillator.frequency.linearRampToValueAtTime(frequency + slide, now + duration);
      gain.gain.setValueAtTime(0.001, now); gain.gain.exponentialRampToValueAtTime(volume, now + 0.015); gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      oscillator.connect(gain).connect(this.context.destination); oscillator.start(now); oscillator.stop(now + duration + 0.03);
    } catch { /* browser audio can be unavailable in a headless context */ }
  }

  click() { this.tone(460, 0.08, 'triangle', 0.025, 90); }
  tick() { this.tone(820, 0.05, 'sine', 0.012, -80); }
  forge() { this.tone(120, 0.35, 'triangle', 0.08, 220); this.tone(690, 0.22, 'square', 0.025, -230); }
  fizzle() { this.tone(110, 0.24, 'sawtooth', 0.035, -70); }
  fanfare() { [440, 554, 659, 880].forEach((frequency, index) => setTimeout(() => this.tone(frequency, 0.22, 'triangle', 0.035), index * 95)); }
}
