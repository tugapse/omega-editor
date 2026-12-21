import { Animator } from 'omega-game-engine';
import { amount, choice, SettingOption, SettingSection, text, toggle } from '../settings/setting-fields';

/** The clips that can be the first to play; a name that is not loaded stays in the list. */
const clipOptions = (animator: Animator): SettingOption[] => {
  const names = new Set(animator.clipList.map((c) => c.name).filter(Boolean));
  if (animator.defaultClip) names.add(animator.defaultClip);
  return [{ value: '', label: 'option.first_clip' }, ...[...names].map((name) => ({ value: name, text: name }))];
};

/** What an animator sets. Labels are catalog keys. */
export const animatorSections = (animator: Animator): SettingSection[] => [
  {
    fields: [
      choice('default_clip', 'defaultClip', () => clipOptions(animator)),
      toggle('play_on_start', 'playOnStart'),
      toggle('loop', 'loop'),
      amount('speed', 'speed', '×', 0.1, undefined, { hint: 'info.animation_speed' }),
      toggle('in_place', 'inPlace', { hint: 'info.in_place' }),
      toggle('play_in_editor', 'playInEditor'),
    ],
  },
  { title: 'title.clips', fields: animator.clipUris.map((_, i) => text('clip', `clipUris.${i}`, { hint: 'info.clip' })) },
];
