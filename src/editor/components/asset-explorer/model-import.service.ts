import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { isPrefabData, ModelColliderKind, modelToPrefab, PrefabData, PrefabImportSettings } from 'omega-game-engine';
import { AssetService } from 'src/app/api/services/asset.service';
import { EditorService } from '../../services/editor.service';
import { AssetsExplorerService } from './assets-explorer.service';
import { baseName, FileEntry, joinPath, parentPath, splitName } from './asset-paths';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.asset_explorer.model_import');

/** Model files the engine can read (and so import as prefabs). */
export const IMPORTABLE_MODEL = /\.(fbx|dae)$/i;

export function isImportableModel(name: string): boolean {
  return IMPORTABLE_MODEL.test(name);
}

export interface ModelImportReport {
  model: FileEntry;
  /** The prefab asset made or updated (null when the import failed). */
  prefab: { id: string; path: string } | null;
  settings: PrefabImportSettings;
  missingTextures: string[];
  meshCount: number;
  materialCount: number;
  clipCount: number;
  /** True when an existing prefab was updated (its id kept, so scenes keep pointing at it). */
  reimported: boolean;
  error?: string;
}

const AUTO_IMPORT_KEY = 'omega.assetExplorer.autoImportModels';

/**
 * Imports 3D models as prefabs: reads the model with the engine
 * (`modelToPrefab`) and saves `<name>.prefab` next to it. A model that
 * already has a prefab updates it in place (same id), with the settings it
 * was imported with unless new ones are given.
 */
@Injectable({ providedIn: 'root' })
export class ModelImportService {
  private api = inject(AssetService);
  private editor = inject(EditorService);
  private explorer = inject(AssetsExplorerService);

  /** Whether uploads of models create their prefab (remembered in this browser). */
  get autoImport(): boolean {
    try {
      return localStorage.getItem(AUTO_IMPORT_KEY) !== 'false';
    } catch {
      return true;
    }
  }

  set autoImport(on: boolean) {
    try {
      localStorage.setItem(AUTO_IMPORT_KEY, String(on));
    } catch {
      /* not remembered */
    }
  }

  /**
   * The prefab made from `model`: a prefab file that refers to it, preferring
   * one next to it with the same base name.
   */
  async prefabFor(model: FileEntry): Promise<FileEntry | null> {
    const users = await this.explorer.loadUsages(model);
    const prefabs = users.filter((u) => u.type === 'prefab' || /\.prefab$/i.test(u.name));
    if (!prefabs.length) return null;
    const expected = joinPath(parentPath(model.path), splitName(model.name).base + '.prefab').toLowerCase();
    const live = prefabs.map((p) => this.explorer.findFile(p.id) ?? p);
    return live.find((p) => p.path.toLowerCase() === expected) ?? live[0];
  }

  /** Reads and parses a prefab asset. */
  async readPrefab(prefab: FileEntry): Promise<PrefabData> {
    const projectId = this.explorer.projectId();
    if (!projectId) throw new Error(tr('error.no_project_open'));
    const text = await firstValueFrom(this.api.getTextAssetContent(projectId, prefab.id));
    const data = JSON.parse(text);
    if (!isPrefabData(data)) throw new Error(tr('error.not_a_prefab', { name: prefab.name }));
    return data;
  }

  /**
   * Imports one model. `settings` replaces the import settings (otherwise
   * those of its existing prefab, or the defaults).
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
      if (existing && !settings) {
        try {
          report.settings = (await this.readPrefab(existing)).source?.settings ?? {};
        } catch {
          /* unreadable prefab: import with defaults and overwrite it */
        }
      }
      const s = report.settings;
      const result = await modelToPrefab(gl, `asset://${model.id}`, {
        name: splitName(model.name).base,
        scale: s.scale,
        collider: s.collider as ModelColliderKind | undefined,
        textureMap: s.textureMap,
        sha256: model.sha256 || undefined,
        resolveImage: (path) => this.resolveProjectImage(path),
      });
      const text = JSON.stringify(result.prefab);
      if (existing) {
        await firstValueFrom(this.api.updateRawAssetContent(projectId, existing.id, { text }));
        report.prefab = { id: existing.id, path: existing.path };
        report.reimported = true;
      } else {
        const name = splitName(model.name).base + '.prefab';
        const file = new File([text], name, { type: 'application/json' });
        const created = await firstValueFrom(this.api.uploadAsset(projectId, file, `${parentPath(model.path)}/`, 'prefab', 'rename'));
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

  /** Imports several models one after the other (they share the GPU and the network). */
  async importModels(models: FileEntry[]): Promise<ModelImportReport[]> {
    const reports: ModelImportReport[] = [];
    for (const model of models) reports.push(await this.importModel(model));
    return reports;
  }

  /**
   * A COLLADA model's textures are separate files ("textures/body.png"):
   * find a project image with the same name, preferring one whose folder
   * path also matches.
   */
  resolveProjectImage(path: string): string | undefined {
    const normalized = path.replace(/\\/g, '/');
    const name = baseName(normalized).toLowerCase();
    const tail = normalized.toLowerCase();
    const matches = this.explorer.files().filter((f) => f.name.toLowerCase() === name);
    const best = matches.find((f) => f.path.toLowerCase().endsWith(tail)) ?? matches[0];
    return best ? `asset://${best.id}` : undefined;
  }
}
