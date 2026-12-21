import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ColorMaterial, MaterialAssets, MeshRendererBehaviour, Scene } from 'omega-game-engine';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { AssetKinds } from '@editor/assets/explorer/asset-kinds';
import { AssetPaths } from '@editor/assets/explorer/asset-paths';
import { ASSET_URI_PREFIX } from '@editor/assets/texture-refs';

/** A material file just made. */
export interface CreatedMaterial {
  id: string;
  path: string;
  /** Its `asset://` URI. */
  uri: string;
}

/**
 * Reads and writes material files (`.mat`) through the asset API. A material
 * file holds the engine's JSON of the material: the game reads it as it is.
 */
@Injectable({ providedIn: 'root' })
export class MaterialFilesService {
  private readonly api = inject(AssetService);
  private readonly explorer = inject(AssetsExplorerService);
  /** The text each file had when last written, by URI: what saving the scene compares with. */
  private readonly written = new Map<string, string>();

  /**
   * Writes a new material file with a free name.
   * @param folder The folder ('' for the kind's folder).
   * @param name The name without extension.
   */
  async create(projectId: string, folder: string, name: string, material: ColorMaterial): Promise<CreatedMaterial> {
    const where = folder || AssetKinds.ofType('material').folder || '';
    const fileName = AssetPaths.free(`${name}.mat`, this.explorer.namesIn(where));
    const text = MaterialAssets.text(material);
    const file = new File([text], fileName, { type: 'application/json' });
    const created = await firstValueFrom(this.api.uploadAsset(projectId, file, where ? `${where}/` : '', 'material', 'rename'));
    const uri = `${ASSET_URI_PREFIX}${created.id}`;
    this.written.set(uri, text);
    await this.explorer.refresh();
    return { id: created.id, path: created.virtualPath, uri };
  }

  /** Writes a shared material over its file. */
  async save(projectId: string, material: ColorMaterial): Promise<void> {
    const uri = material.assetUri;
    if (!uri.startsWith(ASSET_URI_PREFIX)) throw new Error(`Not a project material: ${uri}`);
    const text = MaterialAssets.text(material);
    await firstValueFrom(this.api.updateRawAssetContent(projectId, uri.slice(ASSET_URI_PREFIX.length), { text }));
    this.written.set(uri, text);
  }

  /** Whether a shared material differs from what was last written of it. */
  changed(material: ColorMaterial): boolean {
    return !!material.assetUri && this.written.get(material.assetUri) !== MaterialAssets.text(material);
  }

  /** Remembers a shared material as its file has it (just loaded). */
  remember(material: ColorMaterial): void {
    if (material.assetUri && !this.written.has(material.assetUri)) this.written.set(material.assetUri, MaterialAssets.text(material));
  }

  /**
   * Writes every material file the scene's renderers draw with and that changed.
   * @returns How many were written.
   */
  async saveChanged(projectId: string, scene: Scene): Promise<number> {
    let count = 0;
    for (const material of sharedMaterials(scene)) {
      if (!this.changed(material)) continue;
      await this.save(projectId, material);
      count++;
    }
    return count;
  }
}

/** The renderers of a scene, every one. */
export function renderersOf(scene: Scene | undefined): MeshRendererBehaviour[] {
  return (scene?.objects ?? []).flatMap((e) => e.behaviours.filter((b): b is MeshRendererBehaviour => b instanceof MeshRendererBehaviour));
}

/** The material files the scene's renderers draw with (loaded, not the scene's copies). */
export function sharedMaterials(scene: Scene | undefined): Set<ColorMaterial> {
  const out = new Set<ColorMaterial>();
  for (const renderer of renderersOf(scene)) {
    const material = renderer.shader?.material as ColorMaterial | undefined;
    if (renderer.materialAssetUri && material) out.add(material);
  }
  return out;
}
