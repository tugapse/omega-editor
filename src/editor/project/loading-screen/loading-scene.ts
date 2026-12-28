import { Camera, Color, JsonSerializedData, LoadingProgressBehaviour, Scene, SceneEntity, UiCanvas, UiFactory, UiImage, UiPanel, UiProgress, UiRect, UiText } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.project.loading_scene');

/** What the canvas takes for a context: the home page has none, and nothing is drawn here. */
const NO_GL = null as unknown as WebGL2RenderingContext;

/** The loading screen a project starts with: a picture, a bar and how much is loaded, over a plain colour. To be changed at will. */
export class LoadingScene {
  /**
   * The scene's file.
   * @param name The scene's name.
   * @param picture The image's URI (`asset://<id>`), or '' for a loading screen without one.
   */
  static file(name: string, picture: string): JsonSerializedData {
    const scene = new Scene();
    scene.name = name;
    scene.addEntity(LoadingScene.camera());
    const canvas = UiFactory.canvas(NO_GL, tr('label.canvas'));
    scene.addEntity(canvas);
    for (const part of [LoadingScene.background(), ...(picture ? [LoadingScene.picture(picture)] : []), LoadingScene.bar(), LoadingScene.text()]) {
      UiFactory.addTo(scene, [part], canvas);
    }
    return scene.toJsonObject();
  }

  private static camera(): Camera {
    const camera = new Camera();
    camera.name = tr('label.camera');
    camera.isMain = true;
    camera.drawSkybox = false;
    camera.background = [0.06, 0.08, 0.13, 1];
    return camera;
  }

  private static background(): SceneEntity {
    const look = Object.assign(new UiPanel(), { color: new Color(0.06, 0.08, 0.13), gradient: 'vertical', endColor: new Color(0.05, 0.24, 0.28), radius: 0, border: 0 });
    const entity = UiFactory.entity(tr('label.background'), [0, 0], look);
    entity.getBehaviour(UiRect)!.anchorTo('stretch');
    return entity;
  }

  private static picture(texture: string): SceneEntity {
    return LoadingScene.at(-70, UiFactory.entity(tr('label.picture'), [300, 336], Object.assign(new UiImage(), { texture, fit: 'contain' })));
  }

  private static bar(): SceneEntity {
    const bar = Object.assign(new UiProgress(), { value: 0, fillColor: new Color(0.25, 0.85, 0.85), radius: 7 });
    return LoadingScene.at(160, UiFactory.entity(tr('label.bar'), [440, 14], bar, new LoadingProgressBehaviour()));
  }

  private static text(): SceneEntity {
    const text = Object.assign(new UiText(), { text: tr('label.loading', { percent: 0 }), align: 'center', size: 22 });
    const progress = new LoadingProgressBehaviour();
    progress.text = tr('label.loading', { percent: '{percent}' });
    return LoadingScene.at(200, UiFactory.entity(tr('label.text'), [440, 36], text, progress));
  }

  /** From the middle of the screen, down. */
  private static at(y: number, entity: SceneEntity): SceneEntity {
    entity.getBehaviour(UiRect)!.position = { x: 0, y };
    return entity;
  }
}
