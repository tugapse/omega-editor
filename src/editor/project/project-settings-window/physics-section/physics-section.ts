import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PHYSICS_LIMITS, PhysicsSettings } from 'src/runtime/physics-settings';
import { scoped } from '../../../../i18n/i18n';
import { ProjectSettingsService } from '../../project-settings.service';
import { NumberInput } from '../number-input';

const tr = scoped('editor.project.project_settings_window');

/** Project settings ▸ Physics: gravity and how finely it is simulated. */
@Component({
  selector: 'editor-project-physics-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './physics-section.html',
  styleUrls: ['../../../inspectors/settings/settings.scss'],
})
export class ProjectPhysicsSection {
  protected readonly tr = tr;
  protected readonly project = inject(ProjectSettingsService);
  protected readonly limits = PHYSICS_LIMITS;

  /** The axes gravity has: 2D physics is on the XY plane. */
  protected axes(): string[] {
    return this.project.is2D() ? ['X', 'Y'] : ['X', 'Y', 'Z'];
  }

  protected setGravity(axis: number, event: Event): void {
    const gravity = [...this.physics.gravity] as PhysicsSettings['gravity'];
    gravity[axis] = NumberInput.read(event, gravity[axis], PHYSICS_LIMITS.gravity);
    this.change({ gravity });
  }

  protected setSteps(key: 'stepsPerSecond' | 'maxStepsPerFrame', event: Event): void {
    this.change({ [key]: NumberInput.read(event, this.physics[key], PHYSICS_LIMITS[key]) });
  }

  protected get physics(): PhysicsSettings {
    return this.project.settings().physics;
  }

  private change(changes: Partial<PhysicsSettings>): void {
    this.project.change({ physics: { ...this.physics, ...changes } });
  }
}
