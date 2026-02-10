/**
 * Seeded pseudo-random number generator using LCG (Linear Congruential Generator).
 * Provides deterministic sequences for testing.
 */
export class SeededRandom {
  private state: number;

  constructor(seed: number) {
    this.state = seed;
  }

  /** Returns a float in [0, 1). */
  next(): number {
    // LCG constants from Numerical Recipes
    this.state = (this.state * 1664525 + 1013904223) & 0xffffffff;
    return (this.state >>> 0) / 0x100000000;
  }

  /** Returns an integer in [min, max] inclusive. */
  nextInt(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }
}

/** RNG interface for dependency injection. */
export interface RNG {
  nextInt(min: number, max: number): number;
}

/** Default RNG using Math.random(). */
export const defaultRNG: RNG = {
  nextInt(min: number, max: number): number {
    return min + Math.floor(Math.random() * (max - min + 1));
  },
};
