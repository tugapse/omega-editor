import { RawMesh, VertexExtra } from '../../bake/mesh-bake';

type Vec3 = readonly [number, number, number];

/** A mesh of grass being made, with what is baked in each vertex. */
export class GrassMesh implements RawMesh {
  readonly positions: number[] = [];
  readonly normals: number[] = [];
  readonly uvs: number[] = [];
  readonly indices: number[] = [];
  readonly extras: VertexExtra[] = [];

  /** Adds a vertex; its number. */
  vertex(p: Vec3, n: Vec3, uv: readonly [number, number], extra: VertexExtra): number {
    const l = Math.hypot(...n) || 1;
    this.positions.push(...p);
    this.normals.push(n[0] / l, n[1] / l, n[2] / l);
    this.uvs.push(...uv);
    return this.extras.push(extra) - 1;
  }

  triangle(a: number, b: number, c: number): void {
    this.indices.push(a, b, c);
  }
}
