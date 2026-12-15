import { Engine, isPrefabData, PrefabData, refreshPrefabInstances, Scene, SceneHost, SceneManager } from 'omega-game-engine';
import { GameScene } from '../../src/game-build/game-format';
import { SceneHold } from '../../src/runtime/scene-hold';
import { hearScene, startSceneAudio } from '../../src/runtime/scene-audio';
import { SoundSettings } from '../../src/runtime/sound-settings';
import { startScenePhysics } from '../../src/runtime/scene-physics';
import { GameLoader } from './game-loader';
import { SoundHint } from './sound-hint';

/** Loads the game's scenes and runs them in the engine (`Scenes.load` in scripts). */
export class PlayerSceneHost implements SceneHost {
  private readonly hold = new SceneHold();
  private readonly soundHint = new SoundHint();

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly engine: Engine,
    private readonly scenes: readonly GameScene[],
    private readonly loader: GameLoader,
    private readonly sound: SoundSettings,
  ) {}

  get names(): readonly string[] {
    return this.scenes.map((s) => s.name);
  }

  async prepare(name: string): Promise<Scene> {
    this.hold.freeze(this.engine.currentScene ?? null);
    const { id } = this.scenes.find((s) => s.name === name)!;
    const scene = await SceneManager.loadScene(this.gl, await this.loader.loadJson(id));
    // Loading replaces the render pipeline with the saved one, which has no context yet.
    scene.setGlRenderingContext(this.gl);
    // A prefab edited after the scene was saved: the editor brings its instances up to date on opening.
    await refreshPrefabInstances(this.gl, scene, (uri) => this.loadPrefab(uri));
    await startScenePhysics(scene);
    startSceneAudio(scene, this.sound);
    return scene;
  }

  activate(_name: string, scene: Scene): void {
    const before = this.engine.currentScene;
    this.hold.release();
    hearScene(scene);
    this.engine.loadScene(scene);
    scene.isRunning = true;
    before?.destroy();
    this.soundHint.show(scene);
  }

  failed(name: string, error: unknown): void {
    console.error(`The scene '${name}' could not be loaded.`, error);
    this.hold.thaw();
  }

  private async loadPrefab(uri: string): Promise<PrefabData | null> {
    const data: unknown = JSON.parse(await this.loader.loadText(uri));
    return isPrefabData(data) ? data : null;
  }
}
