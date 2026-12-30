/** What a face of a rock is like at every texel of its chart: the full surface, and its normal over the mesh's. */
import { RockFace } from '../../generators/rock/rock-skin';
import { RockSurface } from '../../generators/rock/rock-surface';

/** Numbers kept of each texel's place. */
export const POINT = 7;

/** A face's texels, first row at the bottom of the face. */
export interface FaceRelief {
  width: number;
  height: number;
  /** `POINT` numbers a texel: x, y, z, crack, layer, block and relief. */
  points: Float32Array;
  /** The full surface's normals. */
  normals: Float32Array;
  /** Those over the mesh, as a prop's normal map has them. */
  tangent: Float32Array;
}

/** The texels a chart takes, where on the face the first one is and how far the next ones are, and the face's size in the picture (0 to 1). */
export interface ChartSize {
  width: number;
  height: number;
  from: [number, number];
  step: [number, number];
  span: [number, number];
}

export class RockRelief {
  static of(surface: RockSurface, face: number, mesh: RockFace, { width, height, from, step, span }: ChartSize): FaceRelief {
    const points = new Float32Array(width * height * POINT), p = RockSurface.point();
    const u = (i: number) => from[0] + i * step[0], v = (j: number) => from[1] + j * step[1];
    for (let j = 0, k = 0; j < height; j++) {
      for (let i = 0; i < width; i++, k += POINT) {
        surface.at(face, u(i), v(j), true, p);
        points[k] = p.x; points[k + 1] = p.y; points[k + 2] = p.z; points[k + 3] = p.crack; points[k + 4] = p.layer; points[k + 5] = p.block; points[k + 6] = p.relief;
      }
    }
    const normals = new Float32Array(width * height * 3), tangent = new Float32Array(width * height * 3), frame = new Float64Array(9);
    for (let j = 0, o = 0; j < height; j++) {
      for (let i = 0; i < width; i++, o += 3) {
        const at = (x: number, y: number) => (y * width + x) * POINT;
        const l = at(Math.max(i - 1, 0), j), r = at(Math.min(i + 1, width - 1), j), d = at(i, Math.max(j - 1, 0)), t = at(i, Math.min(j + 1, height - 1));
        const ux = points[r] - points[l], uy = points[r + 1] - points[l + 1], uz = points[r + 2] - points[l + 2], vx = points[t] - points[d], vy = points[t + 1] - points[d + 1], vz = points[t + 2] - points[d + 2];
        RockRelief.frame(mesh, u(i), v(j), span, frame);
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const size = Math.hypot(nx, ny, nz);
        if (size < 1e-12) { nx = frame[6]; ny = frame[7]; nz = frame[8]; } else { nx /= size; ny /= size; nz /= size; }
        normals[o] = nx; normals[o + 1] = ny; normals[o + 2] = nz;
        RockRelief.over(frame, nx, ny, nz, tangent, o);
      }
    }
    return { width, height, points, normals, tangent };
  }

  /**
   * The frame the shader works out for a prop without tangents (`propNormal`, light.frag): `out` gets
   * its two directions, as long as the shader makes them, and the mesh's normal.
   */
  private static frame({ across, up, positions: p, normals: q }: RockFace, u: number, v: number, span: [number, number], out: Float64Array): void {
    const x = Math.min(Math.max(u, 0), 0.99999) * across, y = Math.min(Math.max(v, 0), 0.99999) * up, i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j;
    const a = (j * (across + 1) + i) * 3, b = a + 3, c = a + (across + 1) * 3, d = c + 3;
    const du = [0, 0, 0], dv = [0, 0, 0], n = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      du[k] = ((p[b + k] - p[a + k]) * (1 - t) + (p[d + k] - p[c + k]) * t) * across / span[0];
      dv[k] = ((p[c + k] - p[a + k]) * (1 - s) + (p[d + k] - p[b + k]) * s) * up / span[1];
      n[k] = (q[a + k] * (1 - s) + q[b + k] * s) * (1 - t) + (q[c + k] * (1 - s) + q[d + k] * s) * t;
    }
    const nl = Math.hypot(n[0], n[1], n[2]) || 1;
    for (let k = 0; k < 3; k++) n[k] /= nl;
    const tx = [dv[1] * n[2] - dv[2] * n[1], dv[2] * n[0] - dv[0] * n[2], dv[0] * n[1] - dv[1] * n[0]];
    const ty = [n[1] * du[2] - n[2] * du[1], n[2] * du[0] - n[0] * du[2], n[0] * du[1] - n[1] * du[0]];
    const l = 1 / (Math.sqrt(Math.max(tx[0] ** 2 + tx[1] ** 2 + tx[2] ** 2, ty[0] ** 2 + ty[1] ** 2 + ty[2] ** 2)) || 1);
    for (let k = 0; k < 3; k++) { out[k] = tx[k] * l; out[3 + k] = ty[k] * l; out[6 + k] = n[k]; }
  }

  /** A normal in that frame: the shader makes it again as x × first − y × second + z × normal. */
  private static over(f: Float64Array, nx: number, ny: number, nz: number, out: Float32Array, o: number): void {
    const a = f[0] * f[0] + f[1] * f[1] + f[2] * f[2], b = f[0] * f[3] + f[1] * f[4] + f[2] * f[5], c = f[3] * f[3] + f[4] * f[4] + f[5] * f[5];
    const p = nx * f[0] + ny * f[1] + nz * f[2], q = nx * f[3] + ny * f[4] + nz * f[5], det = a * c - b * b;
    let x = 0, y = 0;
    const z = Math.max(nx * f[6] + ny * f[7] + nz * f[8], 0.12);
    // Where the skin is folded flat there is no frame to speak of.
    if (det > 1e-3) { x = (p * c - q * b) / det; y = -(q * a - p * b) / det; }
    const flat = Math.hypot(x, y), most = z * 3;
    if (flat > most) { x *= most / flat; y *= most / flat; }
    const l = Math.hypot(x, y, z);
    out[o] = x / l; out[o + 1] = y / l; out[o + 2] = z / l;
  }
}
