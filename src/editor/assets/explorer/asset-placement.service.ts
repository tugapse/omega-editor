import { inject, Injectable } from '@angular/core';
import { vec3 } from 'gl-matrix';
import { instantiatePrefab, SceneEntity, Transform } from 'omega-game-engine';
import { LoadingService } from 'src/app/services/loading.service';
import { EditorService } from '@editor/core/editor.service';
import { SceneTreeService } from '@editor/scene/tree/scene-tree.service';
import { FileEntry } from './asset-paths';
import { ModelImportService } from './model-import.service';
import { scoped } from '../../../i18n/i18n';
import { AudioEntities } from '@editor/scene/entities/audio-entities';

const tr = scoped('editor.asset_explorer.asset_placement');

/**
 * Puts prefabs in the open scene, from the Asset Explorer (double-click), a
 * drop on the viewport or a drop on the scene tree. A model is placed
 * through its prefab, which is made first when it has none; a sound, in a new
 * entity that plays it.
 * @injectable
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
   * @param file The file entry to place.
   * @param parent Optional Transform entity under which the copy will be placed.
   * @param at Optional world position where the entity should be placed.
   * @returns A Promise resolving to the newly created SceneEntity, or null if placement fails.
   */
  async place(file: FileEntry, parent?: Transform | null, at?: vec3): Promise<SceneEntity | null> {
    if (AudioEntities.isAudioFile(file)) return this.placeSound(file, parent, at);
    if (ModelImportService.isImportable(file.name)) {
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

  /**
   * Places a prefab asset into the scene.
   * @param prefab The file entry representing the prefab to place.
   * @param parent Optional Transform entity to parent the new entity under.
   * @param at Optional world position to place the entity at.
   * @returns A Promise resolving to the newly created SceneEntity, or null if placement fails.
   */
  async placePrefab(prefab: FileEntry, parent?: Transform | null, at?: vec3): Promise<SceneEntity | null> {
    const scene = this.editorService.scene;
    const gl = this.editorService.gl;
    if (!scene || !gl) return null;
    this.loading.show(tr('status.placing', { name: prefab.name }));
    try {
      const data = await this.imports.readPrefab(prefab);
      const { root } = await instantiatePrefab(gl, scene, data, { prefabUri: `asset://${prefab.id}`, parent: parent ?? null });
      this.settle(root, parent, at);
      return root;
    } finally {
      this.loading.hide();
    }
  }

  /**
   * Places a new entity that plays a sound.
   * @param file The audio file.
   * @param parent Optional Transform to put it under.
   * @param at Optional world position.
   * @returns The entity, or null without an open scene.
   */
  private placeSound(file: FileEntry, parent?: Transform | null, at?: vec3): SceneEntity | null {
    const scene = this.editorService.scene;
    if (!scene) return null;
    const entity = AudioEntities.createEmitter(AudioEntities.clipName(file.name), file);
    if (parent) entity.transform.setParent(parent);
    scene.addEntity(entity);
    this.settle(entity, parent, at);
    return entity;
  }

  /** Puts something new where it was dropped (or in front of the camera), and selects it. */
  private settle(root: SceneEntity, parent?: Transform | null, at?: vec3): void {
    if (!parent && at) root.transform.setWorldPosition(at[0], at[1], at[2]);
    else if (!parent) this.placeInFrontOfCamera(root);
    this.editorService.onSceneUpdated.emit(this.editorService.scene!);
    this.sceneTree.onEntitySelected.emit(root);
  }

  /**
   * Places the entity root at a position 4 meters in front of the editor camera,
   * constrained to the ground plane (y=0).
   * @param root The SceneEntity root to position.
   */
  private placeInFrontOfCamera(root: SceneEntity): void {
    const camera = this.editorService.camera;
    if (!camera) return;
    const eye = camera.transform.worldPosition;
    const f = camera.transform.forward;
    const flat = Math.hypot(f[0], f[2]) || 1;
    root.transform.setLocalPosition(eye[0] + (f[0] / flat) * 4, 0, eye[2] + (f[2] / flat) * 4);
  }

  /**
   * Files that can be placed in a scene: prefabs, models (through their prefab) and sounds (in an emitter).
   * @param file The file entry containing name and type.
   * @returns True if the file can be placed.
   */
  static isPlaceable(file: Pick<FileEntry, 'name' | 'type'>): boolean {
    return file.type === 'prefab' || /\.prefab$/i.test(file.name) || ModelImportService.isImportable(file.name) || AudioEntities.isAudioFile(file);
  }

  /**
   * @deprecated name kept for callers: models are placed through their prefab.
   * @param name The name of the model file.
   * @returns True if the model name corresponds to an importable model.
   */
  static isPlaceableModel(name: string) {
    return ModelImportService.isImportable(name);
  }
}