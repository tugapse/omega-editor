import { amount, color, number, SettingSection, toggle } from '../settings/setting-fields';
import { SORTING_FIELDS } from './sorting-fields';

/** What the sprite's inspector shows under its image, in order. Labels are catalog keys. */
export const SPRITE_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      color('color', 'material.color'),
      amount('pixels_per_unit', 'pixelsPerUnit', 'px', 1, 1, { hint: 'info.pixels_per_unit' }),
      number('pivot_x', 'pivot.0', '%', 0, 1, 0.01),
      number('pivot_y', 'pivot.1', '%', 0, 1, 0.01),
      toggle('flip_x', 'flipX'),
      toggle('flip_y', 'flipY'),
      toggle('pixel_art', 'pixelArt', { hint: 'info.pixel_art' }),
      toggle('lit', 'lit', { hint: 'info.lit' }),
      toggle('casts_shadows_2d', 'castShadows2D', { hint: 'info.casts_shadows_2d' }),
    ],
  },
  {
    title: 'title.sheet',
    fields: [
      number('columns', 'columns', '', 1, 64, 1),
      number('rows', 'rows', '', 1, 64, 1),
      amount('frame', 'frame', '', 1, 0, { hint: 'info.frame' }),
    ],
  },
  { title: 'title.sorting', fields: SORTING_FIELDS },
];
