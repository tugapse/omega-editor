import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DockDragService } from './dock-drag.service';
import { DOCK_ZONE_ICONS } from './dock-zone-labels';

/** The guides over the workspace while a window is dragged, and the place it would take. */
@Component({
  selector: 'editor-dock-overlay',
  template: `
    @if (drag.preview(); as box) {
      <div class="preview" [style.left.px]="box.x" [style.top.px]="box.y" [style.width.px]="box.width" [style.height.px]="box.height"></div>
    }
    @for (guide of drag.guides(); track guide.zone) {
      <div
        class="guide"
        [class.over]="drag.over() === guide.zone"
        [style.left.px]="guide.x"
        [style.top.px]="guide.y"
        [style.width.px]="guide.width"
        [style.height.px]="guide.height"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <rect x="1.5" y="2.5" width="13" height="11" />
          <path [attr.d]="icons[guide.zone]" />
        </svg>
      </div>
    }
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      z-index: 4000;
      pointer-events: none;
    }
    .preview {
      position: absolute;
      background: var(--editor-panel-H-color);
      opacity: 0.25;
    }
    .guide {
      position: absolute;
      display: grid;
      place-items: center;
      color: var(--editor-panel-color);
      background: var(--editor-panel-background);
      border: 1px solid var(--editor-panel-chevron-color);
      box-shadow: var(--editor-panel-box-shadow);
    }
    .guide.over {
      color: var(--editor-icon-button-selected-color);
      background: var(--editor-panel-H-color);
    }
    svg {
      width: 26px;
      height: 26px;
    }
    rect {
      fill: none;
      stroke: currentColor;
    }
    path {
      fill: currentColor;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DockOverlay {
  protected readonly drag = inject(DockDragService);
  protected readonly icons = DOCK_ZONE_ICONS;
}
