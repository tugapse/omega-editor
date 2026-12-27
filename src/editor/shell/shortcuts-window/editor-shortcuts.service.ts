import { inject, Injectable } from '@angular/core';
import { SceneTreeMenuService } from '@editor/scene/tree/scene-tree-menu.service';
import { EditorHostService } from '@editor/core/editor-host.service';
import { EditorStateService } from '@editor/core/editor-state.service';
import { FieldTyping } from '@editor/scene/history/field-typing';
import { EditorService } from '@editor/core/editor.service';
import { WindowService } from '../window/window.service';

/** Where keys mean something else: text, and the panels with shortcuts of their own. */
const ELSEWHERE = [
  'input, textarea, select, [contenteditable=""], [contenteditable="true"], .monaco-editor',
  'app-scene-tree, app-assets-explorer, editor-footer-panel, editor-window, [data-window-content], [role="dialog"]',
].join(', ');

/**
 * The Edit menu's shortcuts outside the Scene Tree: with the focus on the
 * viewport, the bars or nothing at all.
 */
@Injectable({ providedIn: 'root' })
export class EditorShortcutsService {
  private readonly actions = inject(SceneTreeMenuService);
  private readonly editor = inject(EditorService);
  private readonly state = inject(EditorStateService);
  private readonly host = inject(EditorHostService);
  private readonly windows = inject(WindowService);

  start(): void {
    // Before the viewport: its camera would move with the D of Ctrl+D.
    document.addEventListener('keydown', this.onKey, true);
  }

  stop(): void {
    document.removeEventListener('keydown', this.onKey, true);
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.altKey) return;
    const action = this.applies(event.target) ? this.actionOf(event) : this.stepIn(event);
    if (!action) return;
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) action();
  };

  /** Undo and redo in the Inspector: what was just set there has the focus still. A text being written has its own. */
  private stepIn(event: KeyboardEvent): (() => unknown) | null {
    const key = event.key.toLowerCase(), { target } = event;
    if (!(event.ctrlKey || event.metaKey) || (key !== 'z' && key !== 'y') || FieldTyping.active) return null;
    if (!(target instanceof Element) || !target.closest('editor-inpector') || !this.applies(document.body)) return null;
    return key === 'y' || event.shiftKey ? () => this.actions.redo() : () => this.actions.undo();
  }

  private applies(target: EventTarget | null): boolean {
    if (this.state.centralView() !== 'canvas' || this.host.host?.playing || this.editor.viewMode() === 'game') return false;
    // An open menu has the keys.
    if (document.querySelector('editor-menu-stack')) return false;
    // With nothing focused, the keys may be meant for a window (the mixer has its own undo).
    if (target === document.body && this.windows.hasVisible) return false;
    return !(target instanceof Element && target.closest(ELSEWHERE));
  }

  private actionOf(event: KeyboardEvent): (() => unknown) | null {
    // With a terrain tool in hand, only its strokes are meant.
    if (this.editor.terrainTool.value && !['z', 'y'].includes(event.key.toLowerCase())) return null;
    const selected = this.actions.selectedEntities();
    const primary = this.actions.primaryEntity();
    const key = event.key.toLowerCase();
    if (!event.ctrlKey && !event.metaKey) {
      if (event.shiftKey || !selected.length) return null;
      if (key === 'delete') return () => this.actions.remove(selected);
      if (key === 'f2' && this.actions.tree) return () => this.actions.requests.next({ kind: 'rename', entity: primary ?? selected[0] });
      return null;
    }
    if (key === 'z') return () => (event.shiftKey ? this.actions.redo() : this.actions.undo());
    if (event.shiftKey) return null;
    switch (key) {
      case 'y':
        return () => this.actions.redo();
      case 'c':
        // Text selected on the page is what is meant.
        return selected.length && !window.getSelection()?.toString() ? () => this.actions.copy(selected) : null;
      case 'x':
        return selected.length ? () => this.actions.cut(selected) : null;
      case 'v':
        return () => this.actions.paste(primary);
      case 'd':
        // Never the browser's bookmark, selection or not.
        return () => this.actions.duplicate(selected);
    }
    return null;
  }
}
