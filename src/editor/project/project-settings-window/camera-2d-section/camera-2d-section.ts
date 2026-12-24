import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { CAMERA_2D_SIZE_LIMITS, Camera2DSettings } from 'src/runtime/new-scene-settings';
import { HexColor } from 'src/runtime/hex-color';
import { scoped } from '../../../../i18n/i18n';
import { ProjectSettingsService } from '../../project-settings.service';
import { NumberInput } from '../number-input';

const tr = scoped('editor.project.project_settings_window');

/** Project settings ▸ the camera new 2D scenes start with. */
@Component({
  selector: 'editor-project-camera-2d-section',
  imports: [ColorFieldDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './camera-2d-section.html',
  styleUrls: ['../../../inspectors/settings/settings.scss'],
})
export class ProjectCamera2DSection {
  protected readonly tr = tr;
  protected readonly project = inject(ProjectSettingsService);

  protected get camera(): Camera2DSettings {
    return this.project.settings().camera2D;
  }

  protected background(): string {
    return HexColor.from(this.camera.background);
  }

  protected setSize(event: Event): void {
    this.change({ size: NumberInput.read(event, this.camera.size, CAMERA_2D_SIZE_LIMITS) });
  }

  protected setBackground(event: Event): void {
    this.change({ background: HexColor.read((event.target as HTMLInputElement).value) });
  }

  private change(changes: Partial<Camera2DSettings>): void {
    this.project.change({ camera2D: { ...this.camera, ...changes } });
  }
}
