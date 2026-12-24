import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Icon } from 'src/app/components/icon/icon';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.window');

/** How tall the bar is (px): what is left of a minimized window. */
export const POP_OUT_BAR_HEIGHT = 30;

/** The title bar of a browser window that has no minimize and maximize buttons of its own. */
@Component({
  selector: 'editor-pop-out-bar',
  imports: [Icon],
  template: `
    <app-icon [iconName]="icon()" />
    <span>{{ title() }}</span>
    <button type="button" [title]="minimized() ? tr('title.restore_window') : tr('title.minimize_window')" (click)="minimize.emit()">
      <app-icon [iconName]="minimized() ? 'fa-window-restore' : 'fa-window-minimize'" />
    </button>
    <button type="button" [title]="tr('title.maximize_outside')" (click)="maximize.emit()">
      <app-icon iconName="fa-maximize" />
    </button>
  `,
  styles: `
    :host {
      display: flex;
      flex: none;
      align-items: center;
      gap: 8px;
      height: 30px;
      padding: 0 4px 0 10px;
      font-size: 12px;
      background: var(--editor-panel-background-50);
      border-bottom: var(--editor-panel-border);
      user-select: none;
    }
    span {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    button {
      height: 100%;
      padding: 0 8px;
      cursor: pointer;
      color: inherit;
      background: transparent;
      border: none;
    }
    button:hover {
      color: var(--editor-icon-button-hover-color);
      background: var(--editor-icon-button-hover-background);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopOutBar {
  readonly title = input.required<string>();
  readonly icon = input.required<string>();
  readonly minimized = input(false);
  readonly minimize = output<void>();
  readonly maximize = output<void>();
  protected readonly tr = tr;
}
