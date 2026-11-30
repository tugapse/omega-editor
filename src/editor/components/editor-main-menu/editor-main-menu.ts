import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { MenuItem, MenuItemComponent } from '../menu-item/menu-item';
import { WindowService } from '@editor/services/window.service';
import { SoundMixerComponent } from '../sound-mixer/sound-mixer';
import { SettingsWindow } from '../settings-window/settings-window';
import { openEngineQualityWindow } from '../engine-quality-window/engine-quality-window';
import { showDockedAssetExplorer } from '../asset-explorer/assets-explorer.component';
import { EditorSettingsService } from '@editor/services/editor.settings';
import { CodeWorkspaceComponent } from '../../../code-editor/editor/code-editor.component';
import { EditorStateService } from '@editor/services/editor-state.service';
import { EditorService } from '@editor/services/editor.service';

/** Menu items that change the workspace layout (saved, and the canvas resized). */
const PANEL_ITEMS = ['leftSidebar', 'rightSidebar', 'footer', 'inspectorFloating'];

@Component({
  selector: 'editor-main-menu',
  imports: [MenuItemComponent],
  templateUrl: './editor-main-menu.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './editor-main-menu.scss',
})
export class EditorMainMenu {
  @Input() items: MenuItem[] = [];
  @Output() menuItemClicked: EventEmitter<MenuItem> =
    new EventEmitter<MenuItem>();

  displayItems: MenuItem[] = [];

  constructor(
    private readonly windowService: WindowService,
    private editorSettings: EditorSettingsService,
    private editorStateService: EditorStateService,
    private editorService: EditorService,
  ) {
    this.createMenuItems();
  }

  createMenuItems() {
    this.displayItems.push({
      id: 'edit',
      label: 'Edit',
      items: [{ id: 'settings', label: 'Settings…' }],
    });
    this.displayItems.push({
      id: 'view',
      label: 'View',
      items: [
        {
          id: 'windows',
          label: 'Windows',
          items: [
            { id: 'mixer', label: 'Sound Mixer' },
            { id: 'assetExplorer', label: 'Asset Explorer' },
            { id: 'codeEditor', label: 'Code Editor' },
            { id: 'engineStats', label: 'Engine Stats' },
            { id: 'engineQuality', label: 'Engine Quality' },
          ],
        },
        {
          id: 'panels',
          label: 'Panels',
          items: [
            { id: 'leftSidebar', label: 'Left Sidebar' },
            { id: 'rightSidebar', label: 'Right Sidebar' },
            { id: 'footer', label: 'Footer' },
            { id: 'inspectorFloating', label: 'Inspector as Window' },
          ],
        },
      ],
    });
    this.displayItems.push(...this.items);
  }

  onMenuItemClick(menuItem: MenuItem) {
    switch (menuItem.id) {
      case 'leftSidebar':
        this.editorSettings.settings.workspace.showLeftpanel =
          !this.editorSettings.settings.workspace.showLeftpanel;

        break;
      case 'rightSidebar':
        this.editorSettings.settings.workspace.showRightpanel =
          !this.editorSettings.settings.workspace.showRightpanel;

        break;
      case 'footer':
        this.editorSettings.settings.workspace.showFooter =
          !this.editorSettings.settings.workspace.showFooter;

        break;
      case 'inspectorFloating':
        this.editorSettings.settings.workspace.inspectorFloating =
          !this.editorSettings.settings.workspace.inspectorFloating;
        if (!this.editorSettings.settings.workspace.inspectorFloating)
          this.editorSettings.settings.workspace.showRightpanel = true;
        break;
      case 'mixer':
        this.windowService.open({
          component: SoundMixerComponent,
          title: 'Sounds Mixer',
          iconName: 'fa-sound',
          footer: '',
        });
        break;
      case 'assetExplorer':
        // Docked in the bottom panel; its toolbar can pop it out into a window.
        showDockedAssetExplorer(this.editorSettings, this.windowService, this.editorService, this.editorStateService);
        break;
      case 'engineStats':
        this.editorSettings.settings.viewport.isEngineStatsVisible =
          !this.editorSettings.settings.viewport.isEngineStatsVisible;
        this.editorSettings.saveSettings();
        break;
      case 'settings':
        this.windowService.openOnce({
          component: SettingsWindow,
          title: 'Settings',
          iconName: 'fa-gear',
          footer: '',
        });
        break;
      case 'engineQuality':
        openEngineQualityWindow(this.windowService);
        break;
      case 'codeEditor':
        this.editorStateService.centralView.set('code');
        break;

      default:
        break;
    }

    if (PANEL_ITEMS.includes(menuItem.id)) {
      this.editorSettings.saveSettings();
      setTimeout(() => this.editorService.requestCanvasResize(), 30);
    }
  }
}
