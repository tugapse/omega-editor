import { color, number, SettingField, toggle } from '../settings/setting-fields';
import { SettingsTarget } from '../settings/settings-target';
import { SkyMode } from './sky-target';

export interface SkySection {
  title: string;
  /** Turns the section on: without it the others do not show. */
  shows: string;
  fields: SettingField[];
}

const modes = (...modes: SkyMode[]) => ({ modes });
const AIR = modes('atmosphere'), COLORS = modes('colors'), PICTURE = modes('picture'), NO_AIR = modes('colors', 'picture');
/** Only the sky of an atmosphere has clouds with volume. */
const FLAT_CLOUDS = (sky: SettingsTarget) => !(sky.get('material.atmosphere') && sky.get('clouds.volumetric'));

/** The settings of the sky itself, under its kind. */
export const SKY_FIELDS: readonly SettingField[] = [
  number('turbidity', 'material.turbidity', '', 0, 20, 0.1, { ...AIR, hint: 'info.turbidity' }),
  number('air_density', 'material.airDensity', '×', 0, 5, 0.05, { ...AIR, hint: 'info.air_density' }),
  color('air_color', 'material.airColor', AIR),
  number('brightness', 'material.skyBrightness', '×', 0, 4, 0.05, AIR),
  color('night_color', 'material.nightColor', AIR),
  number('altitude', 'material.altitude', 'm', 0, 50000, 100, { ...AIR, hint: 'info.altitude' }),
  color('sky_color', 'material.skyColor', COLORS),
  color('horizon_color', 'material.horizonColor', COLORS),
  color('ground_color', 'material.groundColor', modes('atmosphere', 'colors')),
  number('exponent', 'material.exponent', '', 0.05, 3, 0.05, { ...COLORS, hint: 'info.exponent' }),
  number('rotation', 'material.panoramaRotation', '°', 0, 360, 1, PICTURE),
  number('exposure', 'material.panoramaExposure', '×', 0, 8, 0.05, PICTURE),
];

/** What is in the sky, in order. Labels are catalog keys. */
export const SKY_SECTIONS: readonly SkySection[] = [
  {
    title: 'title.sun',
    shows: 'sun.useSun',
    fields: [
      number('size', 'sun.size', '°', 0.2, 20, 0.1, AIR),
      number('rays', 'sun.rays', '%', 0, 1, 0.01, { ...AIR, hint: 'info.rays' }),
      number('disc', 'sun.sunSize', '', 0.9, 1, 0.0001, { ...NO_AIR, hint: 'info.disc' }),
      number('edge', 'sun.sunFalloff', '', 0.0001, 0.2, 0.0001, NO_AIR),
    ],
  },
  {
    title: 'title.moon',
    shows: 'moon.useMoon',
    fields: [
      number('size', 'moon.size', '°', 0.2, 20, 0.1, AIR),
      number('phase', 'moon.moonPhase', '', 0, 1, 0.01, { hint: 'info.phase' }),
      color('color', 'moon.moonColor'),
      number('earthshine', 'moon.moonEarthshine', '%', 0, 0.4, 0.01, { hint: 'info.earthshine' }),
      number('terminator', 'moon.moonTerminatorSoftness', '', 0.01, 1, 0.01, { hint: 'info.terminator' }),
      toggle('turns', 'moon.moonEnableRotation'),
      number('turn_speed', 'moon.moonRotationSpeed', '', 0, 0.5, 0.005),
    ],
  },
  {
    title: 'title.clouds',
    shows: 'clouds.useClouds',
    fields: [
      number('weather', 'clouds.wheatherCondition', '%', 0, 1, 0.01, { hint: 'info.weather' }),
      toggle('volumetric', 'clouds.volumetric', { ...AIR, hint: 'info.volumetric' }),
      number('height', 'clouds.height', 'km', 0.4, 4, 0.1, { ...AIR, hint: 'info.height' }),
      number('thickness', 'clouds.thickness', '×', 0, 3, 0.05, { ...AIR, hint: 'info.thickness' }),
      number('cirrus', 'clouds.cirrus', '%', 0, 1, 0.01, { ...AIR, hint: 'info.cirrus' }),
      number('shadows', 'clouds.shadows', '%', 0, 1, 0.01, { ...AIR, hint: 'info.shadows' }),
      number('tiling', 'clouds.cloudTiling', '', 0.01, 2, 0.01, { hint: 'info.tiling' }),
      number('layers', 'clouds.cloudRepetition', '', 0, 5, 1, { hint: 'info.layers' }),
      number('sparsity', 'clouds.cloudSparsity', '%', 0, 1, 0.01, { hint: 'info.sparsity' }),
      number('edge_softness', 'clouds.edgeSoftness', '%', 0, 1, 0.01, { hint: 'info.edge_softness', when: FLAT_CLOUDS }),
      number('wind', 'clouds.cloudSpeed', '', 0, 0.5, 0.001),
      number('wind_direction', 'clouds.windDirection', '°', 0, 360, 1),
      number('seed', 'clouds.cloudSeed', '', 0, 100, 1, { hint: 'info.seed' }),
    ],
  },
  {
    title: 'title.stars',
    shows: 'stars.useStars',
    fields: [
      number('brightness', 'stars.starIntensity', '', 0, 20, 0.1),
      number('twinkle', 'stars.twinkle', '%', 0, 1, 0.01, AIR),
      number('milky_way', 'stars.milkyWay', '×', 0, 4, 0.05, AIR),
      number('star_scale', 'stars.starScale', '', 10, 500, 1, { hint: 'info.star_scale' }),
      number('star_sparsity', 'stars.starSparsity', '', 10, 100, 1, { hint: 'info.star_sparsity' }),
      number('star_speed', 'stars.starSpeed', '', 0, 0.02, 0.0001, { hint: 'info.star_speed' }),
    ],
  },
];
