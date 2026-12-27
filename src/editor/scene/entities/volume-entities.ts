import { PostProcessVolume, SceneEntity } from 'omega-game-engine';

/** The box a new volume for a place starts with (m): a good sized room. */
const SIZE = [10, 5, 10] as const;

/** Makes entities that are post-process volumes. */
export class VolumeEntities {
  /**
   * @param isGlobal For the whole scene; otherwise for the cameras in its box.
   */
  static create(name: string, isGlobal: boolean): SceneEntity {
    const entity = SceneEntity.instanciate(name), volume = new PostProcessVolume();
    volume.isGlobal = isGlobal;
    // A place goes over the whole.
    volume.priority = isGlobal ? 0 : 1;
    // Something to see at once.
    volume.setEffect('bloom', {});
    volume.setEffect('vignette', {});
    entity.addBehaviour(volume);
    if (!isGlobal) entity.transform.setLocalScale(...SIZE);
    return entity;
  }
}
