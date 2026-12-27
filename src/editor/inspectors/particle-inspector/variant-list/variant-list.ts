import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ParticleVariant } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { scoped } from '../../../../i18n/i18n';
import { MeshSlot } from '../../mesh-slot/mesh-slot';
import { SettingFields } from '../../settings/setting-fields';

const tr = scoped('editor.inspectors.particle_inspector.variant_list');

/** The other models of a particle system: each particle is one of them, by chance. */
@Component({
  selector: 'editor-variant-list',
  imports: [MeshSlot],
  templateUrl: './variant-list.html',
  styleUrls: ['../../settings/settings.scss', './variant-list.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class VariantList {
  protected readonly tr = tr;
  private readonly editor = inject(EditorService);
  /** Changed in place. */
  readonly variants = input.required<ParticleVariant[]>();

  protected add(): void {
    this.variants().push({ mesh: '', weight: 1 });
    this.editor.sceneEdited.emit();
  }

  protected remove(index: number): void {
    this.variants().splice(index, 1);
    this.editor.sceneEdited.emit();
  }

  protected setMesh(variant: ParticleVariant, mesh: string): void {
    variant.mesh = mesh;
    this.editor.sceneEdited.emit();
  }

  protected setWeight(variant: ParticleVariant, input: HTMLInputElement): void {
    variant.weight = SettingFields.parse(input.value, 0) ?? variant.weight;
    input.value = String(variant.weight);
  }
}
