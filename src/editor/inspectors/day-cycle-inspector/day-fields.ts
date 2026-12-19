import { color, number, SettingField, toggle } from '../settings/setting-fields';
import { DayTarget } from './day-target';

export interface DaySection {
  title: string;
  /** Whether it counts for this day; absent: always. */
  when?: (day: DayTarget) => boolean;
  fields: SettingField[];
}

const AIR = { modes: ['atmosphere'] }, COLORS = { modes: ['colors'] }, NO_AIR = { modes: ['colors', 'picture'] };
const hour = (name: string) => number(name, `hours.${name}`, 'h', 0, 24, 0.25);

/** What a day cycle sets, in order. Labels are catalog keys. */
export const DAY_SECTIONS: readonly DaySection[] = [
  {
    title: 'title.day',
    fields: [
      number('time', 'dayCycleSettings.timeOfDay', 'h', 0, 24, 0.05),
      number('day_speed', 'dayCycleSettings.speed', '', 0, 100, 1, { hint: 'info.day_speed' }),
      number('noon_height', 'sun.sunHeight', '%', 0, 0.9, 0.015, { hint: 'info.noon_height' }),
    ],
  },
  {
    title: 'title.moon',
    fields: [
      toggle('follows_phase', 'moon.followsPhase', { ...AIR, hint: 'info.follows_phase' }),
      number('phase_speed', 'moon.phaseSpeed', '', 0, 1, 0.0005, { hint: 'info.phase_speed' }),
      toggle('moon_light', 'moon.useDirectionalLight', { hint: 'info.moon_light' }),
    ],
  },
  { title: 'title.light', fields: [toggle('light_from_sky', 'sun.colorFromSky', { ...AIR, hint: 'info.light_from_sky' })] },
  {
    title: 'title.light_colors',
    when: (day) => day.ownLight,
    fields: [color('sunrise', 'lighColor.sunriseColor'), color('noon', 'lighColor.noonColor'), color('sunset', 'lighColor.sunsetColor')],
  },
  {
    title: 'title.night_light',
    when: (day) => day.ownLight || day.sun.moon.useDirectionalLight,
    fields: [color('night', 'lighColor.nightColor')],
  },
  {
    title: 'title.shadows',
    fields: [
      number('day_shadows', 'shadows.dayStrength', '%', 0, 1, 0.01),
      number('night_shadows', 'shadows.nightStrength', '%', 0, 1, 0.01),
      number('fade', 'shadows.fadeDuration', '', 0, 2, 0.1, { hint: 'info.fade' }),
    ],
  },
  { title: 'title.hours', fields: ['sunrise', 'noon', 'sunset', 'night'].map(hour) },
  {
    title: 'title.sky_colors',
    fields: ['sunrise', 'noon', 'sunset', 'night'].map((at) => color(at, `dayPhaseColors.${at}SkyColor`, COLORS)),
  },
  {
    title: 'title.horizon_colors',
    fields: ['sunrise', 'noon', 'sunset', 'night'].map((at) => color(at, `dayPhaseColors.${at}HorizonColor`, NO_AIR)),
  },
];
