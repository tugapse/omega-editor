import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { EmbeddedPage } from '@editor/shell/embedded-page/embedded-page';
import { scoped } from '../../../i18n/i18n';
import { EditorGuide } from '../editor-guide.service';

const tr = scoped('help');

/** Help ▸ Editor Guide. */
@Component({
  selector: 'editor-guide-window',
  imports: [EmbeddedPage],
  template: `<editor-embedded-page [page]="guide.page()" [title]="tr('title.guide')" />`,
  styles: ':host { display: block; height: 100%; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuideWindow {
  protected readonly tr = tr;
  protected readonly guide = inject(EditorGuide);
}
