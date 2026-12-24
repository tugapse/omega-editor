import { inject, Injectable } from '@angular/core';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { EditorGuide } from '@editor/help/editor-guide.service';
import { WindowService } from '@editor/shell/window/window.service';
import { VERSIONS } from '../../../../app/versions';
import { scoped } from '../../../../i18n/i18n';
import { KnowledgeWindow } from '../../knowledge-window/knowledge-window';

const tr = scoped('editor.editor_main_menu');

const ENGINE_DOCS = 'https://tugapse.github.io/omega-game-engine/';

/** The editor's guide, and the engine's documentation, knowledge and version. */
@Injectable({ providedIn: 'root' })
export class HelpMenu {
  private readonly windows = inject(WindowService);
  private readonly guide = inject(EditorGuide);

  items(): MenuNode[] {
    return [
      { id: 'guide', label: tr('menu.editor_guide'), icon: 'fa-circle-question', shortcut: 'F1', run: () => this.guide.open() },
      { id: 'engine-docs', label: tr('menu.engine_docs'), icon: 'fa-book', separatorBefore: true, run: () => void window.open(ENGINE_DOCS, '_blank', 'noopener') },
      { id: 'knowledge', label: tr('menu.knowledge'), icon: 'fa-diagram-project', run: () => KnowledgeWindow.open(this.windows) },
      { id: 'engine-version', label: tr('menu.engine_version', { version: VERSIONS.engine }), icon: 'fa-cube', separatorBefore: true, disabled: true },
    ];
  }
}
