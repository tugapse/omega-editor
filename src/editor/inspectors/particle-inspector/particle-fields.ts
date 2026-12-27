import { ParticleBlending, ParticleKind, ParticleShapeType, ParticleSpace } from 'omega-game-engine';
import { SettingsTarget } from '../settings/settings-target';
import { amount, choice, color, gradient, number, SettingSection, toggle, value, vector } from '../settings/setting-fields';
import { SORTING_FIELDS } from '../sprite-inspector/sorting-fields';

const isModel = (p: SettingsTarget) => p.get('kind') === ParticleKind.Model;
const isImage = (p: SettingsTarget) => !isModel(p);
const loops = (p: SettingsTarget) => !!p.get('loop');
const shaped = (...types: ParticleShapeType[]) => (p: SettingsTarget) => types.includes(p.get('shape.type') as ParticleShapeType);
const { Point, Sphere, Hemisphere, Cone, Box, Circle, Edge } = ParticleShapeType;

/** How the system goes in time. Labels are catalog keys. */
export const TIME_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      amount('duration', 'duration', 's', 0.5, 0.05, { hint: 'info.duration' }),
      toggle('loop', 'loop'),
      toggle('prewarm', 'prewarm', { hint: 'info.prewarm', when: loops }),
      amount('delay', 'delay', 's', 0.1, 0),
      number('speed', 'speed', '×', 0, 4, 0.05, { hint: 'info.speed' }),
      toggle('play_on_start', 'playOnStart', { hint: 'info.play_on_start' }),
      toggle('destroy', 'destroyWhenFinished', { hint: 'info.destroy', when: (p) => !loops(p) }),
      amount('max', 'maxParticles', '', 100, 1, { hint: 'info.max' }),
      choice('space', 'space', [[ParticleSpace.Local, 'space_local'], [ParticleSpace.World, 'space_world']], { hint: 'info.space' }),
      amount('seed', 'seed', '', 1, 0, { hint: 'info.seed' }),
    ],
  },
];

/** What each particle is. The image, or the model and its material, are shown between the two. */
export const KIND_SECTIONS: readonly SettingSection[] = [
  { title: 'title.look', fields: [choice('kind', 'kind', [[ParticleKind.Image, 'kind_image'], [ParticleKind.Model, 'kind_model']], { hint: 'info.kind' })] },
];

export const LOOK_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      choice('blending', 'blending', [[ParticleBlending.Alpha, 'blend_alpha'], [ParticleBlending.Additive, 'blend_additive']], { hint: 'info.blending', when: isImage }),
      number('brightness', 'brightness', '×', 0, 8, 0.1, { hint: 'info.brightness', when: isImage }),
      vector('scale', 'scale', ['x', 'y', 'z'], 0.1, { hint: 'info.scale' }),
      toggle('cast_shadows', 'castShadows', { when: isModel }),
      toggle('receive_shadows', 'receiveShadows', { when: isModel }),
      ...SORTING_FIELDS.map((f) => ({ ...f, when: isImage })),
    ],
  },
];

export const START_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      value('life', 'start.life', 's', 0.1, 0.02, { hint: 'info.life' }),
      value('start_speed', 'start.speed', 'm/s', 0.1),
      value('size', 'start.size', 'm', 0.05, 0),
      color('color', 'start.color'),
      number('opacity', 'start.color.a', '%', 0, 1, 0.01),
      toggle('two_colors', 'start.twoColors', { hint: 'info.two_colors' }),
      color('color2', 'start.color2', { when: (p) => !!p.get('start.twoColors') }),
      number('opacity2', 'start.color2.a', '%', 0, 1, 0.01, { when: (p) => !!p.get('start.twoColors') }),
      value('turn', 'start.turnZ', '°', 5, undefined, { when: isImage }),
      value('spin', 'start.spinZ', '°/s', 5, undefined, { when: isImage }),
      ...(['X', 'Y', 'Z'] as const).map((a) => value(`turn_${a.toLowerCase()}`, `start.turn${a}`, '°', 5, undefined, { when: isModel })),
      ...(['X', 'Y', 'Z'] as const).map((a) => value(`spin_${a.toLowerCase()}`, `start.spin${a}`, '°/s', 5, undefined, { when: isModel })),
    ],
  },
];

/** Bursts are shown under these. */
export const EMISSION_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      value('rate', 'emission.rate', '/s', 1, 0, { hint: 'info.rate' }),
      amount('per_metre', 'emission.perMetre', '/m', 1, 0, { hint: 'info.per_metre' }),
    ],
  },
];

export const SHAPE_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      choice('shape', 'shape.type', [
        [Point, 'shape_point'], [Sphere, 'shape_sphere'], [Hemisphere, 'shape_hemisphere'], [Cone, 'shape_cone'], [Box, 'shape_box'], [Circle, 'shape_circle'], [Edge, 'shape_edge'],
      ], { hint: 'info.shape' }),
      amount('radius', 'shape.radius', 'm', 0.1, 0, { when: shaped(Sphere, Hemisphere, Cone, Circle) }),
      number('angle', 'shape.angle', '°', 0, 90, 1, { hint: 'info.angle', when: shaped(Cone) }),
      amount('width', 'shape.width', 'm', 0.1, 0, { when: shaped(Box, Edge) }),
      amount('height', 'shape.height', 'm', 0.1, 0, { when: shaped(Box) }),
      amount('depth', 'shape.depth', 'm', 0.1, 0, { when: (p) => shaped(Box)(p) && !p.get('shape.flat') }),
      toggle('surface', 'shape.surface', { hint: 'info.surface', when: shaped(Sphere, Hemisphere, Cone, Box, Circle) }),
      number('randomness', 'shape.randomness', '%', 0, 1, 0.01, { hint: 'info.randomness' }),
      toggle('flat', 'shape.flat', { hint: 'info.flat' }),
    ],
  },
];

export const MOTION_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      number('gravity', 'forces.gravity', '×', -2, 2, 0.05, { hint: 'info.gravity' }),
      vector('push', 'forces.push', ['x', 'y', 'z'], 0.1, { hint: 'info.push' }),
      number('drag', 'forces.drag', '', 0, 10, 0.1, { hint: 'info.drag' }),
    ],
  },
];

export const LIFE_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      toggle('size_over_life', 'sizeOverLife.enabled', { hint: 'info.size_over_life' }),
      value('size_times', 'sizeOverLife.size', '×', 0.1, 0, { hint: 'info.size_over_life', when: (p) => !!p.get('sizeOverLife.enabled') }),
      toggle('color_over_life', 'colorOverLife.enabled', { hint: 'info.color_over_life' }),
      gradient('colors', 'colorOverLife.gradient', { hint: 'info.color_over_life', when: (p) => !!p.get('colorOverLife.enabled') }),
    ],
  },
];
