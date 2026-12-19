import { inject, Injectable } from '@angular/core';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { WindowService } from '@editor/shell/window/window.service';
import { VERSIONS } from '../../../../app/versions';
import { scoped } from '../../../../i18n/i18n';
import { KnowledgeWindow } from '../../knowledge-window/knowledge-window';
import { ShortcutsWindow } from '../../shortcuts-window/shortcuts-window';

const tr = scoped('editor.editor_main_menu');

const DOCS = {
  engine: 'https://tugapse.github.io/omega-game-engine/',
  editor: 'https://tugapse.github.io/omega-editor/',
};

/** The shortcuts, the documentation and the versions. */
@Injectable({ providedIn: 'root' })
export class HelpMenu {
  private readonly windows = inject(WindowService);

  items(): MenuNode[] {
    const page = (url: string) => () => void window.open(url, '_blank', 'noopener');
    return [
      {
        id: 'shortcuts', label: tr('menu.shortcuts'), icon: 'fa-keyboard',
        run: () => this.windows.openOnce({ component: ShortcutsWindow, title: tr('window.shortcuts'), iconName: 'fa-keyboard', footer: '' }),
      },
      { id: 'engine-docs', label: tr('menu.engine_docs'), icon: 'fa-book', separatorBefore: true, run: page(DOCS.engine) },
      { id: 'editor-docs', label: tr('menu.editor_docs'), icon: 'fa-book-open', run: page(DOCS.editor) },
      { id: 'knowledge', label: tr('menu.knowledge'), icon: 'fa-diagram-project', run: () => KnowledgeWindow.open(this.windows) },
      { id: 'editor-version', label: tr('menu.editor_version', { version: VERSIONS.editor }), icon: 'fa-circle-info', separatorBefore: true, disabled: true },
      { id: 'engine-version', label: tr('menu.engine_version', { version: VERSIONS.engine }), icon: 'fa-cube', disabled: true },
    ];
  }
}
