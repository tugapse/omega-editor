import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { MenuItem, MenuItemComponent } from '../menu-item/menu-item';
import { WindowService } from '@editor/services/window.service';
import { SoundMixerComponent } from '../sound-mixer/sound-mixer';
import { openProjectSoundWindow } from '../project-sound-window/project-sound-window';
import { SettingsWindow } from '../settings-window/settings-window';
import { openEngineQualityWindow } from '../engine-quality-window/engine-quality-window';
import { showDockedAssetExplorer } from '../asset-explorer/assets-explorer.component';
import { EditorSettingsService } from '@editor/services/editor.settings';
import { CodeWorkspaceComponent } from '../../../code-editor/editor/code-editor.component';
import { EditorStateService } from '@editor/services/editor-state.service';
import { EditorService } from '@editor/services/editor.service';
import { scoped } from '../../../i18n/i18n';
import { inject } from '@angular/core';
import { SceneTreeMenuService } from '../scene-tree/scene-tree-menu.service';

const tr = scoped('editor.editor_main_menu');

/** Menu items that change the workspace layout (saved, and the canvas resized). */
const PANEL_ITEMS = ['leftSidebar', 'rightSidebar', 'footer', 'inspectorFloating'];

/**
 * @component
 * @description The main menu component for the editor, providing access to various editor functions
 * such as Undo/Redo, viewing different windows (Sound Mixer, Asset Explorer), and adjusting workspace panels.
 */
@Component({
  selector: 'editor-main-menu',
  imports: [MenuItemComponent],
  templateUrl: './editor-main-menu.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './editor-main-menu.scss',
})
export class EditorMainMenu {
  /**
   * @input items - Additional menu items to display in the main menu.
   */
  @Input() items: MenuItem[] = [];
  /**
   * @output menuItemClicked - Emitted when any menu item is clicked.
   */
  @Output() menuItemClicked: EventEmitter<MenuItem> =
    new EventEmitter<MenuItem>();

  displayItems: MenuItem[] = [];
  private readonly sceneActions = inject(SceneTreeMenuService);

  /**
   * @constructor
   * Initializes the component by creating the default set of menu items.
   * @param windowService - Service for managing editor windows.
   * @param editorSettings - Service for managing editor settings.
   * @param editorStateService - Service for managing the overall editor state.
   * @param editorService - Service for general editor operations.
   */
  constructor(
    private readonly windowService: WindowService,
    private editorSettings: EditorSettingsService,
    private editorStateService: EditorStateService,
    private editorService: EditorService,
  ) {
    this.createMenuItems();
  }

  /**
   * @method createMenuItems
   * Populates the internal displayItems array with predefined menu structures (Edit, View)
   * and appends any custom items provided via the @Input().
   */
  createMenuItems() {
    this.displayItems.push({
      id: 'edit',
      label: tr('menu.edit'),
      items: [
        { id: 'undo', label: tr('menu.undo') },
        { id: 'redo', label: tr('menu.redo') },
        { id: 'settings', label: tr('menu.settings') },
      ],
    });
    this.displayItems.push({
      id: 'view',
      label: tr('menu.view'),
      items: [
        {
          id: 'windows',
          label: tr('menu.windows'),
          items: [
            { id: 'projectSound', label: tr('menu.project_sound') },
            { id: 'mixer', label: tr('menu.sound_mixer') },
            { id: 'assetExplorer', label: tr('menu.asset_explorer') },
            { id: 'codeEditor', label: tr('menu.code_editor') },
            { id: 'engineStats', label: tr('menu.engine_stats') },
            { id: 'engineQuality', label: tr('menu.engine_quality') },
          ],
        },
        {
          id: 'panels',
          label: tr('menu.panels'),
          items: [
            { id: 'leftSidebar', label: tr('menu.left_sidebar') },
            { id: 'rightSidebar', label: tr('menu.right_sidebar') },
            { id: 'footer', label: tr('menu.footer') },
            { id: 'inspectorFloating', label: tr('menu.inspector_as_window') },
          ],
        },
      ],
    });
    this.displayItems.push(...this.items);
  }

  /**
   * @method onMenuItemClick
   * Handles the logic executed when a specific menu item is clicked.
   * @param menuItem - The MenuItem object that was clicked.
   */
  onMenuItemClick(menuItem: MenuItem) {
    switch (menuItem.id) {
      case 'undo':
        void this.sceneActions.undo();
        break;
      case 'redo':
        void this.sceneActions.redo();
        break;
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
          title: tr('window.sounds_mixer'),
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
          title: tr('window.settings'),
          iconName: 'fa-gear',
          footer: '',
        });
        break;
      case 'projectSound':
        openProjectSoundWindow(this.windowService);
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