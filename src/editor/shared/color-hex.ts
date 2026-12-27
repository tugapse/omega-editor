/** The CSS colour of an sRGB vec4 ("#rrggbb"). */
export function colorToHex(numbers: readonly number[]): string {
  return '#' + [0, 1, 2].map((i) => Math.round(Math.min(Math.max(numbers[i] ?? 0, 0), 1) * 255).toString(16).padStart(2, '0')).join('');
}

/** An sRGB vec4 from a CSS colour ("#rrggbb"), keeping an alpha. */
export function hexToColor(hex: string, alpha = 1): number[] {
  const n = parseInt(hex.replace('#', ''), 16) || 0;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, alpha];
}
