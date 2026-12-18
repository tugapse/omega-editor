import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PanelKey, PanelsService } from '@editor/shell/editor-main-menu/panels.service';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.panel_toggles');

interface PanelButton {
  key: PanelKey;
  title: string;
  /** Where the panel is in the icon: an SVG path in a 16 × 16 box. */
  area: string;
}

/** A button for each panel around the viewport, to show or hide it. */
@Component({
  selector: 'editor-panel-toggles',
  templateUrl: './panel-toggles.html',
  styleUrl: './panel-toggles.scss',
  // The settings and the viewport-only mode are plain fields.
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class PanelToggles {
  protected readonly panels = inject(PanelsService);
  protected readonly buttons: PanelButton[] = [
    { key: 'showLeftpanel', title: tr('title.scene_tree'), area: 'M2 3h4v10H2z' },
    { key: 'showFooter', title: tr('title.bottom_panel'), area: 'M2 9h12v4H2z' },
    { key: 'showRightpanel', title: tr('title.inspector'), area: 'M10 3h4v10h-4z' },
  ];
}
