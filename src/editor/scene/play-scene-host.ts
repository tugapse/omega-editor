import {
  JsonSerializedData,
  PhysicsWorld,
  PrefabData,
  PrepareOptions,
  Scene,
  SceneHost,
  SceneManager,
  PrefabInstances,
} from 'omega-game-engine';
import type { GameScene } from 'src/game-build/game-format';
import { SceneHold } from 'src/runtime/scene-hold';
import { LoadingSettings, LoadingSettingsData } from 'src/runtime/loading-settings';
import type { SoundSettings } from 'src/runtime/sound-settings-reader';
import { GameSound } from 'src/runtime/game-sound';
import { ScenePhysics } from 'src/runtime/scene-physics';

/** What the editor gives the host: the project's files and the viewport. */
export interface PlaySceneSource {
  gl: WebGL2RenderingContext;
  /** The project's scenes. */
  scenes: readonly GameScene[];
  /** Reads a scene as it was last saved. */
  loadScene(id: string): Promise<JsonSerializedData>;
  /** Reads a prefab (null: gone). */
  loadPrefab(uri: string): Promise<PrefabData | null>;
  /** The project's sound. */
  sound(): SoundSettings;
  /** The project's loading screen. */
  loading(): LoadingSettings;
  /** The scene in the viewport. */
  current(): Scene;
  /** Puts a scene in the viewport in place of the current one, and starts it. */
  show(scene: Scene, physics: PhysicsWorld | null): void;
}

/**
 * `Scenes.load` while the game plays in the editor: the project's other scenes
 * as they were last saved. Stop goes back to the scene that was open.
 */
export class PlaySceneHost implements SceneHost {
  private readonly hold = new SceneHold();
  private physics: PhysicsWorld | null = null;

  constructor(private readonly source: PlaySceneSource) {}

  get names(): readonly string[] {
    return this.source.scenes.map((s) => s.name);
  }

  get loadingScreen(): string | null {
    return LoadingSettingsData.screenName(this.source.loading(), this.source.scenes);
  }

  loadsPlainly(name: string): boolean {
    return LoadingSettingsData.goesWithout(this.source.loading(), this.source.scenes, name);
  }

  async prepare(name: string, { behindScreen }: PrepareOptions = {}): Promise<Scene> {
    const { gl, scenes } = this.source;
    if (behindScreen) this.hold.stepAside();
    else this.hold.freeze(this.source.current());
    const { id } = scenes.find((s) => s.name === name)!;
    const scene = await SceneManager.loadScene(gl, await this.source.loadScene(id));
    await PrefabInstances.refreshAll(gl, scene, (uri) => this.source.loadPrefab(uri));
    this.physics = await ScenePhysics.start(scene);
    GameSound.start(scene, this.source.sound());
    return scene;
  }

  activate(_name: string, scene: Scene): void {
    this.hold.release();
    this.source.show(scene, this.physics);
  }

  failed(name: string, error: unknown): void {
    console.error(`The scene '${name}' could not be loaded.`, error);
    this.hold.thaw();
  }
}
