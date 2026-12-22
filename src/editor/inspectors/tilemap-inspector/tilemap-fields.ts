import { amount, number, SettingSection, toggle } from '../settings/setting-fields';
import { SORTING_FIELDS } from '../sprite-inspector/sorting-fields';

/** What the tilemap's inspector shows under its palette, in order. Labels are catalog keys. */
export const TILEMAP_SECTIONS: readonly SettingSection[] = [
  {
    title: 'title.tile_set',
    fields: [
      number('columns', 'columns', '', 1, 64, 1),
      number('rows', 'rows', '', 1, 64, 1),
      toggle('pixel_art', 'pixelArt', { hint: 'info.pixel_art' }),
      toggle('lit', 'lit', { hint: 'info.lit' }),
      toggle('casts_shadows_2d', 'castShadows2D', { hint: 'info.casts_shadows_2d' }),
    ],
  },
  {
    title: 'title.grid',
    fields: [
      amount('grid_width', 'gridWidth', '', 1, 1),
      amount('grid_height', 'gridHeight', '', 1, 1),
      amount('tile_size', 'tileSize', 'm', 0.05, 0.01, { hint: 'info.tile_size' }),
      toggle('solid', 'solid', { hint: 'info.solid' }),
    ],
  },
  { title: 'title.sorting', fields: SORTING_FIELDS },
];
