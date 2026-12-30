/**
 * Writes a baked prop (.prop.bin): see prop-bin-reader.ts for the layout.
 */
import { PropCategory, PropCollision, PropFootprint, PropWind } from '../prop-types';
import { PROP_BIN_MAGIC, PROP_BIN_VERSION, PropBinHeader, PropBinMesh, PropBinTexture } from './prop-bin-reader';
import { BakedMesh, VERTEX_FLOATS, PropVertices } from './prop-vertices';

/** A texture to store: the bytes of an image (a PNG when `mime` does not say) and its size in pixels. */
export interface TextureInput {
  bytes: Uint8Array;
  mime?: string;
  width: number;
  height: number;
}

/** Everything a baked prop holds. */
export interface PropBinInput {
  category: PropCategory;
  footprint: PropFootprint;
  collision: PropCollision;
  wind: PropWind;
  shadows: boolean;
  doubleSided: boolean;
  /** Alpha below which texels are not drawn; 0: opaque. */
  alphaCutoff?: number;
  /** The textures repeat past their top and bottom. */
  repeatsUp?: boolean;
  /** Height in metres at size 1, when the prop tells. */
  metres?: number;
  /** Average colour (sRGB, 0 to 1), when the prop tells. */
  tint?: [number, number, number];
  lod: number[];
  meshes: { variant: number; lod: number; mesh: BakedMesh }[];
  textures: { albedo?: TextureInput; normal?: TextureInput };
}

/** The textures in the order they are stored. */
const TEXTURES = ['albedo', 'normal'] as const;

/** Writes .prop.bin files. */
export class PropBinWriter {
  /**
   * The bytes of a baked prop.
   * @param input The meshes, textures and header values.
   * @returns The file's bytes.
   */
  static write(input: PropBinInput): Uint8Array {
    const wide = input.meshes.some((m) => PropVertices.count(m.mesh) > 0xffff);
    const indexSize = wide ? 4 : 2;
    const totalVertices = input.meshes.reduce((s, m) => s + m.mesh.vertices.length, 0);
    const totalIndices = input.meshes.reduce((s, m) => s + m.mesh.indices.length, 0);

    const meshes: PropBinMesh[] = [];
    let firstVertex = 0;
    let firstIndex = 0;
    for (const m of input.meshes) {
      const count = PropVertices.count(m.mesh);
      meshes.push({ variant: m.variant, lod: m.lod, firstVertex, vertexCount: count, firstIndex, indexCount: m.mesh.indices.length });
      firstVertex += count;
      firstIndex += m.mesh.indices.length;
    }

    // The header holds the offsets, and its length moves them: write it with
    // placeholders first, then for real (offsets have a fixed width once padded).
    const variants = new Set(input.meshes.map((m) => m.variant)).size;
    const levels = new Set(input.meshes.map((m) => m.lod)).size;
    const build = (vertexOffset: number, indexOffset: number, textures: PropBinHeader['textures']): PropBinHeader => ({
      category: input.category,
      footprint: input.footprint,
      collision: input.collision,
      wind: input.wind,
      shadows: input.shadows,
      doubleSided: input.doubleSided,
      alphaCutoff: input.alphaCutoff ?? 0,
      ...(input.repeatsUp && { repeatsUp: true }),
      ...(input.metres && { metres: input.metres }),
      ...(input.tint && { tint: input.tint }),
      lod: input.lod,
      variants,
      levels,
      vertexFloats: VERTEX_FLOATS,
      vertices: { offset: vertexOffset, count: totalVertices },
      indices: { offset: indexOffset, count: totalIndices, type: wide ? 'u32' : 'u16' },
      textures,
      meshes,
    });
    const layout = (headerBytes: number) => {
      const vertexOffset = 12 + PropBinWriter.align4(headerBytes);
      const indexOffset = vertexOffset + totalVertices * 4;
      let end = PropBinWriter.align4(indexOffset + totalIndices * indexSize);
      const textures: PropBinHeader['textures'] = {};
      for (const name of TEXTURES) {
        const t = input.textures[name];
        if (!t) continue;
        textures[name] = { offset: end, length: t.bytes.length, mime: t.mime ?? 'image/png', width: t.width, height: t.height } as PropBinTexture;
        end = PropBinWriter.align4(end + t.bytes.length);
      }
      return { vertexOffset, indexOffset, textures, end };
    };
    const encoder = new TextEncoder();
    let json = encoder.encode(JSON.stringify(build(0, 0, layout(0).textures)));
    let l = layout(json.length);
    // Offsets grew the header: repeat until its length settles (two passes at most in practice).
    for (let i = 0; i < 4; i++) {
      const next = encoder.encode(JSON.stringify(build(l.vertexOffset, l.indexOffset, l.textures)));
      const settled = PropBinWriter.align4(next.length) === PropBinWriter.align4(json.length);
      json = next;
      if (settled) break;
      l = layout(json.length);
    }

    const out = new Uint8Array(l.end);
    const view = new DataView(out.buffer);
    for (let i = 0; i < 4; i++) out[i] = PROP_BIN_MAGIC.charCodeAt(i);
    view.setUint32(4, PROP_BIN_VERSION, true);
    const headerLength = PropBinWriter.align4(json.length);
    view.setUint32(8, headerLength, true);
    out.fill(0x20, 12, 12 + headerLength);
    out.set(json, 12);

    const vertices = new Float32Array(out.buffer, l.vertexOffset, totalVertices);
    const indices = wide ? new Uint32Array(out.buffer, l.indexOffset, totalIndices) : new Uint16Array(out.buffer, l.indexOffset, totalIndices);
    let v = 0;
    let k = 0;
    for (const m of input.meshes) {
      vertices.set(m.mesh.vertices, v);
      indices.set(m.mesh.indices, k);
      v += m.mesh.vertices.length;
      k += m.mesh.indices.length;
    }
    for (const name of TEXTURES) {
      const t = input.textures[name], at = l.textures[name];
      if (t && at) out.set(t.bytes, at.offset);
    }
    return out;
  }

  private static align4(n: number): number {
    return Math.ceil(n / 4) * 4;
  }
}

