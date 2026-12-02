/**
 * SeededRNG - Deterministic random number generator for multiplayer synchronization
 *
 * Uses a Linear Congruential Generator (LCG) algorithm which is fast and provides
 * good enough randomness for game mechanics while being fully deterministic.
 *
 * Usage:
 *   const rng = new SeededRNG(12345);
 *   const value = rng.random();        // 0 to 1
 *   const chance = rng.chance(0.3);    // 30% chance to return true
 *   const pick = rng.pick([a, b, c]);  // Random element from array
 */
export class SeededRNG {
  private seed: number;

  // LCG constants (same as glibc)
  private static readonly A = 1103515245;
  private static readonly C = 12345;
  private static readonly M = 2147483648; // 2^31

  constructor(seed: number) {
    // Ensure seed is a positive integer
    this.seed = Math.abs(Math.floor(seed)) || 1;
  }

  /**
   * Get current seed value (useful for saving/restoring state)
   */
  public getSeed(): number {
    return this.seed;
  }

  /**
   * Set seed value (useful for restoring state or resyncing)
   */
  public setSeed(seed: number): void {
    this.seed = Math.abs(Math.floor(seed)) || 1;
  }

  /**
   * Generate next random number between 0 (inclusive) and 1 (exclusive)
   */
  public random(): number {
    this.seed = (SeededRNG.A * this.seed + SeededRNG.C) % SeededRNG.M;
    return this.seed / SeededRNG.M;
  }

  /**
   * Generate random number in range [min, max)
   */
  public range(min: number, max: number): number {
    return min + this.random() * (max - min);
  }

  /**
   * Generate random integer in range [min, max] (inclusive)
   */
  public int(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }

  /**
   * Return true with given probability (0-1)
   */
  public chance(probability: number): boolean {
    return this.random() < probability;
  }

  /**
   * Pick random element from array
   */
  public pick<T>(array: T[]): T | undefined {
    if (array.length === 0) return undefined;
    return array[Math.floor(this.random() * array.length)];
  }

  /**
   * Shuffle array in place using Fisher-Yates algorithm
   */
  public shuffle<T>(array: T[]): T[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  /**
   * Create a new RNG with a seed derived from this one
   * Useful for creating deterministic sub-sequences
   */
  public fork(): SeededRNG {
    return new SeededRNG(Math.floor(this.random() * SeededRNG.M));
  }

  /**
   * Generate a seed from a string (useful for zone-based seeding)
   */
  public static seedFromString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash) || 1;
  }

  /**
   * Create RNG seeded from current timestamp + entity ID
   * For multiplayer: server should generate and broadcast the seed instead
   */
  public static forEntity(entityId: string, timestamp?: number): SeededRNG {
    const time = timestamp ?? Date.now();
    const seed = SeededRNG.seedFromString(`${entityId}-${time}`);
    return new SeededRNG(seed);
  }
}
