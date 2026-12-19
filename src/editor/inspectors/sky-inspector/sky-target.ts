import { DirectionalLight, SkyboxRenderer, SkyboxShader, SunBehaviour } from 'omega-game-engine';
import { SettingsTarget } from '../settings/settings-target';

/** What the sky's colours come from. */
export type SkyMode = 'atmosphere' | 'colors' | 'picture';

/** A sky: its settings, which are its shader's, and what of the scene goes with it. */
export class SkyTarget extends SettingsTarget {
  constructor(readonly sky: SkyboxRenderer) {
    super(() => sky.shader as SkyboxShader);
  }

  get shader(): SkyboxShader {
    return this.sky.shader as SkyboxShader;
  }

  /** The scene's day cycle, if it has one: it moves the sun and the moon. */
  get sun(): SunBehaviour | undefined {
    for (const entity of this.sky.parent?.scene?.objects ?? []) {
      const sun = entity.getBehaviour(SunBehaviour);
      if (sun?.active) return sun;
    }
    return undefined;
  }

  /** The light the sun of an atmosphere follows when there is no day cycle. */
  get light(): DirectionalLight | undefined {
    return this.sky.parent?.scene?.lights.find((l) => l instanceof DirectionalLight && l.active) as DirectionalLight | undefined;
  }

  get mode(): SkyMode {
    const { material } = this.sky;
    return material.atmosphere ? 'atmosphere' : material.panorama ? 'picture' : 'colors';
  }

  /** The sun's light, the fog and the moon's place change with the sky, also while the game is stopped. */
  override apply(): void {
    this.sun?.update(0);
  }
}
