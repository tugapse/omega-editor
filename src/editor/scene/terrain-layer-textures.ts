import {
  builtinTextureUrl,
  LoadedImage,
  MAX_TERRAIN_LAYERS,
  ResourceLoader,
  TerrainMaterial,
  TextureArray,
} from 'omega-game-engine';
import { assetIdFromUri } from './texture-refs';

const syncedVersion = new WeakMap<TerrainMaterial, number>();

/** Whether a layer texture URI needs the editor's resource loader (project asset or built-in). */
export function needsEditorTextureLoader(uri: string | undefined): uri is string {
  return !!uri && (!!assetIdFromUri(uri) || !!builtinTextureUrl(uri));
}

/**
 * Ensures TerrainMaterial layers using editor-managed URIs (`asset://` or `builtin://`)
 * are loaded through the editor's ResourceLoader (authenticated HttpClient) and
 * uploaded into the material's WebGL TextureArrays.
 *
 * O(1) when `material.textureVersion` has not changed since the last sync.
 */
export function syncTerrainLayerTextures(
  gl: WebGL2RenderingContext,
  material: TerrainMaterial,
  loader: ResourceLoader,
  onLoaded?: () => void,
): void {
  const version = material.textureVersion;
  if (syncedVersion.get(material) === version) return;
  syncedVersion.set(material, version);

  const layers = material.layers.slice(0, MAX_TERRAIN_LAYERS);
  const hasCustom = layers.some(
    (l) => needsEditorTextureLoader(l.albedoUri) || needsEditorTextureLoader(l.normalUri),
  );
  if (!hasCustom) return;

  const arrays = material.textures(gl);
  layers.forEach((layer, i) => {
    if (needsEditorTextureLoader(layer.albedoUri)) {
      void uploadLayerImage(material, version, arrays.albedo, i, layer.albedoUri, loader, onLoaded);
    }
    if (needsEditorTextureLoader(layer.normalUri)) {
      void uploadLayerImage(material, version, arrays.normal, i, layer.normalUri, loader, onLoaded);
    }
  });
}

async function uploadLayerImage(
  material: TerrainMaterial,
  expectedVersion: number,
  target: TextureArray,
  layerIndex: number,
  uri: string,
  loader: ResourceLoader,
  onLoaded?: () => void,
): Promise<void> {
  if (typeof document === 'undefined') return;
  let img: LoadedImage;
  try {
    img = await loader.loadImage(uri);
  } catch (err) {
    console.warn(`[terrain] Could not load layer texture ${uri}`, err);
    return;
  }

  try {
    // Bail out if the material rebuilt its TextureArrays while this image was loading.
    if (material.textureVersion !== expectedVersion) return;
    const size = target.size;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(img as CanvasImageSource, 0, 0, size, size);
    target.setLayer(layerIndex, ctx.getImageData(0, 0, size, size).data);
    target.generateMipmaps();
    onLoaded?.();
  } finally {
    if ('close' in img && typeof img.close === 'function') {
      img.close();
    }
  }
}
