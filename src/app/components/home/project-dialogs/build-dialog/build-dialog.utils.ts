/**
 * An engine colour (0 to 1 per channel) as `#rrggbb`.
 * @param color The colour.
 */
export function hexColor(color: { r: number; g: number; b: number }): string {
  const channel = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0');
  return `#${channel(color.r)}${channel(color.g)}${channel(color.b)}`;
}
