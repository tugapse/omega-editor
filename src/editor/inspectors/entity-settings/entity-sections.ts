import { Camera, Light, Scene, SceneEntity } from 'omega-game-engine';
import { SettingSection } from '../settings/setting-fields';
import { CAMERA_SECTIONS } from './camera-fields';
import { LIGHT_SECTIONS } from './light-fields';
import { SCENE_SECTIONS } from './scene-fields';

/** The settings each kind of entity has of its own. */
export class EntitySections {
  static of(entity: SceneEntity): readonly SettingSection[] {
    if (entity instanceof Camera) return CAMERA_SECTIONS;
    if (entity instanceof Light) return LIGHT_SECTIONS;
    return entity instanceof Scene ? SCENE_SECTIONS : [];
  }

  /** The entity's own properties its settings are in. What a script's kind of entity adds is not among them. */
  static keys(entity: SceneEntity): Set<string> {
    return new Set(EntitySections.of(entity).flatMap((s) => s.fields.map((f) => f.at.split('.')[0])));
  }
}
