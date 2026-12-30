/** The corners of a rock's mesh: a grid on each face of its box, with normals that go on from face to face. */
import { RockRecipe } from '../../prop-types';
import { FACES, RockBox } from './rock-box';
import { RockSurface } from './rock-surface';

/** The grid of a face: `across` × `up` quads, their corners row by row from the bottom. Metres. */
export interface RockFace {
  across: number;
  up: number;
  positions: Float32Array;
  normals: Float32Array;
}

export class RockSkin {
  /** The faces at the finest level of detail. */
  static of(recipe: RockRecipe, seed: number, surface = new RockSurface(recipe, seed)): RockFace[] {
    const p = RockSurface.point(), sums = new Map<string, [number, number, number]>();
    const faces = Array.from({ length: FACES }, (_, face): RockFace => {
      const [across, up] = RockBox.quads(face, recipe.detail, recipe), n = (across + 1) * (up + 1), positions = new Float32Array(n * 3);
      for (let j = 0, o = 0; j <= up; j++) {
        for (let i = 0; i <= across; i++, o += 3) {
          surface.at(face, i / across, j / up, false, p);
          positions[o] = p.x; positions[o + 1] = p.y; positions[o + 2] = p.z;
        }
      }
      return { across, up, positions, normals: new Float32Array(n * 3) };
    });
    // Corners in one place, also of two faces, share the sum of what is around them.
    const key = (q: Float32Array, o: number) => `${Math.round(q[o] * 2e3)},${Math.round(q[o + 1] * 2e3)},${Math.round(q[o + 2] * 2e3)}`;
    for (const { across, up, positions: q } of faces) {
      for (let j = 0; j < up; j++) {
        for (let i = 0; i < across; i++) {
          const a = (j * (across + 1) + i) * 3, b = a + 3, d = a + (across + 1) * 3, c = d + 3;
          const ux = q[c] - q[a], uy = q[c + 1] - q[a + 1], uz = q[c + 2] - q[a + 2], vx = q[d] - q[b], vy = q[d + 1] - q[b + 1], vz = q[d + 2] - q[b + 2];
          const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
          for (const o of [a, b, c, d]) {
            const k = key(q, o), sum = sums.get(k);
            if (sum) { sum[0] += n[0]; sum[1] += n[1]; sum[2] += n[2]; } else sums.set(k, [n[0], n[1], n[2]]);
          }
        }
      }
    }
    for (const { positions, normals } of faces) {
      for (let o = 0; o < positions.length; o += 3) {
        const [x, y, z] = sums.get(key(positions, o)) ?? [0, 1, 0], l = Math.hypot(x, y, z) || 1;
        normals[o] = x / l; normals[o + 1] = y / l; normals[o + 2] = z / l;
      }
    }
    return faces;
  }
}
