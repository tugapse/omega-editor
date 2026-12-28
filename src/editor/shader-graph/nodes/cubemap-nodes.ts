/** Reading a cubemap: by a direction of the world, or one side of it told by name. */
import { CUBEMAP_SIDES, CubemapSideInfo } from 'omega-game-engine';
import { literal } from '../model/port-types';
import { NodeDef } from './node-definition';

/** The direction through a point of a side's image, its first row up as in any texture. */
function through(side: CubemapSideInfo, uv: string): string {
  const v = (n: readonly number[]) => literal('vec3', n);
  return `(${v(side.forward)} + (2.0 * ${uv}.x - 1.0) * ${v(side.right)} + (1.0 - 2.0 * ${uv}.y) * ${v(side.up)})`;
}

export const CUBEMAP_NODES: readonly NodeDef[] = [{
  type: 'texture.cubemap',
  category: 'texture',
  labelKey: 'node.texture_cubemap',
  keywords: true,
  inputs: [
    { id: 'cubemap', labelKey: 'port.cubemap', type: 'cubemap' },
    { id: 'direction', labelKey: 'port.direction', type: 'vec3', implicit: 'reflect(-i.viewDir, i.normal)', modes: ['direction'] },
    { id: 'uv', labelKey: 'port.uv', type: 'vec2', implicit: 'i.uv', modes: CUBEMAP_SIDES.map((s) => s.id) },
    { id: 'level', labelKey: 'port.blur', type: 'float', default: [0] },
  ],
  outputs: [
    { id: 'rgba', labelKey: 'port.rgba', type: 'vec4' },
    { id: 'rgb', labelKey: 'port.rgb', type: 'vec3' },
    { id: 'a', labelKey: 'port.alpha', type: 'float' },
  ],
  settings: [{
    id: 'mode', labelKey: 'setting.cubemap_side', kind: 'select', default: 'direction',
    options: ['direction', ...CUBEMAP_SIDES.map((s) => s.id)].map((value) => ({ value, labelKey: `option.side_${value}` })),
  }],
  emit: (ctx) => {
    const cube = ctx.linked('cubemap') ? ctx.input('cubemap') : '';
    if (!cube) {
      ctx.problem({ code: 'cubemap_not_linked' });
      return { rgba: 'vec4(1.0)', rgb: 'vec3(1.0)', a: '1.0' };
    }
    const side = CUBEMAP_SIDES.find((s) => s.id === ctx.setting('mode'));
    const direction = side ? through(side, ctx.temp('vec2', ctx.input('uv'))) : ctx.input('direction');
    const v = ctx.temp('vec4', `textureLod(${cube}, ${direction}, ${ctx.input('level')})`);
    return { rgba: v, rgb: `${v}.rgb`, a: `${v}.a` };
  },
}];
