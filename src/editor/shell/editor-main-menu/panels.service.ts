import { inject, Injectable } from '@angular/core';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { EditorHostService } from '@editor/core/editor-host.service';
import { EditorStateService } from '@editor/core/editor-state.service';
import { EditorService } from '@editor/core/editor.service';
import { EditorSettingsService } from '@editor/core/editor.settings';
import { DockService } from '@editor/shell/docking/dock.service';
import { DockZone } from '@editor/shell/docking/dock-zones';
import { WindowService } from '@editor/shell/window/window.service';
import { scoped } from '../../../i18n/i18n';
import { AssetsExplorerComponent } from '@editor/assets/explorer/assets-explorer.component';

const tr = scoped('editor.editor_main_menu');

export type PanelKey = 'showLeftpanel' | 'showRightpanel' | 'showFooter' | 'inspectorFloating';

const PANEL_ZONES: Partial<Record<PanelKey, DockZone>> = { showLeftpanel: 'left', showRightpanel: 'right', showFooter: 'bottom' };

/** Shows and hides the panels around the viewport, and remembers it. */
@Injectable({ providedIn: 'root' })
export class PanelsService {
  private readonly settings = inject(EditorSettingsService);
  private readonly windows = inject(WindowService);
  private readonly dock = inject(DockService);
  private readonly editor = inject(EditorService);
  private readonly state = inject(EditorStateService);
  private readonly host = inject(EditorHostService);

  /** A menu row for each panel. */
  toggles(): MenuNode[] {
    const { viewport } = this.settings.settings;
    const panel = (key: PanelKey, label: string): MenuNode => ({ id: `panel-${key}`, label, checked: this.isShown(key), run: () => this.toggle(key) });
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
    this.dock.select('bottom', null);
    AssetsExplorerComponent.showDocked(this.settings, this.windows, this.editor, this.state);
  }

  showConsole(): void {
    this.showTab('console');
  }

  showAnimation(): void {
    this.showTab('animation');
  }

  private showTab(tab: 'console' | 'animation'): void {
    this.leaveViewportOnly();
    this.dock.select('bottom', null);
    this.settings.settings.workspace.showFooter = true;
    this.settings.settings.workspace.footerTab = tab;
    this.state.footerTab.set(tab);
    this.changed();
  }

  /** Whether a panel is on screen: not while the viewport is alone, nor the inspector's while it is a window. */
  isShown(key: PanelKey): boolean {
    const { workspace } = this.settings.settings;
    if (this.host.host?.isFullScreen) return false;
    return !!workspace[key] && !(key === 'showRightpanel' && workspace.inspectorFloating);
  }

  /** Shows a panel that is not on screen, hides one that is. */
  toggle(key: PanelKey): void {
    const show = !this.isShown(key);
    this.leaveViewportOnly();
    const { workspace } = this.settings.settings;
    workspace[key] = show;
    // Not behind a window docked in its place.
    const zone = PANEL_ZONES[key];
    if (show && zone) this.dock.select(zone, null);
    // The inspector is in its panel or in its window.
    if (key === 'inspectorFloating' && !show) workspace.showRightpanel = true;
    if (key === 'showRightpanel' && show) workspace.inspectorFloating = false;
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
