// Procedural 3D-feel tactile Web Audio synthesizer

class EscapeSfx {
  private ctx: AudioContext | null = null;
  public muted = false;

  public unlock(): void {
    if (!this.ctx && typeof window !== 'undefined') {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private tone(f0: number, f1: number, dur: number, type: OscillatorType, gain = 0.12, delay = 0): void {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, now);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  private noise(dur: number, filterFreq: number, gain = 0.14): void {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const sr = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, Math.floor(sr * dur), sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    const now = this.ctx.currentTime;
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.ctx.destination);
    src.start(now);
  }

  public playStep(): void {
    this.noise(0.06, 260, 0.06);
    this.tone(95, 55, 0.06, 'sine', 0.05);
  }

  public playGuardStep(closeness01: number): void {
    const vol = Math.max(0.02, Math.min(0.18, closeness01 * 0.18));
    this.tone(110, 48, 0.12, 'triangle', vol);
    this.noise(0.07, 180, vol * 0.7);
  }

  public playDig(layer: number, toolLevel: number, isCrit = false): void {
    if (toolLevel >= 4) {
      // Laser drill whir + impact
      this.tone(420, 880, 0.14, 'sawtooth', 0.09);
      this.noise(0.12, 900, 0.1);
    } else if (layer >= 2) {
      // Metallic rock clank
      this.tone(680, 220, 0.12, 'triangle', 0.14);
      this.noise(0.1, 1400, 0.12);
    } else {
      // Earthy crunch
      this.noise(0.13, 450, 0.16);
      this.tone(150, 62, 0.11, 'sine', 0.12);
    }
    if (isCrit) {
      this.tone(587.33, 880, 0.15, 'triangle', 0.16, 0.03);
      this.tone(880, 1174.66, 0.18, 'triangle', 0.14, 0.09);
    }
  }

  public playRug(): void {
    this.noise(0.18, 600, 0.11);
    this.tone(240, 140, 0.14, 'triangle', 0.08);
  }

  public playCoin(): void {
    this.tone(987.77, 987.77, 0.07, 'sine', 0.12, 0);
    this.tone(1318.5, 1318.5, 0.15, 'sine', 0.12, 0.06);
  }

  public playTreasure(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, f, 0.14, 'triangle', 0.14, i * 0.065);
    });
  }

  public playUpgrade(): void {
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, f * 1.03, 0.15, 'triangle', 0.15, i * 0.06);
    });
  }

  public playAlarm(): void {
    this.tone(720, 520, 0.22, 'sawtooth', 0.16, 0);
    this.tone(520, 720, 0.22, 'sawtooth', 0.16, 0.22);
  }

  public playError(): void {
    this.tone(200, 130, 0.16, 'sawtooth', 0.11);
  }

  public playCabinChimeAndTakeoff(): void {
    // Classic friendly airplane "Ding-Dong!" cabin bell
    this.tone(880, 880, 0.24, 'sine', 0.14, 0.05);
    this.tone(659.25, 659.25, 0.36, 'sine', 0.14, 0.32);
    // Gentle rising turbine takeoff whoosh
    this.noise(1.6, 380, 0.08);
    this.tone(110, 320, 1.5, 'sine', 0.05, 0.4);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      this.tone(f, f, i === notes.length - 1 ? 0.5 : 0.12, 'triangle', 0.16, i * 0.1);
    });
  }

  public playPlant(): void {
    this.noise(0.08, 360, 0.12);
    this.tone(240, 420, 0.09, 'sine', 0.12);
    this.tone(420, 560, 0.08, 'triangle', 0.09, 0.04);
  }

  public playPop(): void {
    this.tone(460, 220, 0.06, 'sine', 0.07);
  }

  public playFreeze(): void {
    this.tone(920, 1480, 0.09, 'sine', 0.08);
    this.noise(0.07, 2800, 0.06);
  }

  public playSun(): void {
    this.tone(784, 1046.5, 0.09, 'sine', 0.12, 0);
    this.tone(1046.5, 1318.5, 0.12, 'triangle', 0.11, 0.06);
  }

  public playExplosion(): void {
    this.noise(0.42, 180, 0.28);
    this.tone(140, 32, 0.38, 'sawtooth', 0.18);
  }

  public playLightning(): void {
    this.noise(0.22, 2200, 0.2);
    this.tone(1400, 260, 0.2, 'sawtooth', 0.14);
    this.tone(880, 1760, 0.14, 'triangle', 0.12, 0.05);
  }

  public playChomp(): void {
    this.noise(0.05, 520, 0.07);
    this.tone(180, 110, 0.05, 'triangle', 0.06);
  }

  public playHit(isCrit = false): void {
    this.tone(isCrit ? 620 : 320, isCrit ? 980 : 140, 0.06, isCrit ? 'triangle' : 'square', isCrit ? 0.1 : 0.05);
  }

  public playGem(): void {
    this.tone(880 + Math.random() * 240, 1320, 0.06, 'sine', 0.07);
  }

  public playLevelUp(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, f * 1.04, 0.13, 'triangle', 0.15, i * 0.055);
    });
  }

  public playBossSiren(): void {
    this.tone(360, 540, 0.24, 'sawtooth', 0.14, 0);
    this.tone(540, 360, 0.24, 'sawtooth', 0.14, 0.24);
  }
}

export const sfx = new EscapeSfx();
