import { PostEffectName, PostLooks, PostProcessVolume } from 'omega-game-engine';

const rgb = (r: number, g: number, b: number) => ({ r, g, b, a: 1 });

/** The effects that make a mood. The others (contact shadows, focus, exposure) are as the scene needs them. */
export const MOOD_EFFECTS = ['bloom', 'grading', 'colorTable', 'vignette', 'aberration', 'grain'] as const satisfies readonly PostEffectName[];
export type MoodEffect = (typeof MOOD_EFFECTS)[number];

/** A look to start from: the effects it turns on, with what differs from doing nothing. */
export interface ReadyLook {
  /** Catalog key. */
  label: string;
  effects: Partial<Record<MoodEffect, object>>;
}

export const READY_LOOKS: readonly ReadyLook[] = [
  { label: 'button.look_glow', effects: { bloom: { intensity: 0.8 } } },
  {
    label: 'button.look_film',
    effects: {
      bloom: { intensity: 0.4 }, vignette: { intensity: 0.28 }, grain: { intensity: 0.2 },
      grading: { contrast: 1.08, saturation: 0.95, shadows: rgb(0.86, 0.97, 1), highlights: rgb(1, 0.95, 0.86) },
    },
  },
  {
    label: 'button.look_sunset',
    effects: { bloom: { intensity: 0.7, tint: rgb(1, 0.85, 0.7) }, grading: { temperature: 0.35, saturation: 1.12, shadows: rgb(0.92, 0.88, 1) }, vignette: { intensity: 0.2 } },
  },
  {
    label: 'button.look_night',
    effects: { bloom: { intensity: 1, threshold: 0.7 }, grading: { exposure: -0.7, temperature: -0.3, saturation: 0.75, contrast: 1.05 }, vignette: { intensity: 0.32 } },
  },
  {
    label: 'button.look_dream',
    effects: { bloom: { intensity: 1.4, threshold: 0.5, scatter: 0.85 }, grading: { exposure: 0.15, contrast: 0.9, saturation: 1.1, highlights: rgb(1, 0.93, 0.98) } },
  },
  {
    label: 'button.look_old',
    effects: { grading: { saturation: 0, contrast: 1.15, highlights: rgb(1, 0.95, 0.85) }, vignette: { intensity: 0.4 }, grain: { intensity: 0.6, size: 2 }, aberration: { intensity: 0.2 } },
  },
];

/** Gives volumes a look to start from. */
export class ReadyLooks {
  /** Turns on the look's effects and off the other ones that make a mood. Where the volume counts stays. */
  static apply(volume: PostProcessVolume, look: ReadyLook): void {
    const neutral = PostLooks.effects();
    for (const name of MOOD_EFFECTS) {
      const values = look.effects[name];
      if (values) volume.setEffect(name, { ...neutral[name], ...values });
      else volume[name].enabled = false;
    }
  }
}
