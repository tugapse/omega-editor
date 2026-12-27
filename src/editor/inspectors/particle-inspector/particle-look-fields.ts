import { ParticleBlending, ParticleFacing, ParticleFramePlay, ParticleKind, ParticleSorting } from 'omega-game-engine';
import { SettingsTarget } from '../settings/settings-target';
import { amount, choice, number, SettingSection, toggle, vector } from '../settings/setting-fields';
import { SORTING_FIELDS } from '../sprite-inspector/sorting-fields';

export const isModel = (p: SettingsTarget) => p.get('kind') === ParticleKind.Model;
export const isImage = (p: SettingsTarget) => !isModel(p);
const covers = (p: SettingsTarget) => isImage(p) && p.get('blending') === ParticleBlending.Alpha;
const hasSheet = (p: SettingsTarget) => Number(p.get('frames.columns')) * Number(p.get('frames.rows')) > 1;
const plays = (play: ParticleFramePlay) => (p: SettingsTarget) => hasSheet(p) && p.get('frames.play') === play;

/** What each particle is. The image, or the model and its material, are shown between the two. Labels are catalog keys. */
export const KIND_SECTIONS: readonly SettingSection[] = [
  { title: 'title.look', fields: [choice('kind', 'kind', [[ParticleKind.Image, 'kind_image'], [ParticleKind.Model, 'kind_model']], { hint: 'info.kind' })] },
];

/** The pictures of the image, when it has one. */
export const SHEET_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      amount('columns', 'frames.columns', '', 1, 1, { hint: 'info.columns' }),
      amount('rows', 'frames.rows', '', 1, 1, { hint: 'info.columns' }),
      choice('frame_play', 'frames.play', [[ParticleFramePlay.Life, 'play_life'], [ParticleFramePlay.Rate, 'play_rate'], [ParticleFramePlay.Chance, 'play_chance']], { hint: 'info.frame_play', when: hasSheet }),
      amount('frame_cycles', 'frames.cycles', '×', 1, 0, { hint: 'info.frame_cycles', when: plays(ParticleFramePlay.Life) }),
      amount('frame_rate', 'frames.rate', '/s', 1, 0, { hint: 'info.frame_rate', when: plays(ParticleFramePlay.Rate) }),
      toggle('frame_blend', 'frames.blend', { hint: 'info.frame_blend', when: (p) => hasSheet(p) && p.get('frames.play') !== ParticleFramePlay.Chance }),
    ],
  },
];

export const LOOK_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      choice('blending', 'blending', [[ParticleBlending.Alpha, 'blend_alpha'], [ParticleBlending.Additive, 'blend_additive']], { hint: 'info.blending', when: isImage }),
      number('brightness', 'brightness', '×', 0, 8, 0.1, { hint: 'info.brightness', when: isImage }),
      choice('facing', 'facing', [
        [ParticleFacing.Camera, 'facing_camera'], [ParticleFacing.Motion, 'facing_motion'], [ParticleFacing.Ground, 'facing_ground'], [ParticleFacing.Upright, 'facing_upright'],
      ], { hint: 'info.facing', when: isImage }),
      number('stretch', 'stretch', '', 0, 0.3, 0.005, { hint: 'info.stretch', when: (p) => isImage(p) && p.get('facing') === ParticleFacing.Motion }),
      vector('scale', 'scale', ['x', 'y', 'z'], 0.1, { hint: 'info.scale' }),
      amount('softness', 'softness', 'm', 0.1, 0, { hint: 'info.softness', when: isImage }),
      toggle('lit', 'lit', { hint: 'info.lit', when: isImage }),
      toggle('foggy', 'foggy', { hint: 'info.foggy', when: isImage }),
      toggle('follows_motion', 'followsMotion', { hint: 'info.follows_motion', when: isModel }),
      toggle('cast_shadows', 'castShadows', { when: isModel }),
      toggle('receive_shadows', 'receiveShadows', { when: isModel }),
      choice('sorting', 'sorting', [
        [ParticleSorting.Distance, 'sort_distance'], [ParticleSorting.NewestOnTop, 'sort_newest'], [ParticleSorting.OldestOnTop, 'sort_oldest'],
      ], { hint: 'info.sorting', when: covers }),
      ...SORTING_FIELDS.map((f) => ({ ...f, when: isImage })),
    ],
  },
];
