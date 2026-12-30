import { color, number, SettingSection, vector } from '../settings/setting-fields';

/** A slot for a texture: its label is a catalog key. */
export interface TextureField {
  key: string;
  label: string;
  hint?: string;
}

/** The textures the engine's materials have: each shows the ones it saves. */
export const MATERIAL_TEXTURES: readonly TextureField[] = [
  { key: 'mainTex', label: 'label.main_texture' },
  { key: 'normalTex', label: 'label.normal_texture', hint: 'info.normal_texture' },
  { key: 'specularTex', label: 'label.specular_texture' },
  { key: 'roughnessTex', label: 'label.roughness_texture' },
  { key: 'aoTex', label: 'label.ao_texture', hint: 'info.ao_texture' },
  { key: 'emissiveTex', label: 'label.emissive_texture', hint: 'info.emissive_texture' },
];

/** What the colour texture's alpha does. */
export const CUTOUT_SECTIONS: readonly SettingSection[] = [
  { fields: [number('alpha_cutoff', 'alphaCutoff', '%', 0, 1, 0.01, { hint: 'info.alpha_cutoff' })] },
];

export const COLOR_SECTIONS: readonly SettingSection[] = [
  { fields: [color('color', 'color'), number('opacity', 'color.a', '%', 0, 1, 0.01, { hint: 'info.opacity' })] },
];

export const SURFACE_SECTIONS: readonly SettingSection[] = [
  {
    title: 'title.surface',
    fields: [
      number('roughness', 'roughness', '%', 0, 1, 0.01, { hint: 'info.roughness' }),
      number('metallic', 'metallic', '%', 0, 1, 0.01),
      number('reflection', 'reflection', '%', 0, 1, 0.01, { hint: 'info.reflection' }),
      number('specular', 'specularStrength', '%', 0, 2, 0.01, { hint: 'info.specular' }),
      number('normal_strength', 'normalMapStrength', '%', 0, 3, 0.01, { hint: 'info.normal_strength' }),
    ],
  },
  {
    title: 'title.own_light',
    fields: [
      color('emissive_color', 'emissiveColor', { hint: 'info.emissive_color' }),
      number('emissive_strength', 'emissiveStrength', '×', 0, 20, 0.1, { hint: 'info.emissive_strength' }),
    ],
  },
  { title: 'title.tiling', fields: [vector('uv_scale', 'uvScale', ['x', 'y'], 0.1, { hint: 'info.uv_scale' }), vector('uv_offset', 'uvOffset', ['x', 'y'], 0.05)] },
];
