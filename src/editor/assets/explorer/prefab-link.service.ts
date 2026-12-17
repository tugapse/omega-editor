import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  instanceOverrides,
  isPrefabData,
  isPrefabInstance,
  overrideCount,
  PrefabData,
  prefabFromInstance,
  refreshPrefabInstance,
  refreshPrefabInstances,
  Scene,
  SceneEntity,
  updateInstanceOverrides,
} from 'omega-game-engine';
import { AssetService } from 'src/app/api/services/asset.service';
import { EditorService } from '@editor/core/editor.service';
import { EditorStateService } from '@editor/core/editor-state.service';
import { SceneTreeService } from '@editor/scene/tree/scene-tree.service';
import { TextureRefs } from '@editor/assets/texture-refs';

/**
 * Keeps prefab instances in scenes linked to their prefabs: brings them up
 * to date when a scene opens, stores their overrides before the scene is
 * saved, and offers Revert / Apply to prefab / Unlink.
 * @injectable
 */
@Injectable({ providedIn: 'root' })
export class PrefabLinkService {
  private api = inject(AssetService);
  private editor = inject(EditorService);
  private state = inject(EditorStateService);
  private sceneTree = inject(SceneTreeService);

  /**
   * Reads a prefab by URI (`asset://<id>`); null when it is gone or not a prefab.
   * @param uri The URI of the prefab asset.
   * @returns A Promise resolving to the PrefabData or null.
   */
  async read(uri: string): Promise<PrefabData | null> {
    const id = TextureRefs.assetId(uri);
    const projectId = this.state.activeProject()?.id;
    if (!id || !projectId) return null;
    try {
      const data = JSON.parse(await firstValueFrom(this.api.getTextAssetContent(projectId, id)));
      return isPrefabData(data) ? data : null;
    } catch {
      return null;
    }
  }

  /**
   * After a scene opens: rebuilds the instances whose prefab changed. Returns how many.
   * @param scene The scene to refresh.
   * @returns A Promise resolving to the number of rebuilt instances.
   */
  async refreshScene(scene: Scene): Promise<number> {
    const gl = this.editor.gl;
    if (!gl || !scene.objects.some((e) => isPrefabInstance(e))) return 0;
    const rebuilt = await refreshPrefabInstances(gl, scene, (uri) => this.read(uri));
    if (rebuilt.length) this.editor.onSceneUpdated.emit(scene);
    return rebuilt.length;
  }

  /**
   * Before a scene is saved: stores each instance's overrides (against its current prefab).
   * @param scene The scene whose overrides are to be stored.
   * @returns A Promise that resolves when all overrides have been stored.
   */
  async storeOverrides(scene: Scene): Promise<void> {
    const roots = scene.objects.filter((e) => isPrefabInstance(e));
    const cache = new Map<string, Promise<PrefabData | null>>();
    for (const root of roots) {
      if (!cache.has(root.prefabUri)) cache.set(root.prefabUri, this.read(root.prefabUri));
      const data = await cache.get(root.prefabUri)!;
      if (data) updateInstanceOverrides(root, data);
    }
  }

  /**
   * How many changes an instance has, not counting where it is (null when its prefab cannot be read).
   * @param root The scene entity instance to check.
   * @returns A Promise resolving to the count of overrides, or null if the prefab cannot be read.
   */
  async overrideCount(root: SceneEntity): Promise<number | null> {
    const data = await this.read(root.prefabUri);
    if (!data) return null;
    const o = instanceOverrides(root, data);
    const placement = o.changes.filter((c) => c.target === data.root && c.path[0] === 'transform').length;
    return overrideCount(o) - placement;
  }

  /**
   * Drops the instance's changes (keeps where it is).
   * @param root The scene entity instance to revert.
   * @returns A Promise resolving to the reverted SceneEntity, or null on failure.
   */
  async revert(root: SceneEntity): Promise<SceneEntity | null> {
    const data = await this.read(root.prefabUri);
    const scene = this.editor.scene;
    const gl = this.editor.gl;
    if (!data || !scene || !gl) return null;
    const { root: fresh } = await refreshPrefabInstance(gl, scene, root, data, { previous: data, keep: 'rootTransform' });
    this.afterChange(scene, fresh);
    return fresh;
  }

  /**
   * Writes the instance's changes into the prefab, then brings the other
   * instances of the open scene up to date (other scenes follow when they open).
   * @param root The scene entity instance to apply changes to the prefab.
   * @returns A Promise resolving to the updated SceneEntity, or null on failure.
   */
  async applyToPrefab(root: SceneEntity): Promise<SceneEntity | null> {
    const id = TextureRefs.assetId(root.prefabUri);
    const projectId = this.state.activeProject()?.id;
    const previous = await this.read(root.prefabUri);
    const scene = this.editor.scene;
    const gl = this.editor.gl;
    if (!id || !projectId || !previous || !scene || !gl) return null;
    const next = prefabFromInstance(root, previous);
    await firstValueFrom(this.api.updateRawAssetContent(projectId, id, { text: JSON.stringify(next) }));
    let selected: SceneEntity = root;
    for (const other of scene.objects.filter((e) => isPrefabInstance(e) && e.prefabUri === root.prefabUri)) {
      // This instance now matches the prefab: rebuilt with no overrides but its place.
      const keep = other === root ? 'rootTransform' : 'all';
      const { root: fresh } = await refreshPrefabInstance(gl, scene, other, next, { previous, keep });
      if (other === root) selected = fresh;
    }
    this.afterChange(scene, selected);
    return selected;
  }

  /**
   * Keeps the entities as they are and forgets the prefab.
   * @param root The scene entity instance to unlink from its prefab.
   */
  unlink(root: SceneEntity): void {
    root.prefabUri = '';
    root.prefabIds = {};
    root.prefabOverrides = null;
    root.prefabHash = '';
    const scene = this.editor.scene;
    if (scene) this.afterChange(scene, root);
  }

  /**
   * Notifies the editor and scene tree that a change has occurred on the scene.
   * @param scene The scene object that was modified.
   * @param select The entity that was selected or affected by the change.
   */
  private afterChange(scene: Scene, select: SceneEntity): void {
    this.editor.onSceneUpdated.emit(scene);
    this.sceneTree.onEntitySelected.emit(select);
  }
}