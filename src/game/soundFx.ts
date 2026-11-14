class SoundFxEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType,
    gainVal = 0.08
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + durationSec);

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec);
  }

  playShoot() {
    this.playTone(680, 210, 0.09, 'triangle', 0.05);
  }

  playJump() {
    this.playTone(240, 540, 0.12, 'sine', 0.06);
  }

  playCoin() {
    this.playTone(760, 1180, 0.11, 'sine', 0.07);
  }

  playEnemyDown() {
    this.playTone(320, 90, 0.16, 'sawtooth', 0.07);
  }

  playDamage() {
    this.playTone(170, 55, 0.22, 'square', 0.09);
  }

  playLevelUp() {
    this.playTone(440, 880, 0.24, 'triangle', 0.08);
  }

  playGameOver() {
    this.playTone(310, 75, 0.42, 'sawtooth', 0.08);
  }
}

export const soundFx = new SoundFxEngine();
