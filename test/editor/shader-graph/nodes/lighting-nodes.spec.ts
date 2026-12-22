import { compileShaderGraph } from 'src/editor/shader-graph/compiler/graph-compiler';
import { ShaderGraph } from 'src/editor/shader-graph/model/graph-types';
import { OUTPUT_NODE } from 'src/editor/shader-graph/nodes/output-node';
import { NodeRegistry } from 'src/editor/shader-graph/nodes/node-registry';
import { userNodeDef } from 'src/editor/shader-graph/user-nodes/user-node';
import { trialGraph } from 'src/editor/shader-graph/user-nodes/user-node-check';

/** Lighting → Multiply by a colour → the output's port, in a mode. */
function toonGraph(mode: 'lit' | 'unlit', port = 'lit_color'): ShaderGraph {
  return {
    nodes: [
      { id: 'out', type: OUTPUT_NODE.type, x: 0, y: 0, values: { mode } },
      { id: 'light', type: 'lighting.lighting', x: 0, y: 0, values: {} },
      { id: 'step', type: 'math.step', x: 0, y: 0, values: {} },
    ],
    links: [
      { id: 'a', from: { node: 'light', port: 'amount' }, to: { node: 'step', port: 'x' } },
      { id: 'b', from: { node: 'step', port: 'out' }, to: { node: 'out', port } },
    ],
  };
}

describe('Lighting nodes', () => {
  it('are listed in their own category', () => {
    expect(NodeRegistry.inCategory('lighting').map((d) => d.type))
      .toEqual(['lighting.lighting', 'lighting.shadow', 'lighting.local_lights', 'lighting.highlight']);
  });

  it('light a lit graph that replaces the engine lighting through Lit color', () => {
    const { compiled, problems } = compileShaderGraph(toonGraph('lit'));
    expect(problems).toEqual([]);
    expect(compiled!.declarations).toContain('#define GRAPH_LIT_COLOR');
    expect(compiled!.body).toContain('graphDirectLight(i.normal)');
    expect(compiled!.body).toContain('o.litColor = ');
  });

  it('leave the engine lighting alone when Lit color is not linked', () => {
    const { compiled } = compileShaderGraph(toonGraph('lit', 'base_color'));
    expect(compiled!.declarations).not.toContain('GRAPH_LIT_COLOR');
  });

  it('are an error in an unlit graph', () => {
    const { compiled, problems } = compileShaderGraph(toonGraph('unlit', 'base_color'));
    expect(compiled).toBeNull();
    expect(problems).toEqual([{ nodeId: 'light', code: 'lit_only' }]);
  });

  it('make a user node that reads the lights lit only, and try it lit', () => {
    const node = {
      name: 'Toon', description: '', inputs: [],
      outputs: [{ id: 'result', name: 'Result', type: 'vec3' as const }],
      glsl: 'result = step(0.5, graphDirectLight(vec3(0.0, 1.0, 0.0)));',
    };
    expect(userNodeDef('1b2c3d4e-0000-4000-8000-000000000002', node).litOnly).toBe(true);
    const trial = trialGraph('1b2c3d4e-0000-4000-8000-000000000002', node, 'result');
    expect(trial.nodes[0]!.values['mode']).toBe('lit');
    expect(trial.links[0]!.to.port).toBe('lit_color');
  });
});
