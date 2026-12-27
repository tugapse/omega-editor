import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ParticleBurst, ParticleValue, ParticleValues } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { ValueField } from '@editor/shared/value-field/value-field';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.inspectors.particle_inspector.burst_list');

/** The bursts of a particle system: when, how many, and how many times. */
@Component({
  selector: 'editor-burst-list',
  imports: [ValueField],
  templateUrl: './burst-list.html',
  styleUrls: ['../../settings/settings.scss', './burst-list.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class BurstList {
  protected readonly tr = tr;
  private readonly editor = inject(EditorService);
  /** Changed in place. */
  readonly bursts = input.required<ParticleBurst[]>();

  protected add(): void {
    this.bursts().push({ time: 0, count: ParticleValues.constant(30), cycles: 1, interval: 0.5 });
    this.editor.sceneEdited.emit();
  }

  protected remove(index: number): void {
    this.bursts().splice(index, 1);
    this.editor.sceneEdited.emit();
  }

  protected setCount(burst: ParticleBurst, count: ParticleValue): void {
    burst.count = count;
    this.editor.sceneEdited.emit();
  }

  protected set(burst: ParticleBurst, key: 'time' | 'cycles' | 'interval', input: HTMLInputElement): void {
    const typed = input.value.trim() === '' ? NaN : Number(input.value);
    if (Number.isFinite(typed)) burst[key] = key === 'cycles' ? Math.max(Math.round(typed), 1) : Math.max(typed, 0);
    input.value = String(burst[key]);
  }
}
