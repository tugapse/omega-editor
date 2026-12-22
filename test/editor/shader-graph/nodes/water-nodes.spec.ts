import { compileShaderGraph } from 'src/editor/shader-graph/compiler/graph-compiler';
import { GraphLink, GraphNode, ShaderGraph } from 'src/editor/shader-graph/model/graph-types';
import { OUTPUT_NODE } from 'src/editor/shader-graph/nodes/output-node';
import { previewFragment, previewVertex } from 'src/editor/shader-graph/preview/graph-preview-source';

const link = (id: string, from: string, fromPort: string, to: string, toPort: string): GraphLink =>
  ({ id, from: { node: from, port: fromPort }, to: { node: to, port: toPort } });
const node = (id: string, type: string, values: GraphNode['values'] = {}): GraphNode => ({ id, type, x: 0, y: 0, values });

/** Every node a water surface needs that the first graphs did not have, each one linked. */
function waterGraph(): ShaderGraph {
  return {
    nodes: [
      node('out', OUTPUT_NODE.type, { mode: 'lit', fog: 'off' }),
      node('cells', 'effect.cells'), node('slope', 'effect.slope_noise'), node('rand', 'effect.random'),
      node('turn', 'vector.rotate_2d'), node('cos', 'math.cosine'), node('exp', 'math.exp'), node('floor', 'math.floor'),
      node('sign', 'math.sign'), node('neg', 'math.negate'), node('refl', 'vector.reflect'), node('cross', 'vector.cross'),
      node('front', 'scene.front_face'), node('mirror', 'scene.scene_reflection'), node('env', 'scene.environment'),
      node('fog', 'scene.fog'), node('glint', 'lighting.highlight'), node('mix', 'math.lerp'), node('add', 'math.add'),
    ],
    links: [
      link('a', 'turn', 'out', 'slope', 'uv'),
      link('b', 'slope', 'value', 'cos', 'x'),
      link('c', 'cos', 'out', 'exp', 'x'),
      link('d', 'exp', 'out', 'floor', 'x'),
      link('e', 'floor', 'out', 'rand', 'seed'),
      link('f', 'rand', 'out', 'sign', 'x'),
      link('g', 'sign', 'out', 'neg', 'x'),
      link('h', 'neg', 'out', 'cells', 'phase'),
      link('i', 'refl', 'out', 'cross', 'a'),
      link('j', 'cross', 'out', 'mirror', 'direction'),
      link('k', 'env', 'color', 'mix', 'a'),
      link('l', 'mirror', 'color', 'mix', 'b'),
      link('m', 'mirror', 'found', 'mix', 't'),
      link('n', 'mix', 'out', 'add', 'a'),
      link('o', 'glint', 'light', 'add', 'b'),
      link('p', 'add', 'out', 'fog', 'color'),
      link('q', 'fog', 'color', 'out', 'lit_color'),
      link('r', 'front', 'front', 'out', 'alpha'),
      link('s', 'cells', 'distance', 'out', 'base_color'),
      link('t', 'slope', 'slope', 'out', 'vertex_offset'),
    ],
  };
}

describe('Water nodes', () => {
  it('compile, the noise in both stages and the scene only per pixel', () => {
    const { compiled, problems } = compileShaderGraph(waterGraph());
    expect(problems).toEqual([]);
    expect(compiled!.readsScene).toBe(true);
    expect(compiled!.declarations).toContain('#define GRAPH_NO_FOG');
    expect(compiled!.declarations).toContain('#define GRAPH_LIT_COLOR');
    expect(compiled!.declarations.split('float sgRand(').length - 1).toBe(1);
    expect(compiled!.body).toContain('graphSceneReflection(i.position');
    expect(compiled!.body).toContain('graphHighlight(');
    expect(compiled!.body).toContain('gl_FrontFacing');
    expect(compiled!.vertex!.declarations).toContain('vec3 sgSlopeNoise(');
    expect(compiled!.vertex!.declarations).not.toContain('sgCells');
  });

  it('keep the fog when the output leaves it on, and in unlit graphs', () => {
    const graph = waterGraph();
    graph.nodes[0]!.values['fog'] = 'on';
    expect(compileShaderGraph(graph).compiled!.declarations).not.toContain('GRAPH_NO_FOG');
  });

  it('refuse the environment, the fog and the highlight in unlit graphs', () => {
    const graph = waterGraph();
    graph.nodes[0]!.values['mode'] = 'unlit';
    const codes = compileShaderGraph(graph).problems.map((p) => `${p.nodeId}:${p.code}`).sort();
    expect(codes).toEqual(['env:lit_only', 'fog:lit_only', 'glint:lit_only']);
  });

  it('negate a negative number without writing a decrement', () => {
    const graph: ShaderGraph = {
      nodes: [node('out', OUTPUT_NODE.type, { mode: 'unlit' }), node('neg', 'math.negate', { x: [-0.5] })],
      links: [link('a', 'neg', 'out', 'out', 'alpha')],
    };
    expect(compileShaderGraph(graph).compiled!.body).toContain('(-(-0.5))');
  });

  it('link in WebGL with the preview', () => {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return pending('No WebGL 2 here.');
    const compiled = compileShaderGraph(waterGraph()).compiled!;
    const shader = (type: number, source: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      expect(gl.getShaderInfoLog(s) || '').toBe('');
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, shader(gl.VERTEX_SHADER, previewVertex(compiled)));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, previewFragment(compiled)));
    gl.linkProgram(program);
    expect(gl.getProgramParameter(program, gl.LINK_STATUS)).toBe(true);
  });
});
