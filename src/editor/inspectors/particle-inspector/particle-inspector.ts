import { ChangeDetectionStrategy, Component, forwardRef, inject, Input } from '@angular/core';
import { ParticleKind, ParticleSystemBehaviour } from 'omega-game-engine';
import { TextureChoice } from '@editor/assets/texture-refs';
import { EditorService } from '@editor/core/editor.service';
import { BehaviourPanel } from '@editor/inspectors/behaviour-panel/behaviour-panel';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { ParticleMeshes } from '@editor/scene/entities/particle-meshes';
import { scoped } from '../../../i18n/i18n';
import { INSPECTED_BEHAVIOUR } from '../behaviour-inspector/inspected-behaviour';
import { MeshSlot } from '../mesh-slot/mesh-slot';
import { RendererMaterial } from '../renderer-material/renderer-material';
import { BehaviourTarget } from '../settings/behaviour-target';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { TextureSlot } from '../texture-slot/texture-slot';
import { BurstList } from './burst-list/burst-list';
import { COLLISION_SECTIONS, TRAIL_SECTIONS } from './particle-event-fields';
import { EMISSION_SECTIONS, LIFE_SECTIONS, MOTION_SECTIONS, SHAPE_SECTIONS, START_SECTIONS, TIME_SECTIONS } from './particle-fields';
import { KIND_SECTIONS, LOOK_SECTIONS, SHEET_SECTIONS } from './particle-look-fields';
import { SubEmitterList } from './sub-emitter-list/sub-emitter-list';
import { VariantList } from './variant-list/variant-list';

const tr = scoped('editor.inspectors.particle_inspector');

/** A particle system's inspector: what each particle is, how they are born, move and change. */
@Component({
  selector: 'editor-particle-inspector',
  imports: [BehaviourPanel, InpectorTogglePanel, SettingSections, TextureSlot, MeshSlot, RendererMaterial, BurstList, VariantList, SubEmitterList],
  // The material's file bar makes an instance for this renderer.
  providers: [{ provide: INSPECTED_BEHAVIOUR, useExisting: forwardRef(() => ParticleInspector) }],
  templateUrl: './particle-inspector.html',
  styleUrl: '../settings/settings.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ParticleInspector {
  protected readonly tr = tr;
  private readonly editor = inject(EditorService);
  protected readonly time = TIME_SECTIONS;
  protected readonly kind = KIND_SECTIONS;
  protected readonly look = LOOK_SECTIONS;
  protected readonly sheet = SHEET_SECTIONS;
  protected readonly meshes = ParticleMeshes.all;
  /** Each under a title that folds. */
  protected readonly parts = [
    { title: 'title.start', sections: START_SECTIONS },
    { title: 'title.emission', sections: EMISSION_SECTIONS, bursts: true },
    { title: 'title.shape', sections: SHAPE_SECTIONS },
    { title: 'title.motion', sections: MOTION_SECTIONS },
    { title: 'title.over_life', sections: LIFE_SECTIONS },
    { title: 'title.collision', sections: COLLISION_SECTIONS },
    { title: 'title.trails', sections: TRAIL_SECTIONS, trails: true },
  ];
  protected target!: BehaviourTarget<ParticleSystemBehaviour>;

  @Input({ required: true }) set system(system: ParticleSystemBehaviour) {
    this.target = new BehaviourTarget(system);
  }
  get system(): ParticleSystemBehaviour {
    return this.target.behaviour;
  }

  /** The system, for the inspectors nested here. */
  get behaviour(): ParticleSystemBehaviour {
    return this.system;
  }

  protected get isModel(): boolean {
    return this.system.kind === ParticleKind.Model;
  }

  protected setImage(choice: TextureChoice | null): void {
    this.target.set('textureUri', choice?.uri ?? '');
    this.editor.sceneEdited.emit();
  }

  protected setTrailImage(choice: TextureChoice | null): void {
    this.target.set('trails.textureUri', choice?.uri ?? '');
    this.editor.sceneEdited.emit();
  }

  /** Each particle is one of the simple shapes from now on. */
  protected useShape(select: HTMLSelectElement): void {
    const primitive = this.meshes[Number(select.value)];
    if (select.value !== '' && primitive) this.system.useMeshData(ParticleMeshes.make(primitive));
    select.value = '';
  }

  /** Each particle is a mesh of a model file from now on. */
  protected async useMesh(uri: string): Promise<void> {
    try {
      await this.system.useMeshUri(uri);
      this.editor.sceneEdited.emit();
    } catch (error) {
      console.error(`[ParticleInspector] Cannot draw ${uri}`, error);
    }
  }
}
