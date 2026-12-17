/** The seeded randomness of trees. */
export class TreeRandom {
  /**
   * A seeded random source (mulberry32): the same seed gives the same tree.
   * @param seed The seed.
   * @returns A function giving 0…1.
   */
  static seeded(seed: number): () => number {
    let a = (seed | 0) ^ 0x9e3779b9;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
}
