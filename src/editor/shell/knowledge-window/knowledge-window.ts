import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { WindowService } from '@editor/shell/window/window.service';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.knowledge_window');

/**
 * Help ▸ Knowledge Viewer: the editor's code as a 3D graph. The viewer is an app
 * of its own, generated into docs/knowledge and copied to assets/knowledge by the
 * build (angular.json), so it runs in a frame.
 */
@Component({
  selector: 'editor-knowledge-window',
  templateUrl: './knowledge-window.html',
  styleUrl: './knowledge-window.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KnowledgeWindow {
  protected readonly tr = tr;
  protected readonly loading = signal(true);
  /**
   * A press that started outside the frame (those inside never reach this page).
   * The frame lets the pointer through meanwhile, or it would swallow the moves
   * of a window being dragged or resized over it.
   */
  protected readonly dragging = signal(false);

  constructor() {
    // On capture: whatever is dragged may keep the event to itself.
    const listening = new AbortController();
    const options = { capture: true, signal: listening.signal };
    window.addEventListener('pointerdown', () => this.dragging.set(true), options);
    window.addEventListener('pointerup', () => this.dragging.set(false), options);
    window.addEventListener('pointercancel', () => this.dragging.set(false), options);
    inject(DestroyRef).onDestroy(() => listening.abort());
  }

  static open(windows: WindowService): void {
    windows.openOnce({ component: KnowledgeWindow, title: tr('title.window'), iconName: 'fa-diagram-project', footer: '' });
  }
}
