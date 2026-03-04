/**
 * Seedable pseudo-random number generator (Mulberry32 algorithm).
 * Produces deterministic sequences from a given seed.
 */
export class SeededRNG {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  /** Returns a float in [0, 1) */
  next(): number {
    this.state |= 0;
    this.state = (this.state + 0x6d2b79f5) | 0;
    let z = this.state;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  }

  /** Returns a float in [min, max) */
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  /** Returns an int in [min, max] */
  int(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }

  /** Returns true with the given probability */
  bool(probability = 0.5): boolean {
    return this.next() < probability;
  }
}

/** Create a quick one-shot RNG from a seed */
export function createRNG(seed: number): SeededRNG {
  return new SeededRNG(seed);
}
