import { amount, color, number, SettingSection, toggle } from '../settings/setting-fields';
import { SettingsTarget } from '../settings/settings-target';

const on = (effect: string) => (volume: SettingsTarget) => !!volume.get(`${effect}.enabled`);
const [bloom, grading, vignette, aberration, grain] = ['bloom', 'grading', 'vignette', 'aberration', 'grain'].map(on);
const inBox = (volume: SettingsTarget) => !volume.get('isGlobal');

/** What a post-process volume's inspector shows. Labels are catalog keys. */
export const POST_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      toggle('global', 'isGlobal', { hint: 'info.global' }),
      number('blend', 'blend', 'm', 0, 50, 0.1, { hint: 'info.blend', when: inBox }),
      number('weight', 'weight', '%', 0, 1, 0.01, { hint: 'info.weight' }),
      amount('priority', 'priority', '', 1, undefined, { hint: 'info.priority' }),
    ],
  },
  {
    title: 'title.bloom',
    fields: [
      toggle('enabled', 'bloom.enabled', { hint: 'info.bloom' }),
      number('intensity', 'bloom.intensity', '×', 0, 4, 0.05, { when: bloom }),
      number('threshold', 'bloom.threshold', '', 0, 5, 0.05, { hint: 'info.threshold', when: bloom }),
      number('softness', 'bloom.softness', '%', 0, 1, 0.01, { hint: 'info.softness', when: bloom }),
      number('scatter', 'bloom.scatter', '%', 0, 1, 0.01, { hint: 'info.scatter', when: bloom }),
      color('color', 'bloom.tint', { when: bloom }),
    ],
  },
  {
    title: 'title.grading',
    fields: [
      toggle('enabled', 'grading.enabled', { hint: 'info.grading' }),
      number('exposure', 'grading.exposure', '', -4, 4, 0.05, { hint: 'info.exposure', when: grading }),
      number('contrast', 'grading.contrast', '%', 0.5, 2, 0.01, { when: grading }),
      number('saturation', 'grading.saturation', '%', 0, 2, 0.01, { when: grading }),
      number('temperature', 'grading.temperature', '', -1, 1, 0.01, { hint: 'info.temperature', when: grading }),
      number('tint', 'grading.tint', '', -1, 1, 0.01, { hint: 'info.tint', when: grading }),
      color('shadows', 'grading.shadows', { hint: 'info.zone', when: grading }),
      number('shadows_level', 'grading.shadowsLevel', '%', -1, 1, 0.01, { hint: 'info.zone_level', when: grading }),
      color('midtones', 'grading.midtones', { hint: 'info.zone', when: grading }),
      number('midtones_level', 'grading.midtonesLevel', '%', -1, 1, 0.01, { hint: 'info.zone_level', when: grading }),
      color('highlights', 'grading.highlights', { hint: 'info.zone', when: grading }),
      number('highlights_level', 'grading.highlightsLevel', '%', -1, 1, 0.01, { hint: 'info.zone_level', when: grading }),
    ],
  },
  {
    title: 'title.vignette',
    fields: [
      toggle('enabled', 'vignette.enabled', { hint: 'info.vignette' }),
      number('intensity', 'vignette.intensity', '%', 0, 1, 0.01, { when: vignette }),
      number('smoothness', 'vignette.smoothness', '%', 0, 1, 0.01, { when: vignette }),
      number('roundness', 'vignette.roundness', '%', 0, 1, 0.01, { hint: 'info.roundness', when: vignette }),
      color('color', 'vignette.color', { when: vignette }),
    ],
  },
  {
    title: 'title.aberration',
    fields: [
      toggle('enabled', 'aberration.enabled', { hint: 'info.aberration' }),
      number('intensity', 'aberration.intensity', '%', 0, 1, 0.01, { when: aberration }),
    ],
  },
  {
    title: 'title.grain',
    fields: [
      toggle('enabled', 'grain.enabled', { hint: 'info.grain' }),
      number('intensity', 'grain.intensity', '%', 0, 1, 0.01, { when: grain }),
      number('size', 'grain.size', 'px', 0.5, 6, 0.1, { hint: 'info.size', when: grain }),
    ],
  },
];
