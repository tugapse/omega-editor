import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { EditorService } from '@editor/core/editor.service';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.view_mode_tabs');

/** Scene | Game, in the top bar: what the viewport shows. */
@Component({
  selector: 'editor-view-mode-tabs',
  templateUrl: './view-mode-tabs.html',
  styleUrl: './view-mode-tabs.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewModeTabs {
  protected readonly tr = tr;
  protected readonly editor = inject(EditorService);
  protected readonly viewMode = this.editor.viewMode;
}
