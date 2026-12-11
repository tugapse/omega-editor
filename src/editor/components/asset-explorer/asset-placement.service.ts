import { inject, Injectable } from '@angular/core';
import { vec3 } from 'gl-matrix';
import { instantiatePrefab, SceneEntity, Transform } from 'omega-game-engine';
import { LoadingService } from 'src/app/services/loading.service';
import { EditorService } from '../../services/editor.service';
import { SceneTreeService } from '../../services/scene-tree.service';
import { FileEntry } from './asset-paths';
import { isImportableModel, ModelImportService } from './model-import.service';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.asset_explorer.asset_placement');

/** Files that can be placed in a scene: prefabs, and models (through their prefab). */
export function isPlaceable(file: Pick<FileEntry, 'name' | 'type'>): boolean {
  return file.type === 'prefab' || /\.prefab$/i.test(file.name) || isImportableModel(file.name);
}

/** @deprecated name kept for callers: models are placed through their prefab. */
export const isPlaceableModel = (name: string) => isImportableModel(name);

/**
 * Puts prefabs in the open scene, from the Asset Explorer (double-click), a
 * drop on the viewport or a drop on the scene tree. A model is placed
 * through its prefab, which is made first when it has none.
 */
@Injectable({ providedIn: 'root' })
export class AssetPlacementService {
  private loading = inject(LoadingService);
  private editorService = inject(EditorService);
  private sceneTree = inject(SceneTreeService);
  private imports = inject(ModelImportService);

  /**
   * Places a prefab, or a model's prefab, and selects it. With `parent` the
   * copy goes under that entity; otherwise at `at` (world), or in front of
   * the editor camera. Throws with a readable message when it cannot be placed.
   */
  async place(file: FileEntry, parent?: Transform | null, at?: vec3): Promise<SceneEntity | null> {
    if (isImportableModel(file.name)) {
      let prefab = await this.imports.prefabFor(file);
      if (!prefab) {
        this.loading.show(tr('status.importing', { name: file.name }));
        try {
          const report = await this.imports.importModel(file);
          if (report.error || !report.prefab) throw new Error(report.error ?? tr('error.model_import_failed'));
          prefab = { ...file, id: report.prefab.id, path: report.prefab.path, name: report.prefab.path.split('/').pop()!, type: 'prefab' };
        } finally {
          this.loading.hide();
        }
      }
      return this.placePrefab(prefab, parent, at);
    }
    return this.placePrefab(file, parent, at);
  }

  async placePrefab(prefab: FileEntry, parent?: Transform | null, at?: vec3): Promise<SceneEntity | null> {
    const scene = this.editorService.scene;
    const gl = this.editorService.gl;
    if (!scene || !gl) return null;
    this.loading.show(tr('status.placing', { name: prefab.name }));
    try {
      const data = await this.imports.readPrefab(prefab);
      const { root } = await instantiatePrefab(gl, scene, data, { prefabUri: `asset://${prefab.id}`, parent: parent ?? null });
      if (!parent && at) root.transform.setWorldPosition(at[0], at[1], at[2]);
      else if (!parent) this.placeInFrontOfCamera(root);
      this.editorService.onSceneUpdated.emit(scene);
      this.sceneTree.onEntitySelected.emit(root);
      return root;
    } finally {
      this.loading.hide();
    }
  }

  /** On the ground (y = 0), 4 m in front of the editor camera. */
  private placeInFrontOfCamera(root: SceneEntity): void {
    const camera = this.editorService.camera;
    if (!camera) return;
    const eye = camera.transform.worldPosition;
    const f = camera.transform.forward;
    const flat = Math.hypot(f[0], f[2]) || 1;
    root.transform.setLocalPosition(eye[0] + (f[0] / flat) * 4, 0, eye[2] + (f[2] / flat) * 4);
  }
}
