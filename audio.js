class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmInterval = null;
    this.noteIndex = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopBGM();
    return this.muted;
  }

  playTone(freq, type, duration, vol = 0.12, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  jump() {
    this.init();
    if (this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.15);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  coin() {
    this.init();
    this.playTone(987.77, 'square', 0.08, 0.12, 0);
    this.playTone(1318.51, 'square', 0.18, 0.12, 0.08);
  }

  fireball() {
    this.init();
    this.playTone(620, 'sawtooth', 0.09, 0.12, 0);
    this.playTone(280, 'sawtooth', 0.09, 0.12, 0.04);
  }

  stomp() {
    this.init();
    this.playTone(150, 'sawtooth', 0.12, 0.18, 0);
    this.playTone(75, 'square', 0.1, 0.16, 0.05);
  }

  powerup() {
    this.init();
    const notes = [329.63, 392.00, 493.88, 659.25];
    notes.forEach((n, i) => this.playTone(n, 'square', 0.08, 0.12, i * 0.07));
  }

  hurt() {
    this.init();
    const notes = [220, 185, 130.81, 98.00];
    notes.forEach((n, i) => this.playTone(n, 'sawtooth', 0.12, 0.16, i * 0.08));
  }

  levelClear() {
    this.init();
    this.stopBGM();
    const notes = [293.66, 369.99, 440, 587.33, 659.25, 880];
    notes.forEach((n, i) => this.playTone(n, 'square', 0.13, 0.14, i * 0.1));
  }

  startBGM() {
    this.init();
    this.stopBGM();
    if (this.muted) return;
    const bassLine = [
      146.83, 146.83, 293.66, 146.83, 174.61, 174.61, 349.23, 174.61,
      130.81, 130.81, 261.63, 130.81, 116.54, 116.54, 220.00, 130.81
    ];
    this.noteIndex = 0;
    this.bgmInterval = setInterval(() => {
      if (this.muted) return;
      const freq = bassLine[this.noteIndex % bassLine.length];
      this.playTone(freq, 'sawtooth', 0.13, 0.06);
      this.noteIndex++;
    }, 150);
  }

  stopBGM() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

const sound = new SoundEngine();

