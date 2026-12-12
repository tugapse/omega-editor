import { computed, inject, Injectable, signal } from '@angular/core';
import { instantiatePrefab, PrefabData, prefabFromEntity, SceneEntity } from 'omega-game-engine';
import { EditorService } from './editor.service';
import { SceneTreeService } from './scene-tree.service';

/**
 * The editor's entity clipboard: a copy is a snapshot of the entity and its
 * children (later edits to them do not change it); a paste builds a new
 * copy with fresh ids.
 */
@Injectable({ providedIn: 'root' })
export class EntityClipboardService {
  private readonly editorService = inject(EditorService);
  private readonly sceneTree = inject(SceneTreeService);
  private readonly copied = signal<PrefabData | null>(null);

  readonly hasEntity = computed(() => this.copied() !== null);

  copy(entity: SceneEntity): void {
    this.copied.set(prefabFromEntity(entity));
  }

  /** Pastes the copy under `parent` (or at the top of the scene) and selects it. */
  async paste(parent: SceneEntity | null): Promise<SceneEntity | null> {
    const data = this.copied();
    const scene = this.editorService.scene;
    const gl = this.editorService.gl;
    if (!data || !scene || !gl) return null;
    const { root } = await instantiatePrefab(gl, scene, data, { parent: parent?.transform ?? null });
    this.editorService.onSceneUpdated.emit(scene);
    this.sceneTree.onEntitySelected.emit(root);
    return root;
  }
}
