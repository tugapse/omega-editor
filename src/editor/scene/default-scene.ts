import { Colors, DirectionalLight, Light, Scene } from 'omega-game-engine';
import { scoped } from '../../i18n/i18n';

const tr = scoped('editor.scene.default_scene');

/** The scene a new project starts with. */
export class DefaultScene {
  /**
   * A new scene, ready to work in: like Unity, it starts with a directional
   * light (and an ambient one), so lit meshes added to it are not black.
   *
   * @param {string} name - The name to assign to the newly created scene.
   * @returns {Scene} The configured default scene instance.
   */
  static create(name: string): Scene {
    const scene = new Scene();
    scene.name = name;

    const ambient = new Light(tr('label.ambient_light'));
    scene.addEntity(ambient);

    const sun = new DirectionalLight(tr('label.directional_light'));
    sun.color = Colors.white;
    sun.transform.rotate(50, -30, 0);
    scene.addEntity(sun);

    return scene;
  }
}

