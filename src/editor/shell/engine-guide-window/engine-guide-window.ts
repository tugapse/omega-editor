import { ChangeDetectionStrategy, Component } from '@angular/core';
import { WindowService } from '@editor/shell/window/window.service';
import { scoped } from '../../../i18n/i18n';
import { EmbeddedPage } from '../embedded-page/embedded-page';

const tr = scoped('editor.engine_guide_window');

/** The engine's guide, for who writes scripts, from the site it is published on: it has no wait for a release. */
@Component({
  selector: 'editor-engine-guide-window',
  imports: [EmbeddedPage],
  template: `<editor-embedded-page [page]="page" [title]="tr('title.window')" />`,
  styles: ':host { display: block; height: 100%; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EngineGuideWindow {
  protected readonly tr = tr;
  protected readonly page = { url: 'https://tugapse.github.io/omega-game-engine/guide/' };

  static open(windows: WindowService): void {
    windows.openOnce({ component: EngineGuideWindow, kind: 'engine-guide', title: tr('title.window'), iconName: 'fa-graduation-cap', footer: '' });
  }
}
