import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SortingLayers } from 'omega-game-engine';
import { scoped } from '../../../../i18n/i18n';
import { ProjectSettingsService } from '../../project-settings.service';
import { SortingLayerEdits } from '../../sorting-layer-edits';

const tr = scoped('editor.project.project_settings_window');

/** Project settings ▸ Sprites and sorting layers, of 2D projects. */
@Component({
  selector: 'editor-project-sprites-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sprites-section.html',
  styleUrls: ['../../../inspectors/settings/settings.scss', './sprites-section.scss'],
})
export class ProjectSpritesSection {
  protected readonly tr = tr;
  protected readonly project = inject(ProjectSettingsService);
  protected readonly defaultLayer = SortingLayers.DEFAULT;

  protected setPixelsPerUnit(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (value > 0) this.project.change({ pixelsPerUnit: value });
  }

  protected setPixelArt(event: Event): void {
    this.project.change({ pixelArt: (event.target as HTMLInputElement).checked });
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
