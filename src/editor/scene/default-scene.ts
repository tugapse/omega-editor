import { AntiAliasing, Camera, CameraType, Colors, DirectionalLight, JsonSerializedData, Light, Scene } from 'omega-game-engine';
import { Camera2DSettings, NewSceneSettings, Scene3DSettings } from 'src/runtime/new-scene-settings';
import { ProjectSettings, ProjectSettingsData } from 'src/runtime/project-settings';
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
    const scene = new Scene();
    scene.name = name;
    scene.addEntity(DefaultScene.sun());
    scene.addEntity(new Light(tr('label.ambient_light')));
    return scene;
  }

  /**
   * The file of a new scene. 3D: a sun, and a sky that gives the light from all
   * around with its own colours. 2D: an orthographic camera looking down -Z at
   * the XY plane, over a plain colour, and an ambient light; no sky or sun.
   */
  static file(name: string, settings: ProjectSettings = ProjectSettingsData.defaults()): JsonSerializedData {
    if (settings.dimension === '2d') return DefaultScene.flat(name, settings.camera2D).toJsonObject();
    const json = DefaultScene.world(name, settings.scene3D).toJsonObject();
    if (!settings.scene3D.sky) return json;
    return { ...json, objects: [...json['objects'], DefaultSky.entity(tr('label.sky'))] };
  }

  /** The camera a 2D scene starts with: what Unity's 2D template starts with too. */
  static camera2D(name: string, settings: Camera2DSettings = NewSceneSettings.camera2D()): Camera {
    const camera = new Camera();
    camera.name = name;
    camera.isMain = true;
    camera.cameraType = CameraType.ORTHOGRAPHIC;
    camera.orthoSize = settings.size;
    camera.nearPlane = 0.3;
    camera.farPlane = 1000;
    camera.drawSkybox = false;
    camera.background = [...settings.background, 1];
    camera.transform.setLocalPosition(0, 0, 10);
    camera.transform.rotate(0, 180, 0);
    return camera;
  }

  /** The camera a 3D scene may start with: a little above the ground, looking at the middle of the scene. */
  private static camera3D(name: string, settings: Scene3DSettings): Camera {
    const camera = new Camera();
    camera.name = name;
    camera.isMain = true;
    camera.fieldOfView = settings.fieldOfView;
    camera.farPlane = settings.farPlane;
    camera.transform.setLocalPosition(0, 1, 10);
    camera.transform.rotate(0, 180, 0);
    return camera;
  }

  private static flat(name: string, camera: Camera2DSettings): Scene {
    const scene = new Scene();
    scene.name = name;
    scene.addEntity(DefaultScene.camera2D(tr('label.main_camera'), camera));
    scene.addEntity(new Light(tr('label.ambient_light')));
    return scene;
  }

  private static world(name: string, settings: Scene3DSettings): Scene {
    const scene = new Scene();
    scene.name = name;
    // Not in 2D scenes: it would soften pixel art.
    scene.renderPipeline.settings.antiAliasing = AntiAliasing.Fxaa;
    if (settings.camera) scene.addEntity(DefaultScene.camera3D(tr('label.main_camera'), settings));
    if (settings.sun) scene.addEntity(DefaultScene.sun());
    if (settings.ambientLight) scene.addEntity(new Light(tr('label.ambient_light')));
    return scene;
  }

  private static sun(): DirectionalLight {
    const sun = new DirectionalLight(tr('label.directional_light'));
    sun.color = Colors.white;
    sun.transform.rotate(50, -30, 0);
    return sun;
  }
}
