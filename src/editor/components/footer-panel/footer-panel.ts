import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { EditorStateService } from '../../services/editor-state.service';
import { EditorSettingsService } from '../../services/editor.settings';
import { OmegaLoggerPanelComponent } from '../problems-panel/problems-panel';
import { AssetsExplorerComponent } from '../asset-explorer/assets-explorer.component';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.footer_panel');

type FooterTab = 'console' | 'assets';

/** The bottom panel: the console and the Asset Explorer as tabs (the choice is remembered). */
@Component({
  selector: 'editor-footer-panel',
  standalone: true,
  imports: [OmegaLoggerPanelComponent, AssetsExplorerComponent],
  template: `
    <div class="footer-panel">
      <nav class="tabs" role="tablist">
        <button role="tab" [class.active]="tab() === 'console'" [attr.aria-selected]="tab() === 'console'" (click)="select('console')">
          <i class="fa-solid fa-terminal"></i> {{ tr('label.console') }}
        </button>
        <button role="tab" [class.active]="tab() === 'assets'" [attr.aria-selected]="tab() === 'assets'" (click)="select('assets')">
          <i class="fa-solid fa-folder"></i> {{ tr('label.assets') }}
        </button>
      </nav>
      <div class="tab-body">
        @if (tab() === 'assets') {
          <app-assets-explorer [docked]="true"></app-assets-explorer>
        } @else {
          <editor-problems-panel></editor-problems-panel>
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }
    .footer-panel {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .tabs {
      display: flex;
      gap: 2px;
      padding: 2px 6px 0;
      background: var(--editor-panel-background);
      border-bottom: var(--editor-panel-border);
      font-size: 12px;
    }
    .tabs button {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      font: inherit;
      cursor: pointer;
      color: var(--editor-icon-button-color);
      background: transparent;
      border: none;
      border-bottom: 2px solid transparent;
    }
    .tabs button:hover {
      color: var(--editor-icon-button-hover-color);
    }
    .tabs button.active {
      color: var(--editor-panel-header-title-color);
      border-bottom-color: var(--editor-panel-H-color);
    }
    .tab-body {
      flex: 1;
      min-height: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorFooterPanelComponent {
  protected readonly tr = tr;

  private settings = inject(EditorSettingsService);
  private state = inject(EditorStateService);
  /** Set by the tabs, the View menu and the explorer's dock button (see showDockedAssetExplorer). */
  readonly tab = computed<FooterTab>(() => this.state.footerTab() ?? 'console');

  constructor() {
    if (this.state.footerTab() === null) this.state.footerTab.set(this.settings.settings.workspace.footerTab ?? 'console');
  }

  select(tab: FooterTab): void {
    this.state.footerTab.set(tab);
    this.settings.settings.workspace.footerTab = tab;
    this.settings.saveSettings();
  }
}
