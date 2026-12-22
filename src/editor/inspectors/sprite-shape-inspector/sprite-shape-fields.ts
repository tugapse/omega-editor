import { amount, color, number, SettingSection, toggle } from '../settings/setting-fields';
import { SORTING_FIELDS } from '../sprite-inspector/sorting-fields';

/** What the sprite shape's inspector shows, in order. Labels are catalog keys. */
export const SHAPE_OUTLINE_FIELDS: SettingSection = {
  title: 'title.outline',
  fields: [
    toggle('closed', 'closed', { hint: 'info.closed' }),
    toggle('smooth', 'smooth', { hint: 'info.smooth' }),
    number('smooth_steps', 'smoothSteps', '', 1, 32, 1),
  ],
};

export const SHAPE_FILL_FIELDS: SettingSection = {
  title: 'title.fill',
  fields: [
    toggle('fill', 'fill'),
    color('color', 'material.color'),
    amount('fill_scale', 'fillScale', 'm', 0.1, 0.01, { hint: 'info.fill_scale' }),
  ],
};

export const SHAPE_EDGE_FIELDS: SettingSection = {
  title: 'title.edge',
  fields: [amount('edge_width', 'edgeWidth', 'm', 0.05, 0.01, { hint: 'info.edge_width' })],
};

export const SHAPE_LOOK_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      toggle('pixel_art', 'pixelArt', { hint: 'info.pixel_art' }),
      toggle('lit', 'lit', { hint: 'info.lit' }),
      toggle('casts_shadows_2d', 'castShadows2D', { hint: 'info.casts_shadows_2d' }),
      toggle('solid', 'solid', { hint: 'info.solid' }),
    ],
  },
  { title: 'title.sorting', fields: SORTING_FIELDS },
];
