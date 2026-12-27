/**
 * Colour gradients as shader graphs and particle systems store them: flat numbers, five a stop
 * (position 0 to 1, then red, green, blue, alpha, in sRGB like the other colours).
 */

/** One colour of a gradient. */
export interface GradientStop {
  /** Where, 0 to 1. */
  at: number;
  /** RGBA, 0 to 1. */
  color: [number, number, number, number];
}

/** Numbers a stop takes. */
export const GRADIENT_STRIDE = 5;
/** The most stops a gradient has. */
export const GRADIENT_MAX_STOPS = 8;

/** Black to white. */
export const DEFAULT_GRADIENT: readonly number[] = [0, 0, 0, 0, 1, 1, 1, 1, 1, 1];

const clamp01 = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);

/** The stops of stored numbers, in order of position; at least one. */
export function gradientStops(values: readonly number[]): GradientStop[] {
  const stops: GradientStop[] = [];
  for (let i = 0; i + GRADIENT_STRIDE <= values.length && stops.length < GRADIENT_MAX_STOPS; i += GRADIENT_STRIDE) {
    const [at, r, g, b, a] = values.slice(i, i + GRADIENT_STRIDE).map(clamp01);
    stops.push({ at, color: [r, g, b, a] });
  }
  if (!stops.length) return gradientStops(DEFAULT_GRADIENT);
  return stops.sort((x, y) => x.at - y.at);
}

/** Stops as stored numbers. */
export function gradientValues(stops: readonly GradientStop[]): number[] {
  return [...stops].sort((x, y) => x.at - y.at).slice(0, GRADIENT_MAX_STOPS).flatMap((s) => [clamp01(s.at), ...s.color.map(clamp01)]);
}

/** The colour at a position, as the shader computes it (linear between stops, or the stop before in steps). */
export function gradientAt(stops: readonly GradientStop[], t: number, steps = false): [number, number, number, number] {
  let color = [...stops[0]!.color] as [number, number, number, number];
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1]!, b = stops[i]!;
    const k = steps ? (t >= b.at ? 1 : 0) : Math.min(1, Math.max(0, (t - a.at) / Math.max(b.at - a.at, 1e-5)));
    color = color.map((c, j) => c + (b.color[j]! - c) * k) as [number, number, number, number];
  }
  return color;
}

/** A CSS gradient that shows it (for the editor). */
export function gradientCss(stops: readonly GradientStop[], steps = false): string {
  const rgba = (s: GradientStop) => `rgba(${s.color.slice(0, 3).map((c) => Math.round(c * 255)).join(',')},${s.color[3]})`;
  const parts = steps
    ? stops.flatMap((s, i) => [`${rgba(s)} ${s.at * 100}%`, `${rgba(s)} ${(stops[i + 1]?.at ?? 1) * 100}%`])
    : stops.map((s) => `${rgba(s)} ${s.at * 100}%`);
  return `linear-gradient(to right, ${parts.join(', ')})`;
}
