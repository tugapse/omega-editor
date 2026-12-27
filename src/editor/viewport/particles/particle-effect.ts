import { ParticleSystemBehaviour, SceneEntity } from 'omega-game-engine';

/** The particle systems that make one effect: those under the highest entity that has one. */
export class ParticleEffect {
  static of(entity: SceneEntity | null | undefined): ParticleSystemBehaviour[] {
    if (!entity?.getBehaviour(ParticleSystemBehaviour)) return [];
    let top = entity;
    for (let e = entity.transform.parent?.parentEntity; e; e = e.transform.parent?.parentEntity)
      if (e.getBehaviour(ParticleSystemBehaviour)) top = e;
    return [top, ...top.descendants()].flatMap((e) => e.behaviours.filter((b): b is ParticleSystemBehaviour => b instanceof ParticleSystemBehaviour));
  }
}
