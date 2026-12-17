import { inject, Injectable } from '@angular/core';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { EditorHostService } from '@editor/core/editor-host.service';
import { EditorStateService } from '@editor/core/editor-state.service';
import { EditorService } from '@editor/core/editor.service';
import { EditorSettingsService } from '@editor/core/editor.settings';
import { WindowService } from '@editor/shell/window/window.service';
import { scoped } from '../../../i18n/i18n';
import { AssetsExplorerComponent } from '@editor/assets/explorer/assets-explorer.component';

const tr = scoped('editor.editor_main_menu');

type PanelKey = 'showLeftpanel' | 'showRightpanel' | 'showFooter' | 'inspectorFloating';

/** Shows and hides the panels around the viewport, and remembers it. */
@Injectable({ providedIn: 'root' })
export class PanelsService {
  private readonly settings = inject(EditorSettingsService);
  private readonly windows = inject(WindowService);
  private readonly editor = inject(EditorService);
  private readonly state = inject(EditorStateService);
  private readonly host = inject(EditorHostService);

  /** A menu row for each panel. */
  toggles(): MenuNode[] {
    const { workspace, viewport } = this.settings.settings;
    const panel = (key: PanelKey, label: string): MenuNode => ({ id: `panel-${key}`, label, checked: !!workspace[key], run: () => this.toggle(key) });
    return [
      { ...panel('showLeftpanel', tr('menu.scene_tree')), separatorBefore: true },
      panel('showRightpanel', tr('menu.inspector')),
      panel('inspectorFloating', tr('menu.inspector_as_window')),
      panel('showFooter', tr('menu.footer')),
      {
        id: 'stats', label: tr('menu.engine_stats'), checked: !!viewport.isEngineStatsVisible,
        run: () => {
          viewport.isEngineStatsVisible = !viewport.isEngineStatsVisible;
          this.settings.saveSettings();
        },
      },
    ];
  }

  showAssets(): void {
    this.leaveViewportOnly();
    AssetsExplorerComponent.showDocked(this.settings, this.windows, this.editor, this.state);
  }

  showConsole(): void {
    this.leaveViewportOnly();
    this.settings.settings.workspace.showFooter = true;
    this.settings.settings.workspace.footerTab = 'console';
    this.state.footerTab.set('console');
    this.changed();
  }

  private toggle(key: PanelKey): void {
    this.leaveViewportOnly();
    const { workspace } = this.settings.settings;
    workspace[key] = !workspace[key];
    // Back from its window, the inspector needs its panel.
    if (key === 'inspectorFloating' && !workspace[key]) workspace.showRightpanel = true;
    this.changed();
  }

  /** With the viewport alone on screen, a panel asked for would not show. */
  private leaveViewportOnly(): void {
    if (this.host.host?.isFullScreen) this.host.host.toggleFullscreen();
  }

  private changed(): void {
    this.settings.saveSettings();
    setTimeout(() => this.editor.requestCanvasResize(), 30);
  }
}
