import { amount, choice, number, SettingSection, text } from '../settings/setting-fields';

const BUTTONS = [[0, 'mouse_left'], [1, 'mouse_middle'], [2, 'mouse_right']] as const;

/** What a camera that flies sets. Labels are catalog keys. */
export const FLY_SECTIONS: readonly SettingSection[] = [
  {
    title: 'title.movement',
    fields: [
      amount('move_speed', 'moveSpeed', '', 1, 0),
      number('boost', 'boostMultiplier', '×', 1, 20, 0.5, { hint: 'info.boost' }),
      number('scroll_speed', 'scrollSpeed', '×', 0, 10, 0.1),
      number('move_dampening', 'moveDampening', '%', 0, 1, 0.01, { hint: 'info.move_dampening' }),
    ],
  },
  {
    title: 'title.look',
    fields: [
      number('look_speed', 'rotationSpeed', '', 0, 20, 0.1),
      number('look_dampening', 'rotationDampening', '%', 0.01, 1, 0.01, { hint: 'info.look_dampening' }),
      choice('look_button', 'lookMouseButtons.look', BUTTONS),
      choice('pan_button', 'lookMouseButtons.pan', BUTTONS),
    ],
  },
  {
    title: 'title.keys',
    fields: ['forward', 'back', 'left', 'right', 'up', 'down', 'boost'].map((key) => text(`key_${key}`, `moveKeys.${key}`, { hint: 'info.key' })),
  },
];
