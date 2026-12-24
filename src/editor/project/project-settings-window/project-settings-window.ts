import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SortingLayers } from 'omega-game-engine';
import { WindowService } from '@editor/shell/window/window.service';
import { ProjectDimension } from 'src/runtime/project-settings';
import { scoped } from '../../../i18n/i18n';
import { ProjectSettingsService } from '../project-settings.service';
import { SortingLayerEdits } from '../sorting-layer-edits';

const tr = scoped('editor.project.project_settings_window');

/** Project settings: 2D or 3D, the pixels per unit new sprites get, and the sorting layers. */
@Component({
  selector: 'editor-project-settings-window',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-settings-window.html',
  styleUrls: ['../../inspectors/settings/settings.scss', './project-settings-window.scss'],
})
export class ProjectSettingsWindow {
  protected readonly tr = tr;
  protected readonly project = inject(ProjectSettingsService);
  protected readonly defaultLayer = SortingLayers.DEFAULT;

  static open(windows: WindowService): void {
    windows.openOnce({ component: ProjectSettingsWindow, kind: 'project-settings', title: tr('title.window'), iconName: 'fa-sliders', footer: '' });
  }

  protected setDimension(dimension: ProjectDimension): void {
    this.project.change({ dimension });
  }

  protected setPixelsPerUnit(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (value > 0) this.project.change({ pixelsPerUnit: value });
  }

  protected layers(): string[] {
    return this.project.settings().sortingLayers;
  }

  protected add(): void {
    this.project.change({ sortingLayers: SortingLayerEdits.add(this.layers(), tr('label.new_layer')) });
  }

  protected rename(from: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const next = SortingLayerEdits.rename(this.layers(), from, input.value);
    if (next) this.project.change({ sortingLayers: next });
    else input.value = from;
  }

  protected remove(name: string): void {
    this.project.change({ sortingLayers: SortingLayerEdits.remove(this.layers(), name) });
  }

  protected move(name: string, by: -1 | 1): void {
    this.project.change({ sortingLayers: SortingLayerEdits.move(this.layers(), name, by) });
  }
}
