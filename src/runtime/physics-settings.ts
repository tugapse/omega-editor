import type { PhysicsWorldOptions } from 'omega-game-engine';
import { SettingLimits, SettingValues, Triple } from './setting-values';

/** How a project's scenes are simulated. */
export interface PhysicsSettings {
  /** m/s²; 2D physics has no use for the Z. */
  gravity: Triple;
  stepsPerSecond: number;
  /** Steps at most in a frame: past them a slow game slows down instead of falling behind. */
  maxStepsPerFrame: number;
}

export const PHYSICS_LIMITS = {
  gravity: [-1000, 1000],
  stepsPerSecond: [20, 240],
  maxStepsPerFrame: [1, 20],
} satisfies Record<keyof PhysicsSettings, SettingLimits>;

/** Reading and defaults of the physics settings (pure). */
export class PhysicsSettingsData {
  /** The engine's own values. */
  static defaults(): PhysicsSettings {
    return { gravity: [0, -9.81, 0], stepsPerSecond: 60, maxStepsPerFrame: 5 };
  }

  static read(data: unknown): PhysicsSettings {
    const d = SettingValues.record(data);
    const base = PhysicsSettingsData.defaults();
    return {
      gravity: SettingValues.triple(d['gravity'], base.gravity, PHYSICS_LIMITS.gravity),
      stepsPerSecond: Math.round(SettingValues.number(d['stepsPerSecond'], base.stepsPerSecond, PHYSICS_LIMITS.stepsPerSecond)),
      maxStepsPerFrame: Math.round(SettingValues.number(d['maxStepsPerFrame'], base.maxStepsPerFrame, PHYSICS_LIMITS.maxStepsPerFrame)),
    };
  }

  static worldOptions(settings: PhysicsSettings): PhysicsWorldOptions {
    return {
      gravity: [...settings.gravity],
      fixedTimeStep: 1 / settings.stepsPerSecond,
      maxSubSteps: settings.maxStepsPerFrame,
    };
  }
}
