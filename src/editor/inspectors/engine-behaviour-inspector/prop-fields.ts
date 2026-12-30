import { PropRendererBehaviour } from 'omega-game-engine';
import { amount, choice, number, SettingOption, SettingSection, toggle } from '../settings/setting-fields';

/** The variants the prop has, counted from 1 as in the Prop Creator. */
const variants = (renderer: PropRendererBehaviour): SettingOption[] =>
  Array.from({ length: Math.max(renderer.propSet?.lods.length ?? 0, renderer.propVariant + 1) }, (_, i) => ({ value: i, text: String(i + 1) }));

/** What a prop drawn at an entity sets. Labels are catalog keys. */
export const propSections = (renderer: PropRendererBehaviour): SettingSection[] => {
  const sways = () => !!renderer.propSet && renderer.propSet.header.wind !== 'none';
  return [
    { fields: [choice('variant', 'propVariant', () => variants(renderer), { hint: 'info.variant' })] },
    {
      fields: [
        amount('wind_strength', 'windStrength', 'm', 0.05, 0, { hint: 'info.wind_strength', when: sways }),
        number('wind_direction', 'windAngle', '°', 0, 360, 1, { when: sways }),
        amount('wind_speed', 'windSpeed', '', 0.1, 0, { when: sways }),
      ],
    },
    { fields: [toggle('cast_shadows', 'castShadows'), toggle('receive_shadows', 'receiveShadows')] },
  ];
};
