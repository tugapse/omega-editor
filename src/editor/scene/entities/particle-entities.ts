import { ParticleDefaults, ParticleSystemBehaviour, ParticleValues, SceneEntity } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { ParticlePreset, ParticlePresets, SubPreset } from './particle-presets';

const tr = scoped('editor.scene_tree');

/** Rain and snow fall from this far over what the camera looks at (m). */
const SKY = 8;

/** Makes entities that are particle systems. */
export class ParticleEntities {
  /** The entity of an effect, with those of its other parts under it. */
  static create(gl: WebGL2RenderingContext, name: string, preset: SubPreset & Pick<ParticlePreset, 'others'>, flat: boolean): SceneEntity {
    const entity = SceneEntity.instanciate(name), system = new ParticleSystemBehaviour(gl);
    ParticlePresets.apply(system, preset, flat);
    entity.addBehaviour(system);
    for (const { preset: part, when, count, speed = 0, color = false } of preset.others ?? []) {
      const under = ParticleEntities.create(gl, tr(`label.${part.key}`), part, flat);
      under.transform.setParent(entity.transform);
      system.subEmitters.push({ ...ParticleDefaults.subEmitter(under.name), when, count: ParticleValues.constant(count), speed, color });
    }
    return entity;
  }

  /** How far above the ground it goes: what falls, from the sky; the rest, on it. */
  static lift(system: ParticleSystemBehaviour): number {
    const { shape, start } = system;
    return shape.width >= 20 && start.speed.value < 0 ? SKY : 0;
  }
}
