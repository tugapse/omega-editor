import { Color } from 'omega-game-engine';
import { SkyMode, SkyPlace, SkyTarget } from './sky-target';

interface SkyFieldBase {
  label: string;
  hint?: string;
  at: SkyPlace;
  /** Only for these kinds of sky; absent: for all. */
  modes?: SkyMode[];
}

/** A number and the range its slider covers. */
export interface SkyNumber extends SkyFieldBase {
  kind: 'number';
  min: number;
  max: number;
  step: number;
  unit: '' | 'm' | 'h' | '°' | '%' | '×';
}

export interface SkyColor extends SkyFieldBase { kind: 'color' }
export interface SkySwitch extends SkyFieldBase { kind: 'switch' }
export type SkyField = SkyNumber | SkyColor | SkySwitch;

export interface SkySection {
  title: string;
  /** Turns the section on: without it the others do not show. */
  shows?: SkyPlace;
  fields: SkyField[];
}

type Extra = Pick<SkyFieldBase, 'hint' | 'modes'>;
const number = (label: string, at: SkyPlace, unit: SkyNumber['unit'], min: number, max: number, step: number, extra: Extra = {}): SkyNumber =>
  ({ kind: 'number', label: `label.${label}`, at, unit, min, max, step, ...extra });
const color = (label: string, at: SkyPlace, extra: Extra = {}): SkyColor => ({ kind: 'color', label: `label.${label}`, at, ...extra });
const toggle = (label: string, at: SkyPlace, extra: Extra = {}): SkySwitch => ({ kind: 'switch', label: `label.${label}`, at, ...extra });

const AIR: Extra = { modes: ['atmosphere'] }, COLORS: Extra = { modes: ['colors'] }, PICTURE: Extra = { modes: ['picture'] };

/** The settings of the sky itself, under its kind. */
export const SKY_FIELDS: readonly SkyField[] = [
  number('turbidity', { material: 'turbidity' }, '', 0, 20, 0.1, { ...AIR, hint: 'info.turbidity' }),
  number('air_density', { material: 'airDensity' }, '×', 0, 5, 0.05, { ...AIR, hint: 'info.air_density' }),
  color('air_color', { material: 'airColor' }, AIR),
  number('brightness', { material: 'skyBrightness' }, '×', 0, 4, 0.05, AIR),
  color('night_color', { material: 'nightColor' }, AIR),
  number('altitude', { material: 'altitude' }, 'm', 0, 50000, 100, { ...AIR, hint: 'info.altitude' }),
  color('sky_color', { material: 'skyColor' }, COLORS),
  color('horizon_color', { material: 'horizonColor' }, COLORS),
  color('ground_color', { material: 'groundColor' }, { modes: ['atmosphere', 'colors'] }),
  number('exponent', { material: 'exponent' }, '', 0.05, 3, 0.05, { ...COLORS, hint: 'info.exponent' }),
  number('rotation', { material: 'panoramaRotation' }, '°', 0, 360, 1, PICTURE),
  number('exposure', { material: 'panoramaExposure' }, '×', 0, 8, 0.05, PICTURE),
];

/** What is in the sky, in order. Labels are catalog keys. */
export const SKY_SECTIONS: readonly SkySection[] = [
  {
    title: 'title.day',
    fields: [
      number('time', { sun: 'dayCycleSettings.timeOfDay' }, 'h', 0, 24, 0.05),
      number('day_speed', { sun: 'dayCycleSettings.speed' }, '', 0, 100, 1, { hint: 'info.day_speed' }),
      number('noon_height', { sun: 'sun.sunHeight' }, '%', 0, 0.9, 0.015, { hint: 'info.noon_height' }),
    ],
  },
  {
    title: 'title.sun',
    shows: { sun: 'sun.show', shader: 'sun.useSun' },
    fields: [
      number('size', { sun: 'sun.size', shader: 'sun.size' }, '°', 0.2, 20, 0.1, AIR),
      toggle('light_from_sky', { sun: 'sun.colorFromSky' }, { ...AIR, hint: 'info.light_from_sky' }),
    ],
  },
  {
    title: 'title.moon',
    shows: { sun: 'moon.show', shader: 'moon.useMoon' },
    fields: [
      number('size', { sun: 'moon.size', shader: 'moon.size' }, '°', 0.2, 20, 0.1, AIR),
      number('phase', { sun: 'moon.phase', shader: 'moon.moonPhase' }, '', 0, 1, 0.01, { hint: 'info.phase' }),
      toggle('follows_phase', { sun: 'moon.followsPhase' }, { ...AIR, hint: 'info.follows_phase' }),
      color('color', { sun: 'moon.color', shader: 'moon.moonColor' }),
    ],
  },
  {
    title: 'title.clouds',
    shows: { sun: 'clouds.show', shader: 'clouds.useClouds' },
    fields: [
      number('weather', { sun: 'clouds.weather', shader: 'clouds.wheatherCondition' }, '%', 0, 1, 0.01, { hint: 'info.weather' }),
      number('thickness', { sun: 'clouds.thickness', shader: 'clouds.thickness' }, '×', 0, 3, 0.05, { ...AIR, hint: 'info.thickness' }),
      number('cirrus', { sun: 'clouds.cirrus', shader: 'clouds.cirrus' }, '%', 0, 1, 0.01, { ...AIR, hint: 'info.cirrus' }),
      number('shadows', { sun: 'clouds.shadows', shader: 'clouds.shadows' }, '%', 0, 1, 0.01, { ...AIR, hint: 'info.shadows' }),
      number('tiling', { sun: 'clouds.tiling', shader: 'clouds.cloudTiling' }, '', 0.01, 2, 0.01, { hint: 'info.tiling' }),
      number('wind', { sun: 'clouds.speed', shader: 'clouds.cloudSpeed' }, '', 0, 0.5, 0.001),
      number('wind_direction', { sun: 'clouds.windDirection', shader: 'clouds.windDirection' }, '°', 0, 360, 1),
      number('seed', { sun: 'clouds.seed', shader: 'clouds.cloudSeed' }, '', 0, 100, 1, { hint: 'info.seed' }),
    ],
  },
  {
    title: 'title.stars',
    shows: { sun: 'stars.show', shader: 'stars.useStars' },
    fields: [
      number('brightness', { sun: 'stars.intensity', shader: 'stars.starIntensity' }, '', 0, 20, 0.1),
      number('twinkle', { sun: 'stars.twinkle', shader: 'stars.twinkle' }, '%', 0, 1, 0.01, AIR),
      number('milky_way', { sun: 'stars.milkyWay', shader: 'stars.milkyWay' }, '×', 0, 4, 0.05, AIR),
    ],
  },
];

/** Reads and writes the settings as the inspector's inputs take them. */
export class SkyFields {
  /** The ones this sky has, in this mode. A day cycle sets the horizon of a sky of colours. */
  static of(fields: readonly SkyField[], target: SkyTarget, mode: SkyMode): SkyField[] {
    return fields.filter((f) => (!f.modes || f.modes.includes(mode)) && target.has(f.at) && !(f.at.material === 'horizonColor' && target.sun));
  }

  static number(target: SkyTarget, field: SkyNumber): number {
    return Number(target.get(field.at));
  }

  /** A number, for people: 0.5 → "50%", 17.5 → "17:30". */
  static text(target: SkyTarget, field: SkyNumber): string {
    const value = SkyFields.number(target, field);
    if (field.unit === '%') return `${Math.round(value * 100)}%`;
    if (field.unit === 'h') {
      const minutes = Math.round(value * 60) % 1440;
      return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
    }
    const digits = field.step >= 1 ? 0 : field.step >= 0.1 ? 1 : field.step >= 0.01 ? 2 : 3;
    return `${value.toFixed(digits)}${field.unit === 'm' ? ' m' : field.unit}`;
  }

  /** A colour as #rrggbb. */
  static hex(target: SkyTarget, field: SkyColor): string {
    const c = target.get(field.at) as Color;
    return '#' + [c.r, c.g, c.b].map((v) => Math.round(Math.min(Math.max(v, 0), 1) * 255).toString(16).padStart(2, '0')).join('');
  }

  static setHex(target: SkyTarget, field: SkyColor, hex: string): void {
    const n = parseInt(hex.slice(1), 16);
    if (Number.isFinite(n)) target.setColor(field.at, ((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  }
}
