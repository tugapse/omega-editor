import { inject, Injectable } from '@angular/core';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { SceneTreeMenuService } from '@editor/scene/tree/scene-tree-menu.service';
import { SceneHistoryService } from '@editor/scene/history/scene-history.service';
import { WindowService } from '@editor/shell/window/window.service';
import { VERSIONS } from '../../../../app/versions';
import { ShortcutsWindow } from '../../shortcuts-window/shortcuts-window';
import { scoped } from '../../../../i18n/i18n';
import { SettingsWindow } from '../../settings-window/settings-window';

const tr = scoped('editor.editor_main_menu');

/** The scene's history and what is selected in it. */
@Injectable({ providedIn: 'root' })
export class EditMenu {
  private readonly actions = inject(SceneTreeMenuService);
  private readonly history = inject(SceneHistoryService);
  private readonly windows = inject(WindowService);

  items(): MenuNode[] {
    const selected = this.actions.selectedEntities();
    const primary = this.actions.primaryEntity();
    const none = !selected.length;
    return [
      { id: 'undo', label: tr('menu.undo'), icon: 'fa-rotate-left', shortcut: 'Ctrl+Z', disabled: !this.history.canUndo(), run: () => this.actions.undo() },
      { id: 'redo', label: tr('menu.redo'), icon: 'fa-rotate-right', shortcut: 'Ctrl+Y', disabled: !this.history.canRedo(), run: () => this.actions.redo() },
      { id: 'cut', label: tr('menu.cut'), icon: 'fa-scissors', shortcut: 'Ctrl+X', separatorBefore: true, disabled: none, run: () => this.actions.cut(selected) },
      { id: 'copy', label: tr('menu.copy'), icon: 'fa-copy', shortcut: 'Ctrl+C', disabled: none, run: () => this.actions.copy(selected) },
      { id: 'paste', label: tr('menu.paste'), icon: 'fa-paste', shortcut: 'Ctrl+V', disabled: !this.actions.canPaste(), run: () => this.actions.paste(primary) },
      { id: 'duplicate', label: tr('menu.duplicate'), icon: 'fa-clone', shortcut: 'Ctrl+D', disabled: none, run: () => this.actions.duplicate(selected) },
      {
        id: 'rename', label: tr('menu.rename'), icon: 'fa-pen', shortcut: 'F2', separatorBefore: true, disabled: selected.length !== 1 || !this.actions.tree,
        run: () => this.actions.requests.next({ kind: 'rename', entity: selected[0] }),
      },
      { id: 'delete', label: tr('menu.delete'), icon: 'fa-trash', shortcut: 'Delete', disabled: none, run: () => this.actions.remove(selected) },
      {
        id: 'settings', label: tr('menu.settings'), icon: 'fa-gear', separatorBefore: true,
        run: () => this.windows.openOnce({ component: SettingsWindow, kind: 'settings', title: tr('window.settings'), iconName: 'fa-gear', footer: tr('menu.editor_version', { version: VERSIONS.editor }) }),
      },
      {
        id: 'shortcuts', label: tr('menu.shortcuts'), icon: 'fa-keyboard',
        run: () => this.windows.openOnce({ component: ShortcutsWindow, kind: 'shortcuts', title: tr('window.shortcuts'), iconName: 'fa-keyboard', footer: '' }),
      },
    ];
  }
}
