import { computed, inject, Injectable, signal } from '@angular/core';
import { instantiatePrefab, PrefabData, prefabFromEntity, SceneEntity } from 'omega-game-engine';
import { placeAfter, removeEntityTree, uniqueEntityName } from '@editor/scene/entity-tree';
import { EditorService } from './editor.service';
import { SceneTreeService } from './scene-tree.service';

/**
 * The editor's entity clipboard: a copy is a snapshot of the entity and its
 * children (later edits to them do not change it); a paste builds a new
 * copy with fresh ids. A cut also takes the entity out of the scene, and the
 * first paste after it keeps its ids (the entity moved).
 */
@Injectable({ providedIn: 'root' })
export class EntityClipboardService {
  private readonly editorService = inject(EditorService);
  private readonly sceneTree = inject(SceneTreeService);
  private readonly copied = signal<PrefabData | null>(null);
  /** The next paste is the cut entity itself: it keeps its ids. */
  private moving = false;

  readonly hasEntity = computed(() => this.copied() !== null);

  copy(entity: SceneEntity): void {
    this.copied.set(prefabFromEntity(entity));
    this.moving = false;
  }

  /** Copies the entity, then removes it (and its children) from the scene. */
  cut(entity: SceneEntity): void {
    const scene = this.editorService.scene;
    if (!scene) return;
    this.copy(entity);
    this.moving = true;
    removeEntityTree(scene, entity);
    this.editorService.onSceneUpdated.emit(scene);
    this.sceneTree.onEntitySelected.emit(undefined as unknown as SceneEntity);
  }

  /**
   * Makes a copy of the entity (and its children) right below it, under the
   * same parent, with a numbered name, and selects it. The clipboard is untouched.
   */
  async duplicate(entity: SceneEntity): Promise<SceneEntity | null> {
    const scene = this.editorService.scene;
    const gl = this.editorService.gl;
    if (!scene || !gl) return null;
    const { root } = await instantiatePrefab(gl, scene, prefabFromEntity(entity), {
      parent: entity.transform.parent ?? null,
      keepIds: false,
    });
    root.name = uniqueEntityName(scene.objects.filter((e) => e !== root).map((e) => e.name), entity.name);
    placeAfter(scene.objects, root, entity);
    this.editorService.onSceneUpdated.emit(scene);
    this.sceneTree.onEntitySelected.emit(root);
    return root;
  }

  /** Pastes the copy under `parent` (or at the top of the scene) and selects it. */
  async paste(parent: SceneEntity | null): Promise<SceneEntity | null> {
    const data = this.copied();
    const scene = this.editorService.scene;
    const gl = this.editorService.gl;
    if (!data || !scene || !gl) return null;
    const keepIds = this.moving;
    this.moving = false;
    const { root } = await instantiatePrefab(gl, scene, data, { parent: parent?.transform ?? null, keepIds });
    this.editorService.onSceneUpdated.emit(scene);
    this.sceneTree.onEntitySelected.emit(root);
    return root;
  }
}
