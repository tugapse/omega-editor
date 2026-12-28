/**
 * A model file (FBX, GLB, COLLADA) read for the bake: every mesh in the model's
 * own space, merged by material, and its materials. Pure: the parsing and
 * the image decoding happen in the editor (prop-creator/model-loader), and
 * this turns what they give into plain arrays.
 */
import { mat3, mat4, quat, vec3 } from 'gl-matrix';
import type { ModelData } from 'omega-game-engine';
import { RawMesh } from '../bake/mesh-bake';
import { TexturePixels } from '../textures/texture-noise';

/** One material of a model: its colour and, when it has one that could be read, its albedo. */
export interface ModelSourceMaterial {
  /** Its name in the file, when it has one. */
  name?: string;
  /** RGBA, 0…1. */
  color: [number, number, number, number];
  image?: TexturePixels;
}

/** A model ready for the bake. */
export interface ModelSource {
  /** "asset://<id>" of the model file. */
  ref: string;
  /** One mesh per material, in metres, in the model's space. */
  parts: { material: number; mesh: RawMesh }[];
  materials: ModelSourceMaterial[];
  /** Albedo images the model names but that could not be found or read. */
  missingImages: string[];
}

/** Loaded models by their reference. */
export type ModelSources = ReadonlyMap<string, ModelSource>;

/** The colour of meshes with no material. */
const NO_MATERIAL: ModelSourceMaterial = { color: [0.8, 0.8, 0.8, 1] };

/** Turns parsed model files into plain meshes and materials for the bake. */
export class ModelReader {
  /**
   * The meshes of a parsed model, placed by their nodes and merged by material.
   * Skinned meshes are taken in their bind pose.
   * @param data The parsed model.
   * @returns The parts (in metres) and how many materials they use (one more than
   *   the model's when some mesh has none).
   */
  static parts(data: ModelData): { parts: ModelSource['parts']; materialCount: number } {
    const world = ModelReader.worldMatrices(data);
    const unit = data.unitScale || 1;
    const scale = mat4.fromScaling(mat4.create(), [unit, unit, unit]);
    const noMaterial = data.materials.length;
    const byMaterial = new Map<number, RawMesh>();
    data.nodes.forEach((node, i) => {
      if (node.mesh === undefined) return;
      const mesh = data.meshes[node.mesh];
      if (!mesh?.vertices.length) return;
      const material = node.material !== undefined && node.material < noMaterial ? node.material : noMaterial;
      const m = mat4.multiply(mat4.create(), scale, world[i]);
      const nm = mat3.normalFromMat4(mat3.create(), m) ?? mat3.create();
      const out = byMaterial.get(material) ?? { positions: [], normals: [], uvs: [], indices: [] };
      byMaterial.set(material, out);
      const first = out.positions.length / 3;
      const p = vec3.create();
      const n = vec3.create();
      mesh.vertices.forEach((v, k) => {
        vec3.transformMat4(p, v, m);
        out.positions.push(p[0], p[1], p[2]);
        const src = mesh.normals[k];
        if (src) vec3.normalize(n, vec3.transformMat3(n, src, nm));
        else vec3.set(n, 0, 1, 0);
        out.normals.push(n[0], n[1], n[2]);
        const uv = mesh.uvs[k];
        out.uvs.push(uv ? uv[0] : 0, uv ? uv[1] : 0);
      });
      // A mirrored node (negative scale) turns its triangles inside out.
      const flip = mat4.determinant(m) < 0;
      for (let t = 0; t + 2 < mesh.indices.length; t += 3) {
        const [a, b, c] = [mesh.indices[t], mesh.indices[t + 1], mesh.indices[t + 2]];
        out.indices.push(first + a, first + (flip ? c : b), first + (flip ? b : c));
      }
    });
    const parts = [...byMaterial.entries()].sort((a, b) => a[0] - b[0]).map(([material, mesh]) => ({ material, mesh }));
    return { parts, materialCount: noMaterial + (byMaterial.has(noMaterial) ? 1 : 0) };
  }

  /**
   * The materials of a model with their decoded albedos.
   * @param data The parsed model.
   * @param images The decoded albedo of each material index, when there is one.
   * @param count How many materials the parts use (see ModelReader.parts).
   */
  static materials(data: ModelData, images: Map<number, TexturePixels>, count: number): ModelSourceMaterial[] {
    const out: ModelSourceMaterial[] = [];
    for (let i = 0; i < count; i++) {
      const m = data.materials[i];
      if (!m) {
        out.push(NO_MATERIAL);
        continue;
      }
      const [r, g, b, a] = m.color;
      out.push({ ...(m.name && { name: m.name }), color: [r, g, b, a ?? 1], image: images.get(i) });
    }
    return out;
  }

  /** Each node's matrix from the model's root. */
  private static worldMatrices(data: ModelData): mat4[] {
    const local = data.nodes.map((n) =>
      mat4.fromRotationTranslationScale(mat4.create(), n.rotation ?? quat.create(), n.translation ?? [0, 0, 0], n.scale ?? [1, 1, 1]));
    const world: (mat4 | undefined)[] = [];
    const at = (i: number, depth = 0): mat4 => {
      const done = world[i];
      if (done) return done;
      const parent = data.nodes[i].parent;
      // A broken hierarchy (a loop) stops at the node.
      const m = parent >= 0 && parent < data.nodes.length && depth < data.nodes.length
        ? mat4.multiply(mat4.create(), at(parent, depth + 1), local[i])
        : local[i];
      world[i] = m;
      return m;
    };
    return data.nodes.map((_, i) => at(i));
  }
}

