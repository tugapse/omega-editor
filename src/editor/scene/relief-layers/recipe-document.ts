/**
 * .relief documents: a recipe in the editor-document envelope, with painted
 * maps in the binary beside it. Reading checks every field, so a hand-edited
 * or damaged file gives a usable recipe or a clear error, never a crash later.
 */
import { kindOfType } from '@editor/components/asset-explorer/asset-kinds';
import { BlobArrays, BlobTable, packBlobs, readDocument, writeDocument } from '@editor/assets/editor-document';
import { reliefFrom } from '../terrain-generator';
import { LayerBlend, LayerShape, ReliefLayer, ReliefRecipe, TerrainEdge, layerId, newShape } from './layer-types';

const FORMAT = kindOfType('relief').document!;
const BLENDS: LayerBlend[] = ['replace', 'add', 'raise', 'carve'];
const EDGES: TerrainEdge[] = ['near', 'far', 'left', 'right'];

const num = (v: unknown, fallback: number, min = -Infinity, max = Infinity): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(Math.max(v, min), max) : fallback;
const str = (v: unknown, fallback: string): string => (typeof v === 'string' ? v : fallback);

/**
 * A shape from untrusted JSON.
 * @returns The shape, or null when its kind is unknown.
 */
function readShape(raw: any): LayerShape | null {
  const kind = raw?.kind;
  if (kind !== 'whole' && kind !== 'band' && kind !== 'blob' && kind !== 'path' && kind !== 'painted') return null;
  const d: any = newShape(kind);
  switch (kind) {
    case 'whole': return d;
    case 'band': return {
      kind, edge: EDGES.includes(raw.edge) ? raw.edge : d.edge,
      full: num(raw.full, d.full, 0, 2), reach: num(raw.reach, d.reach, 0, 2),
      from: num(raw.from, d.from, 0, 1), to: num(raw.to, d.to, 0, 1), fade: num(raw.fade, d.fade, 0, 1),
      wobble: num(raw.wobble, d.wobble, 0, 1), wobbleScale: num(raw.wobbleScale, d.wobbleScale, 0.001, 2), seed: num(raw.seed, d.seed),
    };
    case 'blob': return {
      kind, x: num(raw.x, d.x, -1, 2), z: num(raw.z, d.z, -1, 2), radius: num(raw.radius, d.radius, 0, 2), edge: num(raw.edge, d.edge, 0, 2),
      aspect: num(raw.aspect, d.aspect, 0.05, 20), rotation: num(raw.rotation, d.rotation), roughness: num(raw.roughness, d.roughness, 0, 1), seed: num(raw.seed, d.seed),
    };
    case 'path': {
      const points = Array.isArray(raw.points)
        ? raw.points.filter((p: unknown) => Array.isArray(p) && p.length >= 2).map((p: any[]) => [num(p[0], 0.5, -1, 2), num(p[1], 0.5, -1, 2)] as [number, number])
        : d.points;
      return { kind, points, width: num(raw.width, d.width, 0, 1), edge: num(raw.edge, d.edge, 0, 1), wobble: num(raw.wobble, d.wobble, 0, 1), seed: num(raw.seed, d.seed) };
    }
    case 'painted': return { kind, size: Math.round(num(raw.size, d.size, 2, 2048)), blob: str(raw.blob, d.blob) };
  }
  return null;
}

/**
 * A layer from untrusted JSON.
 * @returns The layer.
 */
function readLayer(raw: any, k: number): ReliefLayer {
  return {
    id: str(raw?.id, '') || layerId(),
    name: str(raw?.name, `Layer ${k + 1}`),
    visible: raw?.visible !== false,
    relief: reliefFrom(raw?.relief),
    blend: BLENDS.includes(raw?.blend) ? raw.blend : 'replace',
    strength: num(raw?.strength, 1, 0, 1),
    shapes: Array.isArray(raw?.shapes) ? raw.shapes.map(readShape).filter((s: LayerShape | null): s is LayerShape => !!s) : [],
  };
}

/**
 * Reads a .relief document.
 * @param text Its JSON.
 * @returns The recipe and the table of its binary (null when it has none).
 * @throws DocumentError when it is not a relief recipe or is newer than the editor.
 */
export function readRecipe(text: string): { recipe: ReliefRecipe; blobs: BlobTable | null } {
  const doc = readDocument<any>(text, FORMAT);
  const layers = Array.isArray(doc.data?.layers) ? doc.data.layers.map(readLayer) : [];
  return { recipe: { layers }, blobs: doc.blobs ?? null };
}

/**
 * Writes a .relief document.
 * @param recipe The recipe.
 * @param arrays Painted maps by name; only those a painted shape uses are kept.
 * @param binFile File name of the binary (in the recipe's folder).
 * @returns The JSON, and the binary's bytes when some map is kept.
 */
export function writeRecipe(recipe: ReliefRecipe, arrays: BlobArrays, binFile: string): { text: string; bytes: Uint8Array | null } {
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
export function binNameFor(recipeName: string): string {
  return `${recipeName}.bin`;
}
