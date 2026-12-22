import { Light } from 'omega-game-engine';
import { amount, color, number, SettingSection, toggle } from '../settings/setting-fields';
import { EntityTarget } from './entity-target';
import { SettingsTarget } from '../settings/settings-target';

/** The light from all around has only a colour: no place, no shadows. */
const placed = (target: SettingsTarget) => target instanceof EntityTarget && target.entity.constructor !== Light;
const shadowed = (light: SettingsTarget) => placed(light) && !!light.get('castShadows');

/** What a light sets: each kind has the fields it needs. Labels are catalog keys. */
export const LIGHT_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      color('color', 'color'),
      // A light's intensity is its colour's alpha.
      number('intensity', 'color.a', '×', 0, 8, 0.05, { when: placed }),
      amount('range', 'range', 'm', 1, 0.1, { hint: 'info.range' }),
      toggle('invert_direction', 'invertLightDirection', { hint: 'info.invert_direction' }),
    ],
  },
  {
    title: 'title.cone',
    fields: [
      number('cone_inner', 'coneAngles.inner', '°', 0, 84, 1, { hint: 'info.cone_inner' }),
      number('cone_outer', 'coneAngles.outer', '°', 1, 84, 1, { hint: 'info.cone_outer' }),
    ],
  },
  {
    title: 'title.shadows',
    fields: [
      toggle('cast_shadows', 'castShadows', { when: placed, hint: 'info.cast_shadows' }),
      number('shadow_strength', 'shadowStrength', '%', 0, 1, 0.01, { when: shadowed }),
      number('shadow_depth_bias', 'shadowDepthBias', '', 0, 5, 0.05, { hint: 'info.shadow_depth_bias', when: shadowed }),
      number('shadow_normal_bias', 'shadowNormalBias', '', 0, 5, 0.05, { hint: 'info.shadow_normal_bias', when: shadowed }),
    ],
  },
  {
    title: 'title.attenuation',
    fields: [
      amount('constant', 'attenuation.constant', '', 0.05, 0.001, { hint: 'info.constant' }),
      amount('linear', 'attenuation.linear', '', 0.01, 0, { hint: 'info.linear' }),
      amount('quadratic', 'attenuation.quadratic', '', 0.001, 0, { hint: 'info.quadratic' }),
    ],
  },
];
