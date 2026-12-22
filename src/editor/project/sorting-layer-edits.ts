import { SortingLayers } from 'omega-game-engine';

/** Changes to a list of sorting layers (back to front), pure; `Default` always stays. */
export class SortingLayerEdits {
  /** The list with a new layer at the front, named `base` or `base 2`... */
  static add(layers: readonly string[], base: string): string[] {
    let name = base, n = 2;
    while (layers.includes(name)) name = `${base} ${n++}`;
    return [...layers, name];
  }

  /** The list with a layer renamed, or null when the name is empty, taken, or the layer is Default. */
  static rename(layers: readonly string[], from: string, to: string): string[] | null {
    const name = to.trim();
    if (!name || from === SortingLayers.DEFAULT || (name !== from && layers.includes(name))) return null;
    return layers.map((l) => (l === from ? name : l));
  }

  static remove(layers: readonly string[], name: string): string[] {
    return name === SortingLayers.DEFAULT ? [...layers] : layers.filter((l) => l !== name);
  }

  /** The list with a layer moved one place back (-1) or forward (+1). */
  static move(layers: readonly string[], name: string, by: -1 | 1): string[] {
    const out = [...layers], i = out.indexOf(name), j = i + by;
    if (i < 0 || j < 0 || j >= out.length) return out;
    [out[i], out[j]] = [out[j], out[i]];
    return out;
  }
}
