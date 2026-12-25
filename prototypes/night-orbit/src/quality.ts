/** Settings the renderer can lower while running. */
export interface Quality { pixelRatio: number; volume: number; steps: number; stars: number }

const TIERS: Quality[] = [
  { pixelRatio: 2, volume: 0.6, steps: 56, stars: 1 },
  { pixelRatio: 2, volume: 0.42, steps: 44, stars: 0.7 },
  { pixelRatio: 1.5, volume: 0.42, steps: 36, stars: 0.5 },
  { pixelRatio: 1.25, volume: 0.38, steps: 30, stars: 0.35 },
  { pixelRatio: 1, volume: 0.36, steps: 24, stars: 0.22 },
];

/** Watches frame times and steps down when the device cannot keep up. */
export class QualityGuard {
  tier = 0;
  fps = 60;
  private frames: number[] = [];
  private settle = 0;

  constructor(phone: boolean, forced: number | null) {
    this.tier = forced ?? (phone ? 1 : 0);
    this.locked = forced !== null;
  }
  private locked: boolean;

  get current(): Quality {
    const tier = TIERS[Math.min(this.tier, TIERS.length - 1)]!;
    return { ...tier, pixelRatio: Math.min(tier.pixelRatio, window.devicePixelRatio || 1) };
  }

  /** Adds one frame. Returns true when the quality has just been lowered. */
  frame(seconds: number): boolean {
    if (seconds > 3) { this.frames = []; return false; } // hidden tab or a pause
    this.frames.push(seconds);
    const count = this.frames.length, total = this.frames.reduce((sum, x) => sum + x, 0);
    // Fifty frames, or two and a half seconds on a device too slow to wait for fifty.
    if (count < 50 && !(count >= 4 && total > 2.5)) return false;
    const sorted = [...this.frames].sort((a, b) => a - b);
    const middle = sorted[count >> 1]!;
    this.fps = count / total;
    this.frames = [];
    if (this.settle > 0) { this.settle--; return false; }
    if (this.locked || middle < 1 / 48 || this.tier >= TIERS.length - 1) return false;
    this.tier += middle > 1 / 24 ? 2 : 1;
    this.tier = Math.min(this.tier, TIERS.length - 1);
    this.settle = 1;
    return true;
  }
}
