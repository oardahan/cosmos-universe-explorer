/**
 * Procedural Ambient Cosmic Soundscape (Web Audio API)
 * Synthesizes serene harmonic drone pads and delicate UI interaction chimes
 * with zero external audio dependencies.
 */
class SpaceAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private isRunning = false;
  private volume = 0.45;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  setEnabled(enabled: boolean, volume = this.volume): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (!enabled) {
      this.stopDrone();
      return;
    }
    this.startDrone();
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.15);
    }
  }

  private startDrone(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isRunning) return;

    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    droneGain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 2.2);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(340, ctx.currentTime);
    lowpass.Q.setValueAtTime(1.4, ctx.currentTime);

    // Slow breathing LFO on filter cutoff
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.055;
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(lowpass.frequency);
    lfo.start();

    // Cosmic C2 - G2 - D3 - E3 warm harmonic chord
    const freqs = [65.41, 98.0, 146.83, 164.81];
    const oscs: OscillatorNode[] = [lfo];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 1.5) * 4.5;
      oscGain.gain.value = idx === 0 ? 0.42 : 0.18;
      osc.connect(oscGain);
      oscGain.connect(lowpass);
      osc.start();
      oscs.push(osc);
    });

    lowpass.connect(droneGain);
    droneGain.connect(this.masterGain);

    this.droneGain = droneGain;
    this.oscillators = oscs;
    this.isRunning = true;
  }

  private stopDrone(): void {
    if (!this.isRunning || !this.ctx || !this.droneGain) return;
    const now = this.ctx.currentTime;
    this.droneGain.gain.setTargetAtTime(0.0001, now, 0.25);
    const toStop = [...this.oscillators];
    this.oscillators = [];
    this.isRunning = false;
    setTimeout(() => {
      toStop.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already stopped oscillators
        }
      });
    }, 600);
  }

  playSelectChime(): void {
    if (!this.isRunning) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.14); // E5

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.48);
  }
}

export const spaceAudio = new SpaceAudioEngine();
