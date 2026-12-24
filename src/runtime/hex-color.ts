import type { Triple } from './setting-values';

/** Colours (0 to 1) as the `#rrggbb` of colour fields. */
export class HexColor {
  static from(color: Readonly<Triple>): string {
    return '#' + color.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('');
  }

  static read(hex: string): Triple {
    const part = (i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return [part(0), part(1), part(2)];
  }
}
