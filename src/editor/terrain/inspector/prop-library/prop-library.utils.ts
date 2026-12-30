/**
 * Pure helpers of a terrain behaviour's library of terrain details (props):
 * the built-in looks a category offers, and changes to the entries. Every
 * change returns a new array; the entries themselves are never changed.
 */
import type { TerrainPropEntry } from 'omega-game-engine';
import type { PropCategory } from '@editor/props/prop-types';

/** A choice in an entry's prop list. */
export interface PropChoice {
  /** `asset://<id>` of the .prop.bin, or `builtin:<name>`. */
  asset: string;
  /** Shown as is (a file path), or a locale key for built-ins (`labelKey`). */
  label?: string;
  labelKey?: string;
}

/** The engine's built-in looks, as entries name them, per category. Its trees are only for the terrains that have them. */
export const BUILTIN_CHOICES: Record<PropCategory, PropChoice[]> = {
  tree: [{ asset: 'builtin:broadleaf', labelKey: 'label.builtin_broadleaf' }, { asset: 'builtin:pine', labelKey: 'label.builtin_pine' }],
  grass: [{ asset: 'builtin:grass', labelKey: 'label.builtin_grass' }],
  stone: [{ asset: 'builtin:pebble', labelKey: 'label.builtin_pebble' }],
  rock: [{ asset: 'builtin:outcrop', labelKey: 'label.builtin_outcrop' }],
};

/** Size ranges a new entry starts with, per category. */
const NEW_SIZE: Record<PropCategory, [number, number]> = { tree: [0.8, 1.2], grass: [0.7, 1.3], stone: [0.5, 1.5], rock: [0.8, 1.2] };

/** Most entries a library holds (the engine's MAX_PROP_ENTRIES). */
export const MAX_ENTRIES = 16;

/** Edits of a terrain behaviour's library of props. Each returns a new array. */
export class PropLibrary {
  /**
   * A new entry: the first project prop of the category, or its first built-in look.
   * @param category The behaviour's category.
   * @param first The first project prop's asset, if any.
   */
  static newEntry(category: PropCategory, first?: string): TerrainPropEntry {
    return { asset: first ?? BUILTIN_CHOICES[category][0].asset, weight: 1, layers: [], size: [...NEW_SIZE[category]], enabled: true };
  }

  /**
   * The entries with one replaced by a changed copy.
   * @param entries The library.
   * @param index Which entry.
   * @param change The fields to change (`undefined` removes an optional field).
   */
  static update(entries: readonly TerrainPropEntry[], index: number, change: Partial<TerrainPropEntry>): TerrainPropEntry[] {
    return entries.map((e, i) => {
      if (i !== index) return e;
      const next: TerrainPropEntry = { ...e, ...change };
      if ('heights' in change && !change.heights) delete next.heights;
      if ('slope' in change && change.slope === undefined) delete next.slope;
      return next;
    });
  }

  /**
   * The entries without one.
   * @param entries The library.
   * @param index Which entry.
   */
  static remove(entries: readonly TerrainPropEntry[], index: number): TerrainPropEntry[] {
    return entries.filter((_, i) => i !== index);
  }

  /**
   * An entry's layers with one switched on or off (kept in order).
   * @param layers The entry's layers.
   * @param layer The layer.
   */
  static toggleLayer(layers: readonly number[], layer: number): number[] {
    return layers.includes(layer) ? layers.filter((l) => l !== layer) : [...layers, layer].sort((a, b) => a - b);
  }

  /**
   * A size range with one end moved; the other follows when they would cross.
   * @param size The range.
   * @param end Which end.
   * @param value Its new value.
   */
  static setSizeEnd(size: readonly [number, number], end: 0 | 1, value: number): [number, number] {
    const next: [number, number] = [size[0], size[1]];
    next[end] = value;
    if (next[0] > next[1]) next[end === 0 ? 1 : 0] = value;
    return next;
  }

  /**
   * The choices of an entry's prop list: the category's built-in looks (of trees, the entry's own only), its
   * project props, and the entry's own prop when it is no longer there.
   * @param category The category.
   * @param props The project's props of the category.
   * @param current The entry's asset.
   * @param missingLabel The label of a prop that is gone.
   */
  static choices(category: PropCategory, props: readonly PropChoice[], current: string, missingLabel: string): PropChoice[] {
    const builtin = category === 'tree' ? BUILTIN_CHOICES.tree.filter((c) => c.asset === current) : BUILTIN_CHOICES[category];
    const all = [...builtin, ...props];
    return all.some((c) => c.asset === current) ? all : [...all, { asset: current, label: missingLabel }];
  }
}

