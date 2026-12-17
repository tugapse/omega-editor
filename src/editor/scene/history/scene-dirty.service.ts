import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { EditorService } from '@editor/core/editor.service';
import { SceneHistoryService } from './scene-history.service';

/**
 * Whether the open scene has changes that are not saved yet. Scenes are
 * only saved with Ctrl+S, so the editor shows it (a dot by the scene's name
 * and in the browser tab's title).
 *
 * What counts as a change: the scene's structure (anything that emits
 * `onSceneUpdated`, and every step of the scene history), a gizmo drag or a
 * terrain stroke (`sceneEdited`), and any field edited in the inspector.
 * @injectable
 * @providesIn 'root'
 */
@Injectable({ providedIn: 'root' })
export class SceneDirtyService {
  private readonly editorService = inject(EditorService);
  private readonly history = inject(SceneHistoryService);

  /**
   * A signal indicating whether the current scene has unsaved changes.
   * @type {Signal<boolean>}
   */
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

  /**
   * Marks the scene as having unsaved changes.
   */
  markDirty(): void {
    this.dirty.set(true);
  }

  /**
   * Marks the scene as clean, typically after a successful save or load.
   */
  markClean(): void {
    this.dirty.set(false);
  }

  /**
   * Attaches event listeners to a given root element to watch for changes
   * made in inspector fields (inputs, selects, textareas).
   *
   * @param root The HTMLElement element to monitor for changes.
   * @returns A cleanup function that removes the event listeners.
   */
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