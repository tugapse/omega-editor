import { AntiAliasing, FogType, ScenePhysicsSettings, SpatialIndexMode, ToneMapping } from 'omega-game-engine';
import { ScenePhysics } from 'src/runtime/scene-physics';
import { amount, choice, color, number, SettingSection, toggle, vector } from '../settings/setting-fields';
import { SettingsTarget } from '../settings/settings-target';

const foggy = (scene: SettingsTarget) => !!scene.get('sceneFog.enabled');
const indexed = (scene: SettingsTarget) => scene.get('spatialIndex.mode') !== SpatialIndexMode.None;
const [minRate, maxRate] = ScenePhysicsSettings.STEPS_PER_SECOND;
const [minSteps, maxSteps] = ScenePhysicsSettings.STEPS_PER_FRAME;
const ownGravity = (scene: SettingsTarget) => !!scene.get('physics.ownGravity');
const ownSteps = (scene: SettingsTarget) => !!scene.get('physics.ownSteps');
const flat = () => ScenePhysics.dimension === '2d';

/** What the scene sets. Labels are catalog keys. */
export const SCENE_SECTIONS: readonly SettingSection[] = [
  { title: 'title.background', fields: [color('background', 'clearColor', { hint: 'info.background' })] },
  {
    title: 'title.picture',
    fields: [
      choice('anti_aliasing', 'renderPipeline.settings.antiAliasing', [[AntiAliasing.None, 'aa_none'], [AntiAliasing.Fxaa, 'aa_fxaa'], [AntiAliasing.Msaa, 'aa_msaa']], { hint: 'info.anti_aliasing' }),
      choice('tone_mapping', 'renderPipeline.settings.toneMapping', [[ToneMapping.None, 'tone_none'], [ToneMapping.Reinhard, 'tone_soft'], [ToneMapping.ACES, 'tone_film']], { hint: 'info.tone_mapping' }),
      number('exposure', 'renderPipeline.settings.exposure', '×', 0, 8, 0.05, { hint: 'info.exposure' }),
      number('saturation', 'renderPipeline.settings.saturation', '%', 0, 2, 0.01),
      number('contrast', 'renderPipeline.settings.contrast', '%', 0.5, 2, 0.01),
    ],
  },
  {
    title: 'title.fog',
    fields: [
      toggle('fog', 'sceneFog.enabled'),
      choice('fog_type', 'sceneFog.fogType', [[FogType.LINEAR, 'fog_linear'], [FogType.EXPONENTIAL, 'fog_exponential'], [FogType.EXPONEMTIAL_SQUARED, 'fog_squared']], { hint: 'info.fog_type', when: foggy }),
      toggle('color_from_sky', 'sceneFog.colorFromSky', { hint: 'info.color_from_sky', when: foggy }),
      color('fog_color', 'sceneFog.color', { when: foggy }),
      number('density', 'sceneFog.density', '', 0, 0.1, 0.0005, { when: foggy }),
      number('height_falloff', 'sceneFog.heightFalloff', '', 0, 1, 0.005, { hint: 'info.height_falloff', when: foggy }),
      amount('base_height', 'sceneFog.baseHeight', 'm', 1, undefined, { hint: 'info.base_height', when: foggy }),
      amount('fog_distance', 'sceneFog.distance', 'm', 1, undefined, { hint: 'info.fog_distance', when: foggy }),
    ],
  },
  {
    title: 'title.physics',
    fields: [
      toggle('own_gravity', 'physics.ownGravity', { hint: 'info.own_gravity' }),
      vector('gravity', 'physics.gravity', ['x', 'y', 'z'], 0.1, { hint: 'info.gravity', when: (s) => ownGravity(s) && !flat() }),
      vector('gravity', 'physics.gravity', ['x', 'y'], 0.1, { hint: 'info.gravity', when: (s) => ownGravity(s) && flat() }),
      toggle('own_steps', 'physics.ownSteps', { hint: 'info.own_steps' }),
      number('steps_per_second', 'physics.stepsPerSecond', '', minRate, maxRate, 10, { when: ownSteps }),
      number('max_steps', 'physics.maxStepsPerFrame', '', minSteps, maxSteps, 1, { when: ownSteps }),
    ],
  },
  {
    title: 'title.index',
    fields: [
      choice('index', 'spatialIndex.mode', [[SpatialIndexMode.None, 'index_none'], [SpatialIndexMode.Quadtree, 'index_quadtree'], [SpatialIndexMode.Octree, 'index_octree']], { hint: 'info.index' }),
      amount('update_interval', 'spatialIndex.updateInterval', '', 1, 1, { hint: 'info.update_interval', when: indexed }),
    ],
  },
];
