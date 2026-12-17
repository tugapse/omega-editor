import { Scene, Sound } from 'omega-game-engine';
import { GameSound } from '../../src/runtime/scene-audio';

/**
 * The note that asks for a click: browsers keep a page silent until the
 * player touches it. Shown only for a scene with sound to start, and gone with
 * the first click or key.
 */
export class SoundHint {
  private readonly note = document.getElementById('sound')!;

  /** A scene started. */
  show(scene: Scene): void {
    if (Sound.unlocked || !GameSound.soundsOnStart(scene)) return;
    this.note.hidden = false;
    Sound.onUnlocked(() => (this.note.hidden = true));
  }
}
