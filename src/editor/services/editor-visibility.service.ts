import { inject, Injectable, signal } from '@angular/core';
import { Scene, SceneEntity } from 'omega-game-engine';
import { subtreeWithTransient } from '@editor/scene/entity-tree';
import { EditorService } from './editor.service';

/**
 * Editor-only visibility and locking, like Unity's scene visibility: hidden
 * entities (and everything under them) are not drawn in the editor, locked
 * ones cannot be picked in the viewport. Neither is saved with the scene:
 * `withSavedVisibility` puts the real `show` values back while it serialises.
 */
@Injectable({ providedIn: 'root' })
export class EditorVisibilityService {
  private readonly editorService = inject(EditorService);

  /** Entities hidden with the eye (by uuid). */
  readonly hidden = signal<ReadonlySet<string>>(new Set());
  /** Entities locked with the lock (by uuid). */
  readonly locked = signal<ReadonlySet<string>>(new Set());
  /** The scene's own `show` of every entity the editor hid, by uuid. */
  private readonly realShow = new Map<string, boolean>();

  constructor() {
    // Rebuilt scenes (after play) have new entities with the same ids.
    this.editorService.onSceneLoaded.subscribe((scene) => this.apply(scene));
    // What lands under a hidden entity (pasted, dropped) is hidden too.
    this.editorService.onSceneUpdated.subscribe((scene) => this.apply(scene));
  }

  isHidden(uuid: string): boolean {
    return this.hidden().has(uuid);
  }

  /** Hidden itself or under a hidden entity. */
  isHiddenInEditor(uuid: string): boolean {
    return this.realShow.has(uuid);
  }

  isLocked(uuid: string): boolean {
    return this.locked().has(uuid);
  }

  /** Locked itself or under a locked entity: the viewport does not pick it. */
  isLockedEntity(entity: SceneEntity | null | undefined): boolean {
    const locked = this.locked();
    if (!locked.size) return false;
    for (let e = entity ?? null; e; e = e.transform.parent?.parentEntity ?? null) {
      if (locked.has(e.uuid)) return true;
    }
    return false;
  }

  toggleHidden(entity: SceneEntity): void {
    const next = new Set(this.hidden());
    if (!next.delete(entity.uuid)) next.add(entity.uuid);
    this.hidden.set(next);
    const scene = this.editorService.scene;
    if (scene) this.apply(scene);
  }

  toggleLocked(entity: SceneEntity): void {
    const next = new Set(this.locked());
    if (!next.delete(entity.uuid)) next.add(entity.uuid);
    this.locked.set(next);
  }

  /** Runs `fn` (serialising the scene) with the scene's own `show` values in place. */
  withSavedVisibility<T>(fn: () => T): T {
    const scene = this.editorService.scene;
    if (!scene || !this.realShow.size) return fn();
    const touched = scene.objects.filter((e) => this.realShow.has(e.uuid));
    for (const e of touched) e.show = this.realShow.get(e.uuid)!;
    try {
      return fn();
    } finally {
      for (const e of touched) e.show = false;
    }
  }

  /** Hides what is under a hidden entity, and gives back their `show` to the others. */
  private apply(scene: Scene): void {
    if (!this.hidden().size && !this.realShow.size) return;
    const hide = new Set<SceneEntity>();
    for (const uuid of this.hidden()) {
      const root = scene.getEntitieByUuid(uuid);
      if (root) for (const e of subtreeWithTransient(scene.objects, root)) hide.add(e);
    }
    for (const e of scene.objects) {
      const wasHidden = this.realShow.has(e.uuid);
      if (hide.has(e)) {
        if (!wasHidden) this.realShow.set(e.uuid, e.show);
        e.show = false;
      } else if (wasHidden) {
        e.show = this.realShow.get(e.uuid)!;
        this.realShow.delete(e.uuid);
      }
    }
  }
}
