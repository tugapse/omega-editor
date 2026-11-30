import { inject, Injectable } from '@angular/core';
import { instantiateModel, SceneEntity } from 'omega-game-engine';
import { LoadingService } from 'src/app/services/loading.service';
import { EditorService } from '../../services/editor.service';
import { SceneTreeService } from '../../services/scene-tree.service';
import { baseName, FileEntry } from './asset-paths';

/** Model files the engine can place in a scene. */
export const PLACEABLE_MODEL = /\.(fbx|dae)$/i;

export function isPlaceableModel(name: string): boolean {
  return PLACEABLE_MODEL.test(name);
}

/**
 * Puts project models in the open scene, from a double-click in the Asset
 * Explorer or a drop on the viewport.
 */
@Injectable({ providedIn: 'root' })
export class AssetPlacementService {
  private loading = inject(LoadingService);
  private editorService = inject(EditorService);
  private sceneTree = inject(SceneTreeService);

  /**
   * Places a model as an entity tree and selects its root. `files` are the
   * project's files: a COLLADA model's textures are found among them.
   * Throws with a readable message when the model cannot be read.
   */
  async placeModel(model: FileEntry, files: FileEntry[]): Promise<SceneEntity | null> {
    const scene = this.editorService.scene;
    if (!scene) return null;
    this.loading.show(`Importing ${model.name}...`);
    try {
      const { root } = await instantiateModel((scene as any).gl, `asset://${model.id}`, {
        name: model.name.replace(PLACEABLE_MODEL, ''),
        scene,
        resolveImage: (path) => this.resolveProjectImage(path, files),
      });
      this.placeInFrontOfCamera(root);
      this.editorService.onSceneUpdated.emit(scene);
      this.sceneTree.onEntitySelected.emit(root);
      return root;
    } finally {
      this.loading.hide();
    }
  }

  /**
   * A COLLADA model's textures are separate files ("textures/body.png"):
   * find a project file with the same name, preferring one whose folder path
   * also matches.
   */
  private resolveProjectImage(path: string, files: FileEntry[]): string | undefined {
    const name = baseName(path.replace(/\\/g, '/')).toLowerCase();
    const tail = path.replace(/\\/g, '/').toLowerCase();
    const matches = files.filter((f) => f.name.toLowerCase() === name);
    const best = matches.find((f) => f.path.toLowerCase().endsWith(tail)) ?? matches[0];
    return best ? `asset://${best.id}` : undefined;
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
