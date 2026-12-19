import { SkyboxRenderer, SunBehaviour } from 'omega-game-engine';
import { SettingsTarget } from '../settings/settings-target';
import { SkyMode, SkyTarget } from '../sky-inspector/sky-target';

/** A day cycle, and the kind of sky it is in, which decides what of it counts. */
export class DayTarget extends SettingsTarget {
  constructor(readonly sun: SunBehaviour) {
    super(() => sun);
  }

  get mode(): SkyMode {
    for (const entity of this.sun.parent?.scene?.objects ?? []) {
      const sky = entity.getBehaviour(SkyboxRenderer);
      if (sky) return new SkyTarget(sky).mode;
    }
    return 'colors';
  }

  /** The sun's light has the colours set here, and not the air's. */
  get ownLight(): boolean {
    return this.mode !== 'atmosphere' || !this.sun.sun.colorFromSky;
  }

  /** Shows the change also while the game is stopped. */
  override apply(): void {
    this.sun.update(0);
  }
}
