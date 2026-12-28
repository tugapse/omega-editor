import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ModelColliderKind, PrefabData, PrefabIdMatch, PrefabImportSettings, Prefabs } from 'omega-game-engine';
import { AssetService } from 'src/app/api/services/asset.service';
import { EditorService } from '@editor/core/editor.service';
import { AssetsExplorerService } from './assets-explorer.service';
import { FileEntry, AssetPaths } from './asset-paths';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.asset_explorer.model_import');

/**
 * Model files the engine can read (and so import as prefabs). Not .gltf: its data is often in a
 * .bin file beside it, which the engine does not load; a .glb has everything inside.
 */
export const IMPORTABLE_MODEL = /\.(fbx|dae|glb|obj)$/i;

/**
 * Defines the report structure returned after attempting to import a model.
 */
export interface ModelImportReport {
  /** The original model file entry. */
  model: FileEntry;
  /** The prefab asset made or updated (null when the import failed). */
  prefab: { id: string; path: string } | null;
  /** The settings used for the prefab import. */
  settings: PrefabImportSettings;
  /** List of textures that were missing during the import process. */
  missingTextures: string[];
  /** The count of meshes contained in the imported model. */
  meshCount: number;
  /** The count of materials contained in the imported model. */
  materialCount: number;
  /** The count of animation clips contained in the imported model. */
  clipCount: number;
  /** True when an existing prefab was updated (its id kept, so scenes keep pointing at it). */
  reimported: boolean;
  /** An error message if the import failed. */
  error?: string;
}

const AUTO_IMPORT_KEY = 'omega.assetExplorer.autoImportModels';

/**
 * Imports 3D models as prefabs: reads the model with the engine
 * (`Prefabs.fromModel`) and saves `<name>.prefab` next to it. A model that
 * already has a prefab updates it in place (same id), with the settings it
 * was imported with unless new ones are given.
 * @injectable
 */
@Injectable({ providedIn: 'root' })
export class ModelImportService {
  private api = inject(AssetService);
  private editor = inject(EditorService);
  private explorer = inject(AssetsExplorerService);

  /**
   * Gets whether uploads of models automatically create their prefab.
   * This setting is persisted in local storage.
   * @returns True if auto-import is enabled, false otherwise.
   */
  get autoImport(): boolean {
    try {
      return localStorage.getItem(AUTO_IMPORT_KEY) !== 'false';
    } catch {
      return true;
    }
  }

  /**
   * Sets whether uploads of models automatically create their prefab.
   * @param on True to enable auto-import, false to disable.
   */
  set autoImport(on: boolean) {
    try {
      localStorage.setItem(AUTO_IMPORT_KEY, String(on));
    } catch {
      /* not remembered */
    }
  }

  /**
   * Finds the existing prefab associated with a given model file.
   * It prefers a prefab located next to the model with the same base name.
   * @param model The model file entry.
   * @returns A promise that resolves to the FileEntry of the prefab, or null if none is found.
   */
  async prefabFor(model: FileEntry): Promise<FileEntry | null> {
    const users = await this.explorer.loadUsages(model);
    const prefabs = users.filter((u) => u.type === 'prefab' || /\.prefab$/i.test(u.name));
    if (!prefabs.length) return null;
    const expected = AssetPaths.join(AssetPaths.parent(model.path), AssetPaths.split(model.name).base + '.prefab').toLowerCase();
    const live = prefabs.map((p) => this.explorer.findFile(p.id) ?? p);
    return live.find((p) => p.path.toLowerCase() === expected) ?? live[0];
  }

  /**
   * Reads and parses the content of a prefab asset file.
   * @param prefab The FileEntry of the prefab to read.
   * @returns A promise that resolves to the parsed PrefabData.
   * @throws Error if no project is open or if the asset content is not valid prefab data.
   */
  async readPrefab(prefab: FileEntry): Promise<PrefabData> {
    const projectId = this.explorer.projectId();
    if (!projectId) throw new Error(tr('error.no_project_open'));
    const text = await firstValueFrom(this.api.getTextAssetContent(projectId, prefab.id));
    const data = JSON.parse(text);
    if (!Prefabs.isData(data)) throw new Error(tr('error.not_a_prefab', { name: prefab.name }));
    return data;
  }

  /**
   * Imports one model. `settings` replaces the import settings (otherwise
   * those of its existing prefab, or the defaults).
   * @param model The model file to import.
   * @param settings Optional settings to override the default or existing prefab settings.
   * @returns A promise that resolves to a ModelImportReport detailing the outcome.
   */
  async importModel(model: FileEntry, settings?: PrefabImportSettings): Promise<ModelImportReport> {
    const projectId = this.explorer.projectId();
    const gl = this.editor.gl;
    const report: ModelImportReport = {
      model,
      prefab: null,
      settings: settings ?? {},
      missingTextures: [],
      meshCount: 0,
      materialCount: 0,
      clipCount: 0,
      reimported: false,
    };
    if (!projectId || !gl) {
      report.error = tr('error.open_scene_required');
      return report;
    }
    try {
      const existing = await this.prefabFor(model);
      let previous: PrefabData | null = null;
      if (existing) {
        try {
          previous = await this.readPrefab(existing);
          if (!settings) report.settings = previous.source?.settings ?? {};
        } catch {
          /* unreadable prefab: import with defaults and overwrite it */
        }
      }
      const s = report.settings;
      const result = await Prefabs.fromModel(gl, `asset://${model.id}`, {
        name: AssetPaths.split(model.name).base,
        scale: s.scale,
        collider: s.collider as ModelColliderKind | undefined,
        textureMap: s.textureMap,
        sha256: model.sha256 || undefined,
        resolveImage: (path) => this.resolveProjectImage(path),
      });
      // The ids of the prefab it replaces: the scenes' instances keep their overrides.
      const prefab = previous ? PrefabIdMatch.keepIds(previous, result.prefab) : result.prefab;
      const text = JSON.stringify(prefab);
      if (existing) {
        await firstValueFrom(this.api.updateRawAssetContent(projectId, existing.id, { text }));
        report.prefab = { id: existing.id, path: existing.path };
        report.reimported = true;
      } else {
        const name = AssetPaths.split(model.name).base + '.prefab';
        const file = new File([text], name, { type: 'application/json' });
        const created = await firstValueFrom(this.api.uploadAsset(projectId, file, `${AssetPaths.parent(model.path)}/`, 'prefab', 'rename'));
        report.prefab = { id: created.id, path: created.virtualPath };
      }
      Object.assign(report, {
        missingTextures: result.missingTextures,
        meshCount: result.meshCount,
        materialCount: result.materialCount,
        clipCount: result.clipCount,
      });
    } catch (err) {
      console.error(`Cannot import ${model.name}`, err);
      report.error = (err as Error)?.message || tr('error.import_failed');
    }
    return report;
  }

  /**
   * Imports several models one after the other (they share the GPU and the network).
   * @param models An array of FileEntry objects representing the models to import.
   * @returns A promise that resolves to an array of ModelImportReport objects.
   */
  async importModels(models: FileEntry[]): Promise<ModelImportReport[]> {
    const reports: ModelImportReport[] = [];
    for (const model of models) reports.push(await this.importModel(model));
    return reports;
  }

  /**
   * A COLLADA model's textures are separate files ("textures/body.png"):
   * find a project image with the same name, preferring one whose folder
   * path also matches.
   * @param path The texture path provided by the model import process.
   * @returns A string referencing the asset ID if a match is found, or undefined.
   */
  resolveProjectImage(path: string): string | undefined {
    const normalized = path.replace(/\\/g, '/');
    const name = AssetPaths.baseName(normalized).toLowerCase();
    const tail = normalized.toLowerCase();
    const matches = this.explorer.files().filter((f) => f.name.toLowerCase() === name);
    const best = matches.find((f) => f.path.toLowerCase().endsWith(tail)) ?? matches[0];
    return best ? `asset://${best.id}` : undefined;
  }

  /**
   * Checks if a given file name matches the pattern for an importable 3D model.
   * @param name The name of the file to check.
   * @returns True if the name matches an importable model extension, false otherwise.
   */
  static isImportable(name: string): boolean {
    return IMPORTABLE_MODEL.test(name);
  }
}