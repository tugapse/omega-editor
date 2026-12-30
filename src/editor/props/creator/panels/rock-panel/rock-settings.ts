import { RockRecipe } from '@editor/props/prop-types';

/** The numbers of a rock's recipe. */
export type RockNumber = { [K in keyof RockRecipe]: RockRecipe[K] extends number ? K : never }[keyof RockRecipe];

/** A slider: `rock_<key>` names it in the catalog. */
export interface RockSetting {
  key: RockNumber;
  min: number;
  max: number;
  step: number;
  /** How its value reads: metres, a count or a share. */
  as: 'metres' | 'count' | 'share';
}

const share = (key: RockNumber, max = 1, min = 0): RockSetting => ({ key, min, max, step: 0.01, as: 'share' });
const size = (key: RockNumber, min: number, max: number, step: number): RockSetting => ({ key, min, max, step, as: 'metres' });

export class RockSettings {
  static readonly look: readonly RockSetting[] = [share('lumps'), share('cutDepth', 0.6), share('layers'), share('cracks'), share('moss')];
  static readonly shape: readonly RockSetting[] = [
    share('roundness'), share('taper', 0.9), { key: 'cuts', min: 0, max: 24, step: 1, as: 'count' }, size('layerSize', 0.01, 3, 0.01), share('blocks', 1.5, 0.15), share('upright', 2, 0.2), share('roughness'),
    { key: 'detail', min: 1, max: 4, step: 1, as: 'count' },
  ];
  static readonly surface: readonly RockSetting[] = [share('lichen'), share('earth')];

  /** How big one is; small stones are set finer. */
  static size(small: boolean): readonly RockSetting[] {
    const [min, max, step] = small ? [0.02, 1, 0.01] : [0.3, 20, 0.1], sizes = [size('width', min, max, step), size('height', min, max, step), size('depth', min, max, step)];
    return small ? [...sizes, { key: 'count', min: 1, max: 24, step: 1, as: 'count' }, size('spread', 0.1, 2, 0.05)] : sizes;
  }

  static text({ key, as }: RockSetting, recipe: RockRecipe): string {
    const v = recipe[key];
    return as === 'count' ? `${v}` : as === 'share' ? `${Math.round(v * 100)}%` : v < 1 ? `${(v * 100).toFixed(0)} cm` : `${v.toFixed(1)} m`;
  }
}
