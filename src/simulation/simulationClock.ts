import { stepSimulationTimeMs } from '@/simulation/time/julianDate';

/**
 * High-frequency mutable simulation clock used directly by the Three.js render loop
 * without triggering per-frame React state updates.
 */
class SimulationClock {
  private simTimeMs: number = Date.now();
  private listeners = new Set<(ms: number) => void>();
  private lastUiNotifyPerfMs = 0;

  getTimeMs(): number {
    return this.simTimeMs;
  }

  setTimeMs(utcMs: number, notifyImmediately = true): void {
    if (!Number.isFinite(utcMs)) return;
    this.simTimeMs = utcMs;
    if (notifyImmediately) {
      this.notifyListeners();
    }
  }

  tick(
    realDeltaSec: number,
    speedMultiplier: number,
    direction: 1 | -1,
    isPlaying: boolean
  ): number {
    const next = stepSimulationTimeMs(
      this.simTimeMs,
      realDeltaSec,
      speedMultiplier,
      direction,
      isPlaying
    );
    this.simTimeMs = next;

    const nowPerf = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (isPlaying && nowPerf - this.lastUiNotifyPerfMs >= 180) {
      this.lastUiNotifyPerfMs = nowPerf;
      this.notifyListeners();
    }
    return this.simTimeMs;
  }

  subscribe(listener: (ms: number) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    for (const fn of this.listeners) {
      fn(this.simTimeMs);
    }
  }
}

export const simulationClock = new SimulationClock();
