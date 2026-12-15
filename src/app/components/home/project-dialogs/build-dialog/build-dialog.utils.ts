/**
 * An engine colour (0 to 1 per channel) as `#rrggbb`.
 * @param color The colour.
 */
export function hexColor(color: { r: number; g: number; b: number }): string {
  const channel = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0');
  return `#${channel(color.r)}${channel(color.g)}${channel(color.b)}`;
}

/**
 * Hands a file to the browser to save.
 * @param blob The file.
 * @param name Its name.
 */
export function downloadBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
