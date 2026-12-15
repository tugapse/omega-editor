/** Starting points for a tree's drawn leaves (colours stay the tree's own). */
import { DEFAULT_FOLIAGE, Foliage } from '../../prop-types';

export interface FoliagePreset {
  id: 'simple' | 'oak' | 'maple' | 'lime' | 'willow' | 'ash' | 'palm' | 'fir';
  foliage: Omit<Foliage, 'onClumps'>;
}

const of = (id: FoliagePreset['id'], changes: Partial<Foliage>): FoliagePreset => {
  const { onClumps: _, ...base } = DEFAULT_FOLIAGE;
  return { id, foliage: { ...base, ...changes } };
};

export const FOLIAGE_PRESETS: readonly FoliagePreset[] = [
  of('simple', {}),
  of('oak', { form: 'lobed', count: 22, length: 0.4, spread: 0.7, twig: 0.5, veins: 0.7 }),
  of('maple', { form: 'maple', count: 14, length: 0.36, spread: 0.85, teeth: 0.5, twig: 0.5, veins: 0.6 }),
  of('lime', { form: 'heart', count: 20, length: 0.28, spread: 0.8, teeth: 0.3, twig: 0.4, veins: 0.7 }),
  of('willow', { form: 'pointed', layout: 'pairs', count: 25, length: 0.48, width: 0.5, spread: 0.45, twig: 0.3 }),
  of('ash', { form: 'pointed', layout: 'pairs', count: 13, length: 0.42, width: 1.2, spread: 0.65, teeth: 0.3, twig: 0.4, veins: 0.7 }),
  of('palm', { form: 'needle', layout: 'fan', count: 21, length: 0.75, width: 1.2, spread: 0.75, twig: 0.8, variation: 0.6 }),
  of('fir', { form: 'needle', layout: 'pairs', count: 72, length: 0.4, width: 1, spread: 0.65, twig: 0.7, variation: 0.8 }),
];
