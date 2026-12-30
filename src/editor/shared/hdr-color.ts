import { colorToHex, hexToColor } from './color-hex';

/** An HDR sRGB colour split into a 0..1 base hex, alpha, and intensity multiplier (>= 1 when bright). */
export interface HdrColorParts {
  hex: string;
  alpha: number;
  intensity: number;
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

/** Splits an unclamped sRGB vec4 into a 0..1 picker hex, alpha and intensity multiplier. */
export function decomposeHdrColor(numbers: readonly number[]): HdrColorParts {
  const r = Math.max(numbers[0] ?? 0, 0);
  const g = Math.max(numbers[1] ?? 0, 0);
  const b = Math.max(numbers[2] ?? 0, 0);
  const alpha = numbers[3] ?? 1;
  const peak = Math.max(r, g, b);
  if (peak > 1) {
    return { hex: colorToHex([r / peak, g / peak, b / peak, alpha]), alpha, intensity: round2(peak) };
  }
  return { hex: colorToHex([r, g, b, alpha]), alpha, intensity: 1 };
}

/** Replaces the base hue of an HDR vec4 while keeping its intensity and alpha. */
export function withHdrHex(numbers: readonly number[], hex: string): number[] {
  const { intensity, alpha } = decomposeHdrColor(numbers);
  const [r, g, b] = hexToColor(hex, alpha);
  return [r * intensity, g * intensity, b * intensity, alpha];
}

/** Replaces the intensity multiplier of an HDR vec4 while keeping its normalized base colour and alpha. */
export function withHdrIntensity(numbers: readonly number[], intensity: number): number[] {
  const r = Math.max(numbers[0] ?? 0, 0);
  const g = Math.max(numbers[1] ?? 0, 0);
  const b = Math.max(numbers[2] ?? 0, 0);
  const alpha = numbers[3] ?? 1;
  const scale = Math.max(0, intensity);
  const peak = Math.max(r, g, b);
  if (peak <= 0) return [0, 0, 0, alpha];
  const base = peak > 1 ? [r / peak, g / peak, b / peak] : [r, g, b];
  return [base[0]! * scale, base[1]! * scale, base[2]! * scale, alpha];
}

/** Clamps an HDR vec4 back into the 0..1 sRGB range (when leaving HDR mode). */
export function clampSdrColor(numbers: readonly number[]): number[] {
  return [
    Math.min(Math.max(numbers[0] ?? 0, 0), 1),
    Math.min(Math.max(numbers[1] ?? 0, 0), 1),
    Math.min(Math.max(numbers[2] ?? 0, 0), 1),
    Math.min(Math.max(numbers[3] ?? 1, 0), 1),
  ];
}
