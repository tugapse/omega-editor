import { choice, color, number, SettingSection, text, toggle } from '../settings/setting-fields';

/** The view from under the water: the water's and a water volume's. */
const UNDERWATER_SECTION: SettingSection = {
    title: 'title.underwater',
    fields: [
      number('underwater', 'underwater', '%', 0, 1, 0.01, { hint: 'info.underwater' }),
      number('underwater_sight', 'underwaterSight', 'm', 1, 150, 1, { hint: 'info.underwater_sight' }),
      number('underwater_sway', 'underwaterSway', '%', 0, 2, 0.01, { hint: 'info.underwater_sway' }),
      number('caustics', 'caustics', '%', 0, 2, 0.01, { hint: 'info.caustics' }),
      number('sun_rays', 'sunRays', '%', 0, 2, 0.01, { hint: 'info.sun_rays' }),
    ],
  };

/** What the water's inspector shows, in order. Labels are catalog keys. */
export const WATER_SECTIONS: readonly SettingSection[] = [
  {
    title: 'title.waves',
    fields: [
      number('wave_height', 'waveHeight', 'm', 0, 4, 0.01, { hint: 'info.wave_height' }),
      number('wave_length', 'waveLength', 'm', 0.5, 80, 0.5, { hint: 'info.wave_length' }),
      number('wave_direction', 'waveDirection', '°', 0, 360, 1),
      number('wave_speed', 'waveSpeed', '×', 0, 3, 0.05),
      number('choppiness', 'choppiness', '%', 0, 1, 0.01, { hint: 'info.choppiness' }),
      number('ripples', 'ripples', '%', 0, 2, 0.01, { hint: 'info.ripples' }),
    ],
  },
  {
    title: 'title.color',
    fields: [
      color('shallow_color', 'shallowColor'),
      color('deep_color', 'deepColor'),
      number('color_depth', 'colorDepth', 'm', 0.1, 40, 0.1, { hint: 'info.color_depth' }),
      number('clarity', 'clarity', 'm', 0.1, 40, 0.1, { hint: 'info.clarity' }),
      number('refraction', 'refraction', '%', 0, 2, 0.01, { hint: 'info.refraction' }),
    ],
  },
  {
    title: 'title.foam',
    fields: [
      number('foam', 'foam', '%', 0, 1, 0.01),
      color('foam_color', 'foamColor'),
      number('foam_depth', 'foamDepth', 'm', 0, 4, 0.01, { hint: 'info.foam_depth' }),
      number('foam_size', 'foamSize', 'm', 0.05, 3, 0.05),
      number('foam_speed', 'foamSpeed', '×', 0, 4, 0.05),
      number('crest_foam', 'crestFoam', '%', 0, 1, 0.01, { hint: 'info.crest_foam' }),
    ],
  },
  {
    title: 'title.light',
    fields: [
      choice('reflection_source', 'reflectionSource', [['scene', 'reflection_scene'], ['sky', 'reflection_sky'], ['color', 'reflection_color']], { hint: 'info.reflection_source' }),
      color('reflection_color', 'reflectionColor'),
      number('reflection', 'reflection', '%', 0, 1, 0.01, { hint: 'info.reflection' }),
      number('glint', 'glint', '%', 0, 3, 0.01),
    ],
  },
  UNDERWATER_SECTION,
  { fields: [toggle('receive_shadows', 'receiveShadows'), toggle('play_in_editor', 'playInEditor')] },
];

/** What a water volume's inspector shows: the water under a surface a shader graph draws. */
export const WATER_VOLUME_SECTIONS: readonly SettingSection[] = [
  {
    title: 'title.waves',
    fields: [
      number('wave_height', 'waveHeight', 'm', 0, 4, 0.01, { hint: 'info.volume_wave_height' }),
      number('wave_length', 'waveLength', 'm', 0.5, 80, 0.5, { hint: 'info.wave_length' }),
      number('wave_direction', 'waveDirection', '°', 0, 360, 1),
      number('wave_speed', 'waveSpeed', '×', 0, 3, 0.05),
      number('choppiness', 'choppiness', '%', 0, 1, 0.01, { hint: 'info.choppiness' }),
    ],
  },
  {
    title: 'title.color',
    fields: [
      color('shallow_color', 'shallowColor'),
      color('deep_color', 'deepColor'),
      number('color_depth', 'colorDepth', 'm', 0.1, 40, 0.1, { hint: 'info.color_depth' }),
    ],
  },
  UNDERWATER_SECTION,
  { fields: [text('level_global', 'levelGlobal', { hint: 'info.level_global' })] },
];
