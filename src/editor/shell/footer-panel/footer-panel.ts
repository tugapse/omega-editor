import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { EditorStateService } from '@editor/core/editor-state.service';
import { EditorSettingsService } from '@editor/core/editor.settings';
import { OmegaLoggerPanelComponent } from '../problems-panel/problems-panel';
import { AnimationPanel } from '@editor/animation/panel/animation-panel';
import { AssetsExplorerComponent } from '@editor/assets/explorer/assets-explorer.component';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.footer_panel');

/**
 * @typedef {'console' | 'assets' | 'animation'} FooterTab
 * @description Defines the possible tabs available in the editor's footer panel.
 */
type FooterTab = 'console' | 'assets' | 'animation';

/**
 * The bottom panel component, which displays either the console output or the Asset Explorer,
 * allowing the user to switch between them via tabs.
 * @component
 */
@Component({
  selector: 'editor-footer-panel',
  standalone: true,
  imports: [OmegaLoggerPanelComponent, AssetsExplorerComponent, AnimationPanel],
  template: `
    <div class="footer-panel">
      <nav class="tabs" role="tablist">
        <button role="tab" [class.active]="tab() === 'console'" [attr.aria-selected]="tab() === 'console'" (click)="select('console')">
          <i class="fa-solid fa-terminal"></i> {{ tr('label.console') }}
        </button>
        <button role="tab" [class.active]="tab() === 'assets'" [attr.aria-selected]="tab() === 'assets'" (click)="select('assets')">
          <i class="fa-solid fa-folder"></i> {{ tr('label.assets') }}
        </button>
        <button role="tab" [class.active]="tab() === 'animation'" [attr.aria-selected]="tab() === 'animation'" (click)="select('animation')">
          <i class="fa-solid fa-person-running"></i> {{ tr('label.animation') }}
        </button>
      </nav>
      <div class="tab-body">
        @if (tab() === 'assets') {
          <app-assets-explorer [docked]="true"></app-assets-explorer>
        } @else if (tab() === 'animation') {
          <editor-animation-panel></editor-animation-panel>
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
  /**
   * @readonly
   * @private
   * The translation function scoped to the footer panel context.
   */
  protected readonly tr = tr;

  private settings = inject(EditorSettingsService);
  private state = inject(EditorStateService);
  /**
   * @readonly
   * @computed
   * Determines the currently active tab in the footer panel, defaulting to 'console' if not set.
   * @returns {FooterTab} The active tab identifier.
   */
  readonly tab = computed<FooterTab>(() => this.state.footerTab() ?? 'console');

  /**
   * Initializes the component. If the footer tab state is null, it sets the initial tab
   * based on the user's saved settings, defaulting to 'console'.
   */
  constructor() {
    if (this.state.footerTab() === null) this.state.footerTab.set(this.settings.settings.workspace.footerTab ?? 'console');
  }

  /**
   * Selects a new tab for the footer panel, updates the state, and persists the change in settings.
   * @param {FooterTab} tab The tab to select ('console', 'assets' or 'animation').
   */
  select(tab: FooterTab): void {
    this.state.footerTab.set(tab);
    this.settings.settings.workspace.footerTab = tab;
    this.settings.saveSettings();
  }
}