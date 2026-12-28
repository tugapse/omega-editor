import { Scenes } from 'omega-game-engine';
import { GameLoader } from './game-loader';
import { GameLoop, Rgba } from './game-loop';
import { PlayerSceneHost } from './player-scene-host';
import { PlayerScreen } from './player-screen';
import { PlayerViewport } from './player-viewport';
import { PlayerEngine } from './player-engine';
import { GameInput } from '../../src/runtime/game-input';
import { GameSound } from '../../src/runtime/game-sound';
import { GameQuality } from '../../src/runtime/game-quality';
import { ProjectSettingsData } from '../../src/runtime/project-settings';
import { SoundSettingsReader } from '../../src/runtime/sound-settings-reader';

/** Starts the game: reads it, makes its engine and runs its first scene. */
export class PlayerApp {
  constructor(private readonly screen: PlayerScreen) {}

  async start(): Promise<void> {
    const canvas = document.getElementById('game') as HTMLCanvasElement;
    const gl = canvas.getContext('webgl2');
    if (!gl) {
      this.screen.show('This game needs WebGL 2, which this browser or device does not offer.');
      return;
    }
    const manifest = await GameLoader.manifest();
    const first = manifest.scenes.find((s) => s.id === manifest.startScene) ?? manifest.scenes[0];
    if (!first) throw new Error('The game has no scenes.');

    const loader = new GameLoader(manifest);
    loader.onProgress = (done, total) => this.screen.progress(done, total);
    loader.register();

    // Before the project's scripts, which may add actions of their own.
    const project = ProjectSettingsData.read(manifest.project);
    ProjectSettingsData.apply(project);
    GameInput.start(project.input);
    const engine = await PlayerEngine.create(loader.scriptsUrl);
    engine.initialize(canvas);
    const viewport = new PlayerViewport(canvas, gl, engine);
    viewport.update();
    GameQuality.start(manifest.quality ?? null, gl);
    GameSound.silenceWhenHidden();
    const sound = SoundSettingsReader.read(manifest.sound);
    GameSound.apply(sound);
    Scenes.setHost(new PlayerSceneHost(gl, engine, manifest.scenes, loader, sound, project.loading));

    let camera: boolean | null = null;
    const loop = new GameLoop(gl, engine, viewport, PlayerApp.rgba(manifest.background), (found) => {
      if (found === camera) return;
      camera = found;
      if (found) this.screen.hide();
      else this.screen.show('This scene has no camera.');
    });
    // Before the first scene: the loading screen is drawn while it gets ready.
    loop.start();
    await Scenes.load(first.name);
    // The engine listens for keys on the canvas.
    canvas.focus();
  }

  /** `#rrggbb` as the numbers WebGL takes. */
  private static rgba(hex: string): Rgba {
    const n = /^#[0-9a-f]{6}$/i.test(hex) ? parseInt(hex.slice(1), 16) : 0;
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
  }
}
