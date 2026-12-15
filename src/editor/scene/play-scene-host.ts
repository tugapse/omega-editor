import {
  JsonSerializedData,
  PhysicsWorld,
  PrefabData,
  refreshPrefabInstances,
  Scene,
  SceneHost,
  SceneManager,
} from 'omega-game-engine';
import type { GameScene } from 'src/game-build/game-format';
import { SceneHold } from 'src/runtime/scene-hold';
import { startSceneAudio } from 'src/runtime/scene-audio';
import type { SoundSettings } from 'src/runtime/sound-settings';
import { startScenePhysics } from 'src/runtime/scene-physics';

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

  async prepare(name: string): Promise<Scene> {
    const { gl, scenes } = this.source;
    this.hold.freeze(this.source.current());
    const { id } = scenes.find((s) => s.name === name)!;
    const scene = await SceneManager.loadScene(gl, await this.source.loadScene(id));
    await refreshPrefabInstances(gl, scene, (uri) => this.source.loadPrefab(uri));
    this.physics = await startScenePhysics(scene);
    startSceneAudio(scene, this.source.sound());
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
