import { CullFace, DepthFunction, FaceWinding, RenderLayer } from 'omega-game-engine';
import { amount, choice, SettingChoice, SettingSection, toggle } from '../settings/setting-fields';
import { ShaderFiles } from '../shader-inspector/shader-files';

/** The engine's files, and the one in use when it is a project's. */
const shaderFile = (label: string, at: string, stage: 'frag' | 'vertex'): SettingChoice =>
  choice(label, at, (target) => {
    const files = ShaderFiles.list(stage).map(({ key, value }) => ({ value, text: key })), now = String(target.get(at));
    return files.some((f) => f.value === now) ? files : [{ value: now, text: now.split('/').pop() || now }, ...files];
  });

export const SHADOW_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      toggle('cast_shadows', 'castShadows'),
      toggle('receive_shadows', 'receiveShadows'),
      toggle('in_reflections', 'inReflections', { hint: 'info.in_reflections' }),
    ],
  },
];

/** How it is drawn: for those who know why. Labels are catalog keys. */
export const DRAWING_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      choice('layer', 'renderLayer', [
        [RenderLayer.PRE_SCENE, 'layer_pre'], [RenderLayer.OPAQUE, 'layer_opaque'], [RenderLayer.TRANSPARENT, 'layer_transparent'],
        [RenderLayer.POST_SCENE, 'layer_post'], [RenderLayer.SKYBOX, 'layer_sky'],
      ], { hint: 'info.layer' }),
      toggle('blend', 'enableBlend', { hint: 'info.blend' }),
      toggle('hide_faces', 'enableCullFace', { hint: 'info.hide_faces' }),
      choice('hidden_faces', 'cullFace', [[CullFace.BACK, 'faces_back'], [CullFace.FRONT, 'faces_front'], [CullFace.NONE, 'faces_none']], { when: (r) => !!r.get('enableCullFace') }),
      choice('winding', 'faceWinding', [[FaceWinding.CounterClockwise, 'counter_clockwise'], [FaceWinding.Clockwise, 'clockwise']], { hint: 'info.winding' }),
      toggle('depth_test', 'enableDepthTest', { hint: 'info.depth_test' }),
      choice('depth_function', 'depthMode', [
        [DepthFunction.Less, 'less'], [DepthFunction.LessOrEqual, 'less_or_equal'], [DepthFunction.Equal, 'equal'], [DepthFunction.GreaterOrEqual, 'greater_or_equal'],
        [DepthFunction.Greater, 'greater'], [DepthFunction.Always, 'always'], [DepthFunction.Never, 'never'],
      ], { when: (r) => !!r.get('enableDepthTest') }),
      toggle('depth_write', 'writeToDepthBuffer', { hint: 'info.depth_write' }),
      toggle('writes_color', 'writeColor', { hint: 'info.writes_color' }),
      amount('sort_order', 'sortOrder', '', 1, undefined, { hint: 'info.sort_order', when: (r) => Number(r.get('renderLayer')) === RenderLayer.TRANSPARENT }),
      amount('offset_slope', 'depthOffsetFactor', '', 0.5, undefined, { hint: 'info.offset_slope' }),
      amount('offset', 'depthOffsetUnits', '', 0.5, undefined, { hint: 'info.offset' }),
    ],
  },
  {
    title: 'title.files',
    fields: [
      shaderFile('fragment_shader', 'shader.fragUri', 'frag'),
      shaderFile('vertex_shader', 'shader.vertexUri', 'vertex'),
    ],
  },
];
