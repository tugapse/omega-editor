import { QualityProfiles, QualityProfileSet } from 'omega-game-engine';

/** The quality profiles of a running game: in the editor's Play and in the player. */
export class GameQuality {
  /**
   * Gives the game its profiles, and uses the one for this device.
   * @param set The project's profiles; null: none.
   * @param gl What it draws with.
   */
  static start(set: QualityProfileSet | null, gl: WebGL2RenderingContext): void {
    QualityProfiles.load(set);
    QualityProfiles.use(QualityProfiles.suggested(gl));
  }
}
