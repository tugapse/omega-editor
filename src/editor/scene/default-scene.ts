import { Camera, CameraType, Colors, DirectionalLight, JsonSerializedData, Light, Scene } from 'omega-game-engine';
import type { ProjectDimension } from 'src/runtime/project-settings';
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

  /**
   * The file of a new scene. 3D: a sun, and a sky that gives the light from all
   * around with its own colours. 2D: an orthographic camera looking down -Z at
   * the XY plane, over a plain colour, and an ambient light; no sky or sun.
   */
  static file(name: string, dimension: ProjectDimension = '3d'): JsonSerializedData {
    if (dimension === '2d') return DefaultScene.flat(name).toJsonObject();
    const json = DefaultScene.sunny(name).toJsonObject();
    return { ...json, objects: [...json['objects'], DefaultSky.entity(tr('label.sky'))] };
  }

  /** The camera a 2D scene starts with: what Unity's 2D template starts with too. */
  static camera2D(name: string): Camera {
    const camera = new Camera();
    camera.name = name;
    camera.isMain = true;
    camera.cameraType = CameraType.ORTHOGRAPHIC;
    camera.orthoSize = 5;
    camera.nearPlane = 0.3;
    camera.farPlane = 1000;
    camera.drawSkybox = false;
    camera.background = [...DefaultScene.BACKGROUND_2D];
    camera.transform.setLocalPosition(0, 0, 10);
    camera.transform.rotate(0, 180, 0);
    return camera;
  }

  /** The plain colour behind 2D scenes (sRGB). */
  static readonly BACKGROUND_2D: readonly [number, number, number, number] = [0.19, 0.3, 0.47, 1];

  private static flat(name: string): Scene {
    const scene = new Scene();
    scene.name = name;
    scene.addEntity(DefaultScene.camera2D(tr('label.main_camera')));
    scene.addEntity(new Light(tr('label.ambient_light')));
    return scene;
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

