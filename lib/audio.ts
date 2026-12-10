import type { RarityTier } from '@/types/shorts';

class CaseAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer) {
      const sampleRate = this.ctx.sampleRate;
      const buffer = this.ctx.createBuffer(1, sampleRate * 0.5, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playUnlockClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Metallic key turn click
    const keyOsc = ctx.createOscillator();
    const keyGain = ctx.createGain();
    keyOsc.type = 'triangle';
    keyOsc.frequency.setValueAtTime(1950, now);
    keyOsc.frequency.exponentialRampToValueAtTime(720, now + 0.03);
    keyGain.gain.setValueAtTime(0.18, now);
    keyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    keyOsc.connect(keyGain);
    keyGain.connect(ctx.destination);
    keyOsc.start(now);
    keyOsc.stop(now + 0.04);

    // Padlock unlatch + case lid pop
    const latchOsc = ctx.createOscillator();
    const latchGain = ctx.createGain();
    latchOsc.type = 'sine';
    latchOsc.frequency.setValueAtTime(220, now + 0.14);
    latchOsc.frequency.exponentialRampToValueAtTime(52, now + 0.3);
    latchGain.gain.setValueAtTime(0.001, now);
    latchGain.gain.setValueAtTime(0.36, now + 0.14);
    latchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    latchOsc.connect(latchGain);
    latchGain.connect(ctx.destination);
    latchOsc.start(now + 0.14);
    latchOsc.stop(now + 0.34);

    // Lid swing air sweep
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900, now + 0.18);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 0.52);
      filter.Q.setValueAtTime(1.2, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.setValueAtTime(0.1, now + 0.18);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.54);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now + 0.18);
      noise.stop(now + 0.56);
    }
  }

  public playRouletteTick(progress = 0.5) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const t = Math.max(0, Math.min(1, progress));

    // Crisp, dry CS2 wheel tick: tight woody/plastic resonance with minimal tail
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(1380 - t * 140, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(640, now + 0.009);
    bodyGain.gain.setValueAtTime(0.24 + t * 0.05, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.011);
    bodyOsc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.013);

    // Micro upper snap transient
    const snapOsc = ctx.createOscillator();
    const snapGain = ctx.createGain();
    snapOsc.type = 'triangle';
    snapOsc.frequency.setValueAtTime(3200 - t * 250, now);
    snapOsc.frequency.exponentialRampToValueAtTime(1400, now + 0.004);
    snapGain.gain.setValueAtTime(0.11, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.005);
    snapOsc.connect(snapGain);
    snapGain.connect(ctx.destination);
    snapOsc.start(now);
    snapOsc.stop(now + 0.006);
  }

  public playRarityReveal(tier: RarityTier) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const playVoice = (
      freq: number,
      offset: number,
      duration: number,
      type: OscillatorType,
      volume: number,
      detune = 0
    ) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + offset);
      if (detune !== 0) osc.detune.setValueAtTime(detune, now + offset);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(type === 'sawtooth' ? 2800 : 5000, now + offset);
      filter.frequency.exponentialRampToValueAtTime(900, now + offset + duration);

      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(volume, now + offset + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + duration + 0.03);
    };

    const impact = ctx.createOscillator();
    const iGain = ctx.createGain();
    impact.type = 'sine';
    impact.frequency.setValueAtTime(140, now);
    impact.frequency.exponentialRampToValueAtTime(38, now + 0.35);
    iGain.gain.setValueAtTime(0.32, now);
    iGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    impact.connect(iGain);
    iGain.connect(ctx.destination);
    impact.start(now);
    impact.stop(now + 0.42);

    if (tier === 'blue') {
      playVoice(329.63, 0.02, 0.38, 'triangle', 0.14);
      playVoice(493.88, 0.08, 0.42, 'sine', 0.12);
    } else if (tier === 'purple') {
      playVoice(349.23, 0.02, 0.45, 'triangle', 0.15);
      playVoice(523.25, 0.07, 0.5, 'sawtooth', 0.08, -6);
      playVoice(523.25, 0.07, 0.5, 'sawtooth', 0.08, 6);
      playVoice(698.46, 0.14, 0.55, 'sine', 0.12);
    } else if (tier === 'pink') {
      playVoice(392.0, 0.02, 0.55, 'sawtooth', 0.1, -8);
      playVoice(392.0, 0.02, 0.55, 'sawtooth', 0.1, 8);
      playVoice(587.33, 0.09, 0.6, 'triangle', 0.16);
      playVoice(783.99, 0.17, 0.7, 'sine', 0.15);
      playVoice(1174.66, 0.25, 0.75, 'sine', 0.1);
    } else if (tier === 'red') {
      playVoice(220.0, 0, 0.75, 'sawtooth', 0.14, -9);
      playVoice(220.0, 0, 0.75, 'sawtooth', 0.14, 9);
      playVoice(440.0, 0.05, 0.7, 'sawtooth', 0.12, -5);
      playVoice(659.25, 0.12, 0.75, 'triangle', 0.16);
      playVoice(880.0, 0.2, 0.9, 'sine', 0.16);
    } else {
      playVoice(293.66, 0, 1.0, 'sawtooth', 0.14, -10);
      playVoice(293.66, 0, 1.0, 'sawtooth', 0.14, 10);
      playVoice(587.33, 0.04, 0.85, 'triangle', 0.2);
      playVoice(880.0, 0.12, 0.9, 'sawtooth', 0.12, -6);
      playVoice(1174.66, 0.2, 1.0, 'sine', 0.18);
      playVoice(1479.98, 0.28, 1.15, 'sine', 0.15);
      playVoice(1760.0, 0.36, 1.25, 'sine', 0.11);
    }
  }
}

export const caseAudio = new CaseAudioEngine();
