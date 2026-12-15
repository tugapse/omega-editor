/** The Omega player: runs a game exported by the editor (game/ next to this page). */
import { Scenes } from 'omega-game-engine';
import { applySoundSettings, silenceWhenHidden } from '../../src/runtime/scene-audio';
import { readSoundSettings } from '../../src/runtime/sound-settings';
import { makeEngine } from './game-engine';
import { GameLoader, loadManifest } from './game-loader';
import { GameLoop, Rgba } from './loop';
import { PlayerSceneHost } from './scene-host';
import { PlayerScreen } from './screen';
import { PlayerViewport } from './viewport';

/** `#rrggbb` as the numbers WebGL takes. */
function rgba(hex: string): Rgba {
  const n = /^#[0-9a-f]{6}$/i.test(hex) ? parseInt(hex.slice(1), 16) : 0;
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
}

async function start(screen: PlayerScreen): Promise<void> {
  const canvas = document.getElementById('game') as HTMLCanvasElement;
  const gl = canvas.getContext('webgl2');
  if (!gl) {
    screen.show('This game needs WebGL 2, which this browser or device does not offer.');
    return;
  }
  const manifest = await loadManifest();
  const first = manifest.scenes.find((s) => s.id === manifest.startScene) ?? manifest.scenes[0];
  if (!first) throw new Error('The game has no scenes.');

  const loader = new GameLoader(manifest);
  loader.onProgress = (done, total) => screen.progress(done, total);
  loader.register();

  const engine = await makeEngine(loader.scriptsUrl);
  engine.initialize(canvas);
  const viewport = new PlayerViewport(canvas, gl, engine);
  viewport.update();
  silenceWhenHidden();
  const sound = readSoundSettings(manifest.sound);
  applySoundSettings(sound);
  Scenes.setHost(new PlayerSceneHost(gl, engine, manifest.scenes, loader, sound));
  await Scenes.load(first.name);

  let camera: boolean | null = null;
  const loop = new GameLoop(gl, engine, viewport, rgba(manifest.background), (found) => {
    if (found === camera) return;
    camera = found;
    if (found) screen.hide();
    else screen.show('This scene has no camera.');
  });
  loop.start();
  // The engine listens for keys on the canvas.
  canvas.focus();
}

const screen = new PlayerScreen();
start(screen).catch((error) => {
  console.error(error);
  screen.show(`The game could not start. ${error instanceof Error ? error.message : error}`);
});
