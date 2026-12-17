/**
 * .relief documents: a recipe in the editor-document envelope, with painted
 * maps in the binary beside it. Reading checks every field, so a hand-edited
 * or damaged file gives a usable recipe or a clear error, never a crash later.
 */
import { kindOfType } from '@editor/components/asset-explorer/asset-kinds';
import { BlobArrays, BlobTable, packBlobs, readDocument, writeDocument } from '@editor/assets/editor-document';
import { LayerBlend, LayerShape, ReliefLayer, ReliefRecipe, TerrainEdge } from './layer-types';
import { LayerParts } from './layer-parts';
import { ReliefOptions } from '../terrain-generator';

const FORMAT = kindOfType('relief').document!;
const BLENDS: LayerBlend[] = ['replace', 'add', 'raise', 'carve'];
const EDGES: TerrainEdge[] = ['near', 'far', 'left', 'right'];

/** Reads and writes .relief documents. */
export class RecipeDocument {
  /**
   * Reads a .relief document.
   * @param text Its JSON.
   * @returns The recipe and the table of its binary (null when it has none).
   * @throws DocumentError when it is not a relief recipe or is newer than the editor.
   */
  static read(text: string): { recipe: ReliefRecipe; blobs: BlobTable | null } {
    const doc = readDocument<any>(text, FORMAT);
    const layers = Array.isArray(doc.data?.layers) ? doc.data.layers.map(RecipeDocument.readLayer) : [];
    return { recipe: { layers }, blobs: doc.blobs ?? null };
  }

  /**
   * Writes a .relief document.
   * @param recipe The recipe.
   * @param arrays Painted maps by name; only those a painted shape uses are kept.
   * @param binFile File name of the binary (in the recipe's folder).
   * @returns The JSON, and the binary's bytes when some map is kept.
   */
  static write(recipe: ReliefRecipe, arrays: BlobArrays, binFile: string): { text: string; bytes: Uint8Array | null } {
    const used: BlobArrays = {};
    for (const l of recipe.layers) for (const s of l.shapes) if (s.kind === 'painted' && arrays[s.blob]) used[s.blob] = arrays[s.blob];
    if (Object.keys(used).length === 0) return { text: writeDocument(FORMAT, recipe), bytes: null };
    const { bytes, table } = packBlobs(used, binFile);
    return { text: writeDocument(FORMAT, recipe, table), bytes };
  }

  /**
   * The binary's name for a recipe file: "Valley.relief" → "Valley.relief.bin".
   * @param recipeName The recipe's file name.
   * @returns The binary's file name.
   */
  static binName(recipeName: string): string {
    return `${recipeName}.bin`;
  }

  /**
   * A layer from untrusted JSON.
   * @returns The layer.
   */
  private static readLayer(raw: any, k: number): ReliefLayer {
    return {
      id: RecipeDocument.text(raw?.id, '') || LayerParts.id(),
      name: RecipeDocument.text(raw?.name, `Layer ${k + 1}`),
      visible: raw?.visible !== false,
      relief: ReliefOptions.from(raw?.relief),
      blend: BLENDS.includes(raw?.blend) ? raw.blend : 'replace',
      strength: RecipeDocument.number(raw?.strength, 1, 0, 1),
      shapes: Array.isArray(raw?.shapes) ? raw.shapes.map(RecipeDocument.readShape).filter((s: LayerShape | null): s is LayerShape => !!s) : [],
    };
  }

  /**
   * A shape from untrusted JSON.
   * @returns The shape, or null when its kind is unknown.
   */
  private static readShape(raw: any): LayerShape | null {
    const kind = raw?.kind;
    if (kind !== 'whole' && kind !== 'band' && kind !== 'blob' && kind !== 'path' && kind !== 'painted') return null;
    const d: any = LayerParts.shape(kind);
    switch (kind) {
      case 'whole': return d;
      case 'band': return {
        kind, edge: EDGES.includes(raw.edge) ? raw.edge : d.edge,
        full: RecipeDocument.number(raw.full, d.full, 0, 2), reach: RecipeDocument.number(raw.reach, d.reach, 0, 2),
        from: RecipeDocument.number(raw.from, d.from, 0, 1), to: RecipeDocument.number(raw.to, d.to, 0, 1), fade: RecipeDocument.number(raw.fade, d.fade, 0, 1),
        wobble: RecipeDocument.number(raw.wobble, d.wobble, 0, 1), wobbleScale: RecipeDocument.number(raw.wobbleScale, d.wobbleScale, 0.001, 2), seed: RecipeDocument.number(raw.seed, d.seed),
      };
      case 'blob': return {
        kind, x: RecipeDocument.number(raw.x, d.x, -1, 2), z: RecipeDocument.number(raw.z, d.z, -1, 2), radius: RecipeDocument.number(raw.radius, d.radius, 0, 2), edge: RecipeDocument.number(raw.edge, d.edge, 0, 2),
        aspect: RecipeDocument.number(raw.aspect, d.aspect, 0.05, 20), rotation: RecipeDocument.number(raw.rotation, d.rotation), roughness: RecipeDocument.number(raw.roughness, d.roughness, 0, 1), seed: RecipeDocument.number(raw.seed, d.seed),
      };
      case 'path': {
        const points = Array.isArray(raw.points)
          ? raw.points.filter((p: unknown) => Array.isArray(p) && p.length >= 2).map((p: any[]) => [RecipeDocument.number(p[0], 0.5, -1, 2), RecipeDocument.number(p[1], 0.5, -1, 2)] as [number, number])
          : d.points;
        return { kind, points, width: RecipeDocument.number(raw.width, d.width, 0, 1), edge: RecipeDocument.number(raw.edge, d.edge, 0, 1), wobble: RecipeDocument.number(raw.wobble, d.wobble, 0, 1), seed: RecipeDocument.number(raw.seed, d.seed) };
      }
      case 'painted': return { kind, size: Math.round(RecipeDocument.number(raw.size, d.size, 2, 2048)), blob: RecipeDocument.text(raw.blob, d.blob) };
    }
    return null;
  }

  private static number(v: unknown, fallback: number, min = -Infinity, max = Infinity): number {
    return typeof v === 'number' && Number.isFinite(v) ? Math.min(Math.max(v, min), max) : fallback;
  }

  private static text(v: unknown, fallback: string): string {
    return (typeof v === 'string' ? v : fallback);
  }
}

