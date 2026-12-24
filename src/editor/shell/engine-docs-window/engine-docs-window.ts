import { ChangeDetectionStrategy, Component } from '@angular/core';
import { WindowService } from '@editor/shell/window/window.service';
import { scoped } from '../../../i18n/i18n';
import { EmbeddedPage } from '../embedded-page/embedded-page';

const tr = scoped('editor.engine_docs_window');

/** The engine's documentation, from the site it is published on. */
@Component({
  selector: 'editor-engine-docs-window',
  imports: [EmbeddedPage],
  template: `<editor-embedded-page [page]="page" [title]="tr('title.window')" />`,
  styles: ':host { display: block; height: 100%; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EngineDocsWindow {
  protected readonly tr = tr;
  protected readonly page = { url: 'https://tugapse.github.io/omega-game-engine/' };

  static open(windows: WindowService): void {
    windows.openOnce({ component: EngineDocsWindow, kind: 'engine-docs', title: tr('title.window'), iconName: 'fa-book', footer: '' });
  }
}
