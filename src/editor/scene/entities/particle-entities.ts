import { ParticleSystemBehaviour, SceneEntity } from 'omega-game-engine';
import { ParticlePreset, ParticlePresets } from './particle-presets';

/** Rain and snow fall from this far over what the camera looks at (m). */
const SKY = 8;

/** Makes entities that are particle systems. */
export class ParticleEntities {
  static create(gl: WebGL2RenderingContext, name: string, preset: ParticlePreset, flat: boolean): SceneEntity {
    const entity = SceneEntity.instanciate(name), system = new ParticleSystemBehaviour(gl);
    ParticlePresets.apply(system, preset, flat);
    entity.addBehaviour(system);
    return entity;
  }

  /** How far above the ground it goes: what falls, from the sky; the rest, on it. */
  static lift(system: ParticleSystemBehaviour): number {
    const { shape, start } = system;
    return shape.width >= 20 && start.speed.value < 0 ? SKY : 0;
  }
}
