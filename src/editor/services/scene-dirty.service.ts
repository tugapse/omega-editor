import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { EditorService } from './editor.service';
import { SceneHistoryService } from './scene-history.service';

/**
 * Whether the open scene has changes that are not saved yet. Scenes are
 * only saved with Ctrl+S, so the editor shows it (a dot by the scene's name
 * and in the browser tab's title).
 *
 * What counts as a change: the scene's structure (anything that emits
 * `onSceneUpdated`, and every step of the scene history), a gizmo drag or a
 * terrain stroke (`sceneEdited`), and any field edited in the inspector.
 */
@Injectable({ providedIn: 'root' })
export class SceneDirtyService {
  private readonly editorService = inject(EditorService);
  private readonly history = inject(SceneHistoryService);

  readonly dirty = signal(false);

  constructor() {
    this.editorService.onSceneUpdated.subscribe(() => this.markDirty());
    this.editorService.sceneEdited.subscribe(() => this.markDirty());
    effect(() => {
      if (this.history.version() > 0) untracked(() => this.markDirty());
    });
    // The browser tab says it too.
    effect(() => {
      const base = document.title.replace(/^● /, '');
      document.title = this.dirty() ? `● ${base}` : base;
    });
  }

  markDirty(): void {
    this.dirty.set(true);
  }

  /** Just saved or just opened from the server. */
  markClean(): void {
    this.dirty.set(false);
  }

  /** Inside the inspector a field changed (any input, select or checkbox). */
  watchInspector(root: HTMLElement): () => void {
    const onChange = (event: Event) => {
      if ((event.target as HTMLElement | null)?.closest('input, select, textarea')) this.markDirty();
    };
    root.addEventListener('change', onChange, true);
    root.addEventListener('input', onChange, true);
    return () => {
      root.removeEventListener('change', onChange, true);
      root.removeEventListener('input', onChange, true);
    };
  }
}
