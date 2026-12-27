import { ParticleGround } from 'omega-game-engine';
import { SettingsTarget } from '../settings/settings-target';
import { amount, choice, gradient, number, SettingSection, toggle, value } from '../settings/setting-fields';

const hits = (p: SettingsTarget) => !!p.get('collision.enabled');
const on = (ground: ParticleGround) => (p: SettingsTarget) => hits(p) && p.get('collision.ground') === ground;
const trailed = (p: SettingsTarget) => !!p.get('trails.enabled');

/** What they bounce on. Labels are catalog keys. */
export const COLLISION_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      toggle('collision', 'collision.enabled', { hint: 'info.collision' }),
      choice('ground', 'collision.ground', [[ParticleGround.Floor, 'ground_floor'], [ParticleGround.Colliders, 'ground_colliders']], { hint: 'info.ground', when: hits }),
      amount('floor_height', 'collision.height', 'm', 0.1, undefined, { hint: 'info.floor_height', when: on(ParticleGround.Floor) }),
      number('bounce', 'collision.bounce', '%', 0, 1, 0.01, { hint: 'info.bounce', when: hits }),
      number('friction', 'collision.friction', '%', 0, 1, 0.01, { hint: 'info.friction', when: hits }),
      number('wear', 'collision.wear', '%', 0, 1, 0.01, { hint: 'info.wear', when: hits }),
      amount('collision_radius', 'collision.radius', '×', 0.05, 0, { hint: 'info.collision_radius', when: hits }),
      amount('rays', 'collision.rays', '', 10, 0, { hint: 'info.rays', when: on(ParticleGround.Colliders) }),
    ],
  },
];

/** The image of the trail is shown under these. */
export const TRAIL_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      toggle('trails', 'trails.enabled', { hint: 'info.trails' }),
      amount('trail_life', 'trails.life', 's', 0.1, 0.02, { hint: 'info.trail_life', when: trailed }),
      value('trail_width', 'trails.width', '×', 0.1, 0, { hint: 'info.trail_width', when: trailed }),
      gradient('trail_colors', 'trails.gradient', { hint: 'info.trail_colors', when: trailed }),
      toggle('trail_adds', 'trails.additive', { hint: 'info.trail_adds', when: trailed }),
      number('trail_brightness', 'trails.brightness', '×', 0, 8, 0.1, { hint: 'info.brightness', when: trailed }),
      toggle('trail_outlives', 'trails.outlive', { hint: 'info.trail_outlives', when: trailed }),
      amount('trail_points', 'trails.points', '', 1, 2, { hint: 'info.trail_points', when: trailed }),
    ],
  },
];
