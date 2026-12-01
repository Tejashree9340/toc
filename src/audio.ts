type BeatListener = (beatIndex: number) => void;

class RoadTripAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private isMusicRunning = false;
  private schedulerTimer: number | null = null;
  private stepCursor = 0;

  private muted = false;
  private volume = 0.25;
  private ducked = false;
  private beatListeners = new Set<BeatListener>();

  // Calm cheerful road-trip melody loop (Hz, 0 = rest), 16 steps per 2 bars
  private readonly melodyNotes = [
    523.25, 0, 659.25, 587.33,
    523.25, 0, 783.99, 659.25,
    698.46, 0, 659.25, 587.33,
    523.25, 587.33, 659.25, 0,
    523.25, 0, 659.25, 783.99,
    880.0, 0, 783.99, 659.25,
    587.33, 659.25, 698.46, 587.33,
    523.25, 0, 392.0, 0,
  ];

  private readonly bassNotes = [
    130.81, 0, 196.0, 0,
    130.81, 0, 196.0, 0,
    174.61, 0, 220.0, 0,
    196.0, 0, 146.83, 0,
    130.81, 0, 196.0, 0,
    220.0, 0, 164.81, 0,
    146.83, 0, 196.0, 0,
    130.81, 0, 196.0, 0,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.gain.value = 0;
      this.sfxGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.gain.value = 1;

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private syncGains(fadeSeconds = 0.08) {
    if (!this.ctx || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const effectiveMusic = this.muted
      ? 0
      : this.volume * (this.ducked ? 0.25 : 0.72);
    const effectiveSfx = this.muted ? 0 : Math.min(1, this.volume * 1.45);

    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setTargetAtTime(effectiveMusic, now, fadeSeconds);

    this.sfxGain.gain.cancelScheduledValues(now);
    this.sfxGain.gain.setTargetAtTime(effectiveSfx, now, 0.03);
  }

  public startMusicOnFirstGesture() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.isMusicRunning) {
      this.isMusicRunning = true;
      // Soft fade in
      this.syncGains(0.6);
      this.scheduleNextBeat();
    } else {
      this.syncGains(0.2);
    }
  }

  private scheduleNextBeat() {
    if (!this.isMusicRunning) return;
    const stepMs = 260;

    const tick = () => {
      if (!this.isMusicRunning || !this.ctx || !this.musicGain) return;
      if (this.ctx.state === 'running' && !this.muted) {
        const idx = this.stepCursor % this.melodyNotes.length;
        const melFreq = this.melodyNotes[idx];
        const bassFreq = this.bassNotes[idx];

        if (melFreq > 0) {
          this.playMusicTone(melFreq, 0.21, 'triangle', 0.18);
        }
        if (bassFreq > 0) {
          this.playMusicTone(bassFreq, 0.24, 'sine', 0.22);
        }

        if (idx % 2 === 0) {
          this.beatListeners.forEach((cb) => cb(idx / 2));
        }
      }
      this.stepCursor++;
      this.schedulerTimer = window.setTimeout(tick, stepMs);
    };

    tick();
  }

  private playMusicTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    peakGain: number
  ) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public onBeat(listener: BeatListener): () => void {
    this.beatListeners.add(listener);
    return () => {
      this.beatListeners.delete(listener);
    };
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.syncGains(0.06);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.syncGains(0.05);
  }

  public getVolume(): number {
    return this.volume;
  }

  public setDucked(ducked: boolean) {
    this.ducked = ducked;
    this.syncGains(0.25);
  }

  public playEngineRev() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(82, now);
    osc.frequency.exponentialRampToValueAtTime(145, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(98, now + 0.34);

    // Gentle low-pass filter so engine sounds warm, not harsh
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  public playLetterDing() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(784, now);
    osc.frequency.exponentialRampToValueAtTime(987.77, now + 0.08);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playStackPop(isPush: boolean) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isPush ? 320 : 540, now);
    osc.frequency.exponentialRampToValueAtTime(isPush ? 620 : 270, now + 0.1);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playFanfare(soft = false) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = ctx.currentTime;
    const peak = soft ? 0.12 : 0.2;

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(peak, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  public playBuzzer() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    [220, 164.81].forEach((freq, idx) => {
      const start = now + idx * 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 0.22);
    });
  }

  public playQuizClick() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }
}

export const roadTripAudio = new RoadTripAudioEngine();
