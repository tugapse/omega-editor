import { Colors, DirectionalLight, JsonSerializedData, Light, Scene } from 'omega-game-engine';
import { scoped } from '../../i18n/i18n';
import { DefaultSky } from './default-sky';

const tr = scoped('editor.scene.default_scene');

/** The scenes one starts from. */
export class DefaultScene {
  /**
   * A neutral place, with a directional light and an ambient one, so lit
   * meshes added to it are not black: what prefabs are edited in.
   *
   * @param {string} name - The name to assign to the newly created scene.
   * @returns {Scene} The configured default scene instance.
   */
  static create(name: string): Scene {
    const scene = DefaultScene.sunny(name);
    scene.addEntity(new Light(tr('label.ambient_light')));
    return scene;
  }

  /** The file of a new scene: a sun, and a sky that gives the light from all around with its own colours. */
  static file(name: string): JsonSerializedData {
    const json = DefaultScene.sunny(name).toJsonObject();
    return { ...json, objects: [...json['objects'], DefaultSky.entity(tr('label.sky'))] };
  }

  private static sunny(name: string): Scene {
    const scene = new Scene();
    scene.name = name;
    const sun = new DirectionalLight(tr('label.directional_light'));
    sun.color = Colors.white;
    sun.transform.rotate(50, -30, 0);
    scene.addEntity(sun);

    return scene;
  }
}

