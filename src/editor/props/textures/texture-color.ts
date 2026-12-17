/** Colours of generated textures. */
export class TextureColor {
  /** "#rrggbb" to 0…255 channels; bad input is grey. */
  static parse(hex: string): [number, number, number] {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
    if (!m) return [128, 128, 128];
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
}
