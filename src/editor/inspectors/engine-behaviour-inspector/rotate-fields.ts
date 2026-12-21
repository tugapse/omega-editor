import { amount, SettingSection, vector } from '../settings/setting-fields';

export const ROTATE_SECTIONS: readonly SettingSection[] = [
  { fields: [vector('axis', 'rotationAngle', ['x', 'y', 'z'], 0.1, { hint: 'info.axis' }), amount('speed', 'speed', '', 0.005, undefined, { hint: 'info.rotate_speed' })] },
];
