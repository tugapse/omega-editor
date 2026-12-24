import { inject, Injectable } from '@angular/core';
import { EditorHostService } from '@editor/core/editor-host.service';
import { EditorStateService } from '@editor/core/editor-state.service';
import { EditorService } from '@editor/core/editor.service';

/**
 * Ctrl+P plays and pauses the scene, and Ctrl+O stops it: from any panel of the editor, and in the
 * game too. Never the browser's Print and Open.
 */
@Injectable({ providedIn: 'root' })
export class PlayShortcutsService {
  private readonly editor = inject(EditorService);
  private readonly state = inject(EditorStateService);
  private readonly host = inject(EditorHostService);

  start(): void {
    // Before the game, whose controls would take the key.
    document.addEventListener('keydown', this.onKey, true);
  }

  stop(): void {
    document.removeEventListener('keydown', this.onKey, true);
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
    const key = event.key.toLowerCase();
    if ((key !== 'p' && key !== 'o') || !this.applies(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.repeat) return;
    if (key === 'p') this.playOrPause();
    else if (this.host.host?.playing) this.editor.requestSceneStop(this.editor.scene);
  };

  /** Not in a dialog, nor while the scene is off the screen: another page keeps the editor aside. */
  private applies(target: EventTarget | null): boolean {
    return !!document.querySelector('app-editor') && this.state.centralView() === 'canvas' && !(target instanceof Element && target.closest('[role="dialog"]'));
  }

  private playOrPause(): void {
    const scene = this.editor.scene;
    const { playing = false, isPaused = false } = this.host.host ?? {};
    if (!scene) return;
    if (playing && !isPaused) this.editor.requestScenePause(scene);
    else this.editor.requestScenePlay(scene);
  }
}
