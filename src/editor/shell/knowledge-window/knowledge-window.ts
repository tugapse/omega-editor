import { ChangeDetectionStrategy, Component } from '@angular/core';
import { WindowService } from '@editor/shell/window/window.service';
import { scoped } from '../../../i18n/i18n';
import { EmbeddedPage } from '../embedded-page/embedded-page';

const tr = scoped('editor.knowledge_window');

/** The engine's Knowledge viewer, as its documentation site publishes it. */
@Component({
  selector: 'editor-knowledge-window',
  imports: [EmbeddedPage],
  template: `<editor-embedded-page [page]="page" [title]="tr('title.window')" />`,
  styles: ':host { display: block; height: 100%; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KnowledgeWindow {
  protected readonly tr = tr;
  protected readonly page = { url: 'https://tugapse.github.io/omega-game-engine/knowledge/' };

  static open(windows: WindowService): void {
    windows.openOnce({ component: KnowledgeWindow, kind: 'knowledge', title: tr('title.window'), iconName: 'fa-diagram-project', footer: '' });
  }
}
