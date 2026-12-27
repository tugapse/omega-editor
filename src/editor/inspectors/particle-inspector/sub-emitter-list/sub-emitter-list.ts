import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ParticleDefaults, ParticleMoment, ParticleSubEmitter, ParticleSystemBehaviour, ParticleValue } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { SubEffectService } from '@editor/scene/entities/sub-effect.service';
import { ValueField } from '@editor/shared/value-field/value-field';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.inspectors.particle_inspector.sub_emitter_list');
/** The choice that makes a system, in place of one there is. */
const NEW = '\n';

/** The particles that some moments of a system's particles make, in systems of the entities under it. */
@Component({
  selector: 'editor-sub-emitter-list',
  imports: [ValueField],
  templateUrl: './sub-emitter-list.html',
  styleUrls: ['../../settings/settings.scss', './sub-emitter-list.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SubEmitterList {
  protected readonly tr = tr;
  protected readonly NEW = NEW;
  protected readonly moments = [
    { when: ParticleMoment.Death, label: 'option.death' },
    { when: ParticleMoment.Bounce, label: 'option.bounce' },
    { when: ParticleMoment.Birth, label: 'option.birth' },
    { when: ParticleMoment.Life, label: 'option.life' },
  ];
  protected readonly bounce = ParticleMoment.Bounce;
  protected readonly life = ParticleMoment.Life;
  private readonly editor = inject(EditorService);
  private readonly effects = inject(SubEffectService);
  readonly system = input.required<ParticleSystemBehaviour>();

  protected get rows(): ParticleSubEmitter[] {
    return this.system().subEmitters;
  }

  /** The names of the entities that can make them. */
  protected get names(): string[] {
    return SubEffectService.names(this.system());
  }

  protected async add(): Promise<void> {
    const used = new Set(this.rows.map((r) => r.entity)), free = this.names.find((n) => !used.has(n)), row = ParticleDefaults.subEmitter(free);
    this.rows.push(row);
    if (free) this.editor.sceneEdited.emit();
    else await this.make(row);
  }

  protected remove(index: number): void {
    this.rows.splice(index, 1);
    this.editor.sceneEdited.emit();
  }

  protected async setEntity(row: ParticleSubEmitter, name: string): Promise<void> {
    if (name === NEW) return this.make(row);
    row.entity = name;
    this.editor.sceneEdited.emit();
  }

  protected set<K extends 'when' | 'color'>(row: ParticleSubEmitter, key: K, value: ParticleSubEmitter[K]): void {
    row[key] = value;
    this.editor.sceneEdited.emit();
  }

  protected setCount(row: ParticleSubEmitter, count: ParticleValue): void {
    row.count = count;
    this.editor.sceneEdited.emit();
  }

  protected percent(part: number): string {
    return `${Math.round(part * 100)}%`;
  }

  private make(row: ParticleSubEmitter): Promise<void> {
    return this.effects.make(this.system(), row);
  }
}
