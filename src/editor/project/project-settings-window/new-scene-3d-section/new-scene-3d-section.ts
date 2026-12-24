import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SCENE_3D_LIMITS, Scene3DSettings } from 'src/runtime/new-scene-settings';
import { scoped } from '../../../../i18n/i18n';
import { ProjectSettingsService } from '../../project-settings.service';
import { NumberInput } from '../number-input';

const tr = scoped('editor.project.project_settings_window');

/** Project settings ▸ what new 3D scenes start with. */
@Component({
  selector: 'editor-project-new-scene-3d-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './new-scene-3d-section.html',
  styleUrls: ['../../../inspectors/settings/settings.scss'],
})
export class ProjectNewScene3DSection {
  protected readonly tr = tr;
  protected readonly project = inject(ProjectSettingsService);
  protected readonly limits = SCENE_3D_LIMITS;
  protected readonly parts = [
    { key: 'sky', label: tr('label.sky') },
    { key: 'sun', label: tr('label.sun') },
    { key: 'ambientLight', label: tr('label.ambient_light') },
    { key: 'camera', label: tr('label.camera') },
  ] as const;

  protected get scene(): Scene3DSettings {
    return this.project.settings().scene3D;
  }

  protected toggle(key: 'sky' | 'sun' | 'ambientLight' | 'camera', event: Event): void {
    this.change({ [key]: (event.target as HTMLInputElement).checked });
  }

  protected setNumber(key: 'fieldOfView' | 'farPlane', event: Event): void {
    this.change({ [key]: NumberInput.read(event, this.scene[key], SCENE_3D_LIMITS[key]) });
  }

  private change(changes: Partial<Scene3DSettings>): void {
    this.project.change({ scene3D: { ...this.scene, ...changes } });
  }
}
