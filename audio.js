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
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.16);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  coin() {
    this.init();
    this.playTone(880, 'square', 0.07, 0.11, 0);
    this.playTone(1174.66, 'square', 0.18, 0.11, 0.07);
  }

  fireball() {
    this.init();
    this.playTone(580, 'sawtooth', 0.08, 0.1, 0);
    this.playTone(260, 'sawtooth', 0.08, 0.1, 0.04);
  }

  stomp() {
    this.init();
    this.playTone(140, 'sawtooth', 0.12, 0.16, 0);
    this.playTone(80, 'square', 0.1, 0.14, 0.05);
  }

  powerup() {
    this.init();
    const notes = new Array(293.66, 349.23, 440, 587.33);
    notes.forEach((n, i) => this.playTone(n, 'square', 0.09, 0.12, i * 0.07));
  }

  hurt() {
    this.init();
    const notes = new Array(220, 185, 130.81);
    notes.forEach((n, i) => this.playTone(n, 'sawtooth', 0.13, 0.15, i * 0.09));
  }

  levelClear() {
    this.init();
    this.stopBGM();
    const notes = new Array(293.66, 349.23, 440, 523.25, 587.33, 659.25);
    notes.forEach((n, i) => this.playTone(n, 'square', 0.14, 0.13, i * 0.11));
  }

  // Linea di basso synth-thriller in Re minore stile sigla Dead-End Job
  startBGM() {
    this.init();
    this.stopBGM();
    if (this.muted) return;
    const bassLine = new Array(
      146.83, 146.83, 293.66, 146.83, 174.61, 174.61, 349.23, 174.61,
      130.81, 130.81, 261.63, 130.81, 116.54, 116.54, 220.00, 130.81
    );
    this.noteIndex = 0;
    this.bgmInterval = setInterval(() => {
      if (this.muted) return;
      const freq = bassLine[this.noteIndex % bassLine.length];
      this.playTone(freq, 'sawtooth', 0.13, 0.055);
      this.noteIndex++;
    }, 155);
  }

  stopBGM() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

const sound = new SoundEngine();
