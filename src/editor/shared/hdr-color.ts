import { colorToHex, hexToColor } from './color-hex';

/** An HDR sRGB colour split into a base colour (0..1, as a picker shows it), an intensity multiplier and an alpha. */
export interface HdrColorParts {
  base: number[];
  intensity: number;
  alpha: number;
}

/** Splits an unclamped sRGB vec4: its peak is the intensity when it is over 1. */
export function decomposeHdrColor(numbers: readonly number[]): HdrColorParts {
  const rgb = [0, 1, 2].map((i) => Math.max(numbers[i] ?? 0, 0));
  const intensity = Math.max(...rgb, 1);
  return { base: rgb.map((n) => n / intensity), intensity, alpha: numbers[3] ?? 1 };
}

/** The unclamped sRGB vec4 of the parts. */
export function composeHdrColor({ base, intensity, alpha }: HdrColorParts): number[] {
  return [...base.map((n) => n * intensity), alpha];
}

/** Clamps an HDR vec4 back into the 0..1 sRGB range (when leaving HDR mode). */
export function clampSdrColor(numbers: readonly number[]): number[] {
  return [0, 1, 2, 3].map((i) => Math.min(Math.max(numbers[i] ?? (i === 3 ? 1 : 0), 0), 1));
}

/**
 * HDR colours while they are edited. A vec4 alone does not say which base and
 * intensity made it (black at any intensity, a dark colour made bright), so what
 * was picked is remembered for as long as the colour is still that one.
 */
export class HdrColorEdits {
  private readonly picked = new Map<string, HdrColorParts>();

  /** The base colour for a picker ("#rrggbb"). */
  hex(key: string, numbers: readonly number[]): string {
    return colorToHex(this.parts(key, numbers).base);
  }

  intensity(key: string, numbers: readonly number[]): number {
    return Math.round(this.parts(key, numbers).intensity * 1000) / 1000;
  }

  /** The colour with another base, at the same intensity. */
  withHex(key: string, numbers: readonly number[], hex: string): number[] {
    return this.pick(key, { ...this.parts(key, numbers), base: hexToColor(hex).slice(0, 3) });
  }

  /** The colour at another intensity, or null when the text is not one (an empty field, being typed). */
  withIntensity(key: string, numbers: readonly number[], raw: string): number[] | null {
    const intensity = Number(raw);
    if (!raw.trim() || !Number.isFinite(intensity)) return null;
    return this.pick(key, { ...this.parts(key, numbers), intensity: Math.max(0, intensity) });
  }

  /** Forgets what was picked: the keys are now of other colours. */
  clear(): void {
    this.picked.clear();
  }

  private pick(key: string, parts: HdrColorParts): number[] {
    this.picked.set(key, parts);
    return composeHdrColor(parts);
  }

  private parts(key: string, numbers: readonly number[]): HdrColorParts {
    const picked = this.picked.get(key);
    const same = picked && composeHdrColor(picked).slice(0, 3).every((n, i) => n === numbers[i]);
    return same ? { ...picked, alpha: numbers[3] ?? 1 } : decomposeHdrColor(numbers);
  }
}
