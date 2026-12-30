import { BakedMesh, VERTEX_BYTES } from '@editor/props/format/prop-vertices';

type P = readonly [number, number, number];

/** How tall the person is (m). */
export const PERSON_HEIGHT = 1.75;

const SIDES = 14;
/** Rings of each rounded end. */
const RINGS = 5;

/** Two joints and the thickness at each (m): the right half; what is off the middle has its twin on the left. */
const PARTS: readonly [P, P, number, number][] = [
  [[0, 1.65, 0.015], [0, 1.595, 0.02], 0.1, 0.075], // head
  [[0, 1.55, 0], [0, 1.44, 0], 0.052, 0.06], // neck
  [[-0.14, 1.4, 0], [0.14, 1.4, 0], 0.07, 0.07], // shoulders
  [[0, 1.34, 0.002], [0, 0.95, 0.002], 0.12, 0.12], // middle
  [[0.06, 1.33, 0], [0.045, 1.08, 0], 0.115, 0.1], // chest
  [[0.045, 1.08, 0], [0.065, 0.94, 0], 0.1, 0.115], // hips
  [[0.185, 1.39, 0], [0.235, 1.12, -0.01], 0.05, 0.04], // upper arm
  [[0.235, 1.12, -0.01], [0.25, 0.86, 0.05], 0.04, 0.03], // forearm
  [[0.25, 0.84, 0.055], [0.25, 0.75, 0.07], 0.035, 0.025], // hand
  [[0.09, 0.92, 0], [0.1, 0.5, 0.01], 0.09, 0.057], // thigh
  [[0.1, 0.5, 0.01], [0.105, 0.09, -0.02], 0.057, 0.04], // shin
  [[0.105, 0.045, -0.04], [0.12, 0.035, 0.13], 0.045, 0.035], // foot
];

/** A plain figure of a person, standing on the ground and facing +Z, in metres: it gives the scale. */
export class PersonMesh {
  static make(): BakedMesh {
    const floats: number[] = [], indices: number[] = [];
    for (const [a, b, ra, rb] of PARTS) {
      PersonMesh.limb(floats, indices, a, b, ra, rb);
      if (a[0] > 0) PersonMesh.limb(floats, indices, [-a[0], a[1], a[2]], [-b[0], b[1], b[2]], ra, rb);
    }
    return { vertices: new Float32Array(floats), indices: new Uint32Array(indices) };
  }

  /** A tube with round ends. */
  private static limb(floats: number[], indices: number[], a: P, b: P, ra: number, rb: number): void {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const w = [0, 1, 2].map((k) => (b[k] - a[k]) / length);
    const u0 = Math.abs(w[1]) > 0.9 ? [w[1], -w[0], 0] : [w[2], 0, -w[0]], un = Math.hypot(...u0), u = u0.map((x) => x / un);
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const first = floats.length / (VERTEX_BYTES / 4), row = SIDES + 1;
    for (let r = 0; r < RINGS * 2; r++) {
      const end = r >= RINGS, turn = ((end ? r - 1 : r) / (RINGS * 2 - 2) - 0.5) * Math.PI;
      const centre = end ? b : a, radius = end ? rb : ra, out = Math.cos(turn), up = Math.sin(turn);
      for (let s = 0; s <= SIDES; s++) {
        const angle = (s / SIDES) * Math.PI * 2, c = Math.cos(angle) * out, d = Math.sin(angle) * out;
        const n = [0, 1, 2].map((k) => u[k] * c + v[k] * d + w[k] * up);
        // Neutral tint, no wind, no occlusion.
        floats.push(...n.map((x, k) => centre[k] + x * radius), ...n, s / SIDES, r, 0.5, 0, 0, 1);
      }
    }
    for (let r = 0; r < RINGS * 2 - 1; r++) {
      for (let s = 0; s < SIDES; s++) {
        const i = first + r * row + s;
        indices.push(i, i + 1, i + row, i + 1, i + row + 1, i + row);
      }
    }
  }
}
