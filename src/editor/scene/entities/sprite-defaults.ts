import { SceneEntity, SpriteRendererBehaviour, SpriteShapeBehaviour, TilemapBehaviour } from 'omega-game-engine';
import { ProjectSettings } from 'src/runtime/project-settings';

/** Gives new sprites, tilemaps and sprite shapes what the project's settings say they start with. */
export class SpriteDefaults {
  static prepare(behaviour: unknown, settings: ProjectSettings): void {
    const drawsPictures = behaviour instanceof SpriteRendererBehaviour || behaviour instanceof TilemapBehaviour || behaviour instanceof SpriteShapeBehaviour;
    if (drawsPictures) behaviour.pixelArt = settings.pixelArt;
  }

  static prepareEntity(entity: SceneEntity, settings: ProjectSettings): SceneEntity {
    for (const behaviour of entity.behaviours) SpriteDefaults.prepare(behaviour, settings);
    return entity;
  }
}
