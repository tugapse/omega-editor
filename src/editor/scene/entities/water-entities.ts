import { SceneEntity, WaterBehaviour } from 'omega-game-engine';

/** How big a new sheet of water is (m a side). */
const SIZE = 100;

/** Makes entities that are water. */
export class WaterEntities {
  static create(gl: WebGL2RenderingContext, name: string): SceneEntity {
    const entity = SceneEntity.instanciate(name);
    entity.addBehaviour(new WaterBehaviour(gl));
    entity.transform.setLocalScale(SIZE, 1, SIZE);
    return entity;
  }
}
