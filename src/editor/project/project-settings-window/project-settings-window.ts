import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ProjectDimension } from 'src/runtime/project-settings';
import { scoped } from '../../../i18n/i18n';
import { ProjectSettingsService } from '../project-settings.service';
import { ProjectCamera2DSection } from './camera-2d-section/camera-2d-section';
import { ProjectLoadingSection } from './loading-section/loading-section';
import { ProjectNewScene3DSection } from './new-scene-3d-section/new-scene-3d-section';
import { ProjectPhysicsSection } from './physics-section/physics-section';
import { ProjectSpritesSection } from './sprites-section/sprites-section';

const tr = scoped('editor.project.project_settings_window');

/** Project settings: 2D or 3D, and what each kind of game has to set. */
@Component({
  selector: 'editor-project-settings-window',
  imports: [ProjectCamera2DSection, ProjectLoadingSection, ProjectNewScene3DSection, ProjectPhysicsSection, ProjectSpritesSection],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-settings-window.html',
  styleUrls: ['../../inspectors/settings/settings.scss', './project-settings-window.scss'],
})
export class ProjectSettingsWindow {
  protected readonly tr = tr;
  protected readonly project = inject(ProjectSettingsService);

  protected setDimension(dimension: ProjectDimension): void {
    this.project.change({ dimension });
  }
}
