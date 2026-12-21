import { CullFace, DephFunction, FaceWinding, RenderLayer } from 'omega-game-engine';
import { choice, SettingChoice, SettingSection, text, toggle } from '../settings/setting-fields';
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
      toggle('depth_test', 'enableDephTest', { hint: 'info.depth_test' }),
      choice('depth_function', 'dephMode', [
        [DephFunction.Less, 'less'], [DephFunction.LessOrEqual, 'less_or_equal'], [DephFunction.Equal, 'equal'], [DephFunction.GreaterOrEqual, 'greater_or_equal'],
        [DephFunction.Greater, 'greater'], [DephFunction.Always, 'always'], [DephFunction.Never, 'never'],
      ], { when: (r) => !!r.get('enableDephTest') }),
      toggle('depth_write', 'writeToDephBuffer', { hint: 'info.depth_write' }),
    ],
  },
  {
    title: 'title.files',
    fields: [
      shaderFile('fragment_shader', 'shader.fragUri', 'frag'),
      shaderFile('vertex_shader', 'shader.vertexUri', 'vertex'),
      text('mesh_file', 'meshUri', { hint: 'info.mesh_file', when: (r) => !!r.get('meshUri') }),
    ],
  },
];
