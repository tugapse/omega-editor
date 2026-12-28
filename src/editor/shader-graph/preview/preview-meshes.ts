/**
 * The preview's shapes, with the attributes a graph reads: position, normal,
 * uv, tangent and bitangent (interleaved, 14 floats a vertex). Pure.
 */

export type PreviewShape = 'sphere' | 'cube' | 'plane';

export interface PreviewMesh {
  vertices: Float32Array;
  indices: Uint16Array;
}

/** Floats per vertex: position 3, normal 3, uv 2, tangent 3, bitangent 3. */
export const PREVIEW_STRIDE = 14;

type V3 = [number, number, number];

function push(out: number[], p: V3, n: V3, uv: [number, number], t: V3, b: V3): void {
  out.push(...p, ...n, ...uv, ...t, ...b);
}

function sphere(rings = 32, segments = 48): PreviewMesh {
  const v: number[] = [], idx: number[] = [];
  for (let r = 0; r <= rings; r++) {
    const theta = (r / rings) * Math.PI, y = Math.cos(theta), s = Math.sin(theta);
    for (let g = 0; g <= segments; g++) {
      const phi = (g / segments) * Math.PI * 2, x = s * Math.cos(phi), z = -s * Math.sin(phi);
      const t: V3 = [-Math.sin(phi), 0, -Math.cos(phi)];
      const n: V3 = [x, y, z];
      const b: V3 = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
      push(v, n, n, [g / segments, 1 - r / rings], t, b);
    }
  }
  for (let r = 0; r < rings; r++) {
    for (let g = 0; g < segments; g++) {
      const a = r * (segments + 1) + g, c = a + segments + 1;
      idx.push(a, c, a + 1, a + 1, c, c + 1);
    }
  }
  return { vertices: new Float32Array(v), indices: new Uint16Array(idx) };
}

function cube(): PreviewMesh {
  const v: number[] = [], idx: number[] = [];
  const faces: { n: V3; t: V3; b: V3 }[] = [
    { n: [1, 0, 0], t: [0, 0, -1], b: [0, 1, 0] }, { n: [-1, 0, 0], t: [0, 0, 1], b: [0, 1, 0] },
    { n: [0, 1, 0], t: [1, 0, 0], b: [0, 0, -1] }, { n: [0, -1, 0], t: [1, 0, 0], b: [0, 0, 1] },
    { n: [0, 0, 1], t: [1, 0, 0], b: [0, 1, 0] }, { n: [0, 0, -1], t: [-1, 0, 0], b: [0, 1, 0] },
  ];
  for (const f of faces) {
    grid(v, idx, (u, w) => {
      const p = [0, 1, 2].map((i) => (f.n[i]! + f.t[i]! * (u * 2 - 1) + f.b[i]! * (w * 2 - 1)) * 0.8) as V3;
      push(v, p, f.n, [u, w], f.t, f.b);
    });
  }
  return { vertices: new Float32Array(v), indices: new Uint16Array(idx) };
}

/** Squares along each side of a flat face: enough for a graph to bend it. */
const FACE_STEPS = 32;

/** A flat face as a grid of vertices, each put in by its place across and up (0 to 1). */
function grid(v: number[], idx: number[], put: (u: number, w: number) => void): void {
  const base = v.length / PREVIEW_STRIDE, row = FACE_STEPS + 1;
  for (let y = 0; y < row; y++) for (let x = 0; x < row; x++) put(x / FACE_STEPS, y / FACE_STEPS);
  for (let y = 0; y < FACE_STEPS; y++) {
    for (let x = 0; x < FACE_STEPS; x++) {
      const a = base + y * row + x;
      idx.push(a, a + 1, a + row + 1, a, a + row + 1, a + row);
    }
  }
}

function plane(): PreviewMesh {
  const v: number[] = [], idx: number[] = [];
  grid(v, idx, (u, w) => push(v, [(u * 2 - 1) * 1.2, (w * 2 - 1) * 1.2, 0], [0, 0, 1], [u, w], [1, 0, 0], [0, 1, 0]));
  return { vertices: new Float32Array(v), indices: new Uint16Array(idx) };
}

/** A shape's mesh. */
export function previewMesh(shape: PreviewShape): PreviewMesh {
  return shape === 'cube' ? cube() : shape === 'plane' ? plane() : sphere();
}
