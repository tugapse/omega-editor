import { compileShaderGraph } from 'src/editor/shader-graph/compiler/graph-compiler';
import { ShaderGraph } from 'src/editor/shader-graph/model/graph-types';
import { OUTPUT_NODE } from 'src/editor/shader-graph/nodes/output-node';

/** Two global nodes into the output's colour and emission. */
function graph(a: { type: string; name: string }, b: { type: string; name: string }): ShaderGraph {
  return {
    nodes: [
      { id: 'out', type: OUTPUT_NODE.type, x: 0, y: 0, values: { mode: 'unlit' } },
      { id: 'a', type: a.type, x: 0, y: 0, values: { name: a.name, value: [0.2, 0.4, 0.6] } },
      { id: 'b', type: b.type, x: 0, y: 0, values: { name: b.name } },
    ],
    links: [
      { id: 'l1', from: { node: 'a', port: 'out' }, to: { node: 'out', port: 'base_color' } },
      { id: 'l2', from: { node: 'b', port: 'out' }, to: { node: 'out', port: 'emissive' } },
    ],
  };
}

describe('Global value nodes', () => {
  it('list each global once in the compiled graph, with its default', () => {
    const { compiled, problems } = compileShaderGraph(graph({ type: 'global.vec3', name: 'player' }, { type: 'global.vec3', name: 'player' }));
    expect(problems).toEqual([]);
    expect(compiled!.globals).toEqual([{ name: 'player', uniform: 'g_player', type: 'vec3', default: [0.2, 0.4, 0.6] }]);
    expect(compiled!.declarations).toContain('uniform vec3 g_player;');
  });

  it('report one name used with two types, and a global without a name', () => {
    expect(compileShaderGraph(graph({ type: 'global.vec3', name: 'x' }, { type: 'global.float', name: 'x' })).problems)
      .toEqual([{ nodeId: 'b', code: 'global_conflict', args: { name: 'x' } }]);
    expect(compileShaderGraph(graph({ type: 'global.vec3', name: 'x' }, { type: 'global.float', name: ' ' })).problems)
      .toEqual([{ nodeId: 'b', code: 'global_without_name' }]);
  });

  it('leave graphs without globals as they were', () => {
    const { compiled } = compileShaderGraph({ nodes: [{ id: 'out', type: OUTPUT_NODE.type, x: 0, y: 0, values: {} }], links: [] });
    expect('globals' in compiled!).toBe(false);
  });
});
