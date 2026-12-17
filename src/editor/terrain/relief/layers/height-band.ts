import { ShapeNoise } from './shape-noise';

/** The heights of the ground a shape acts on, in metres. */
export interface HeightBand {
  /** Lowest ground it acts on; null: no limit. */
  from: number | null;
  /** Highest ground it acts on; null: no limit. */
  to: number | null;
  /** Metres outside the limits over which it fades out. */
  fade: number;
}

/** Fade of a new band (m). */
const DEFAULT_FADE = 10;
/** Widest fade (m). */
export const MAX_HEIGHT_FADE = 200;

/** Works out and changes height bands. */
export class HeightBands {
  /**
   * How much a band lets through at a height.
   * @param band The band; limits given the wrong way round are swapped.
   * @param ground The ground's height (m).
   * @returns 0 to 1.
   */
  static weight(band: HeightBand, ground: number): number {
    let { from, to } = band;
    if (from !== null && to !== null && from > to) [from, to] = [to, from];
    const fade = Math.max(band.fade, 1e-6);
    const above = from === null ? 1 : ShapeNoise.smoothstep(from - fade, from, ground);
    const below = to === null ? 1 : ShapeNoise.smoothstep(to + fade, to, ground);
    return above * below;
  }

  /**
   * A band with some fields changed.
   * @param band The band, if there is one.
   * @param change The fields to change.
   * @returns The new band, or undefined when it has no limit left.
   */
  static with(band: HeightBand | undefined, change: Partial<HeightBand>): HeightBand | undefined {
    const next = { from: null, to: null, fade: DEFAULT_FADE, ...band, ...change };
    return next.from === null && next.to === null ? undefined : next;
  }

  /**
   * A band from untrusted JSON.
   * @returns The band, or undefined when it limits nothing.
   */
  static read(raw: any): HeightBand | undefined {
    const limit = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
    const fade = limit(raw?.fade) ?? DEFAULT_FADE;
    return HeightBands.with(undefined, { from: limit(raw?.from), to: limit(raw?.to), fade: Math.min(Math.max(fade, 0), MAX_HEIGHT_FADE) });
  }
}
