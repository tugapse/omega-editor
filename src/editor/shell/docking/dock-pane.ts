import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { WindowContentDirective } from '../window/window-content.directive';
import { WindowService } from '../window/window.service';
import { DockPanel, DockTabs } from './dock-tabs';
import { DockZone } from './dock-zones';
import { DockService } from './dock.service';

/**
 * A zone of the workspace: its own panel (projected) and the windows docked with
 * it, one on screen at a time. The others are hidden but laid out, so what they
 * show stays as it was. Without docked windows there are no tabs.
 */
@Component({
  selector: 'editor-dock-pane',
  imports: [DockTabs, WindowContentDirective],
  template: `
    @if (dock.windowsIn(zone()).length && !sceneOnly()) {
      <editor-dock-tabs [zone]="zone()" [panel]="panel()" />
    }
    <div class="body">
      <div class="layer own" [class.hidden]="!panel() || shown !== null"><ng-content /></div>
      @for (win of dock.windowsIn(zone()); track win.id) {
        <div class="layer" [class.hidden]="shown !== win.id" [windowContent]="win.id" (mousedown)="windows.focus(win.id)"></div>
      }
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
    }
    .body {
      position: relative;
      flex: 1;
      min-height: 0;
    }
    .layer {
      position: absolute;
      inset: 0;
      overflow: hidden;
    }
    .own {
      overflow: auto;
    }
    .hidden {
      visibility: hidden;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DockPane {
  readonly zone = input.required<DockZone>();
  /** The zone's own panel; null when it has none or it is not to show. */
  readonly panel = input<DockPanel | null>(null);

  /** Only the zone's own panel is wanted, whatever is docked. */
  readonly sceneOnly = input(false);

  protected readonly dock = inject(DockService);
  protected readonly windows = inject(WindowService);

  protected get shown(): string | null {
    return this.sceneOnly() ? null : this.dock.shownIn(this.zone(), !!this.panel());
  }
}
