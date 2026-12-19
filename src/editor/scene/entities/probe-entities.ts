import { ReflectionProbe, SceneEntity } from 'omega-game-engine';

/** The box a new probe starts with (m): a good sized room. */
const SIZE = [10, 5, 10] as const;

/** Makes entities that are reflection probes. */
export class ProbeEntities {
  static create(name: string): SceneEntity {
    const entity = SceneEntity.instanciate(name);
    entity.addBehaviour(new ReflectionProbe());
    entity.transform.setLocalScale(...SIZE);
    return entity;
  }
}
