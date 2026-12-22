import { compileShaderGraph } from 'src/editor/shader-graph/compiler/graph-compiler';
import { stagesOf } from 'src/editor/shader-graph/compiler/graph-stages';
import { GraphLink, ShaderGraph } from 'src/editor/shader-graph/model/graph-types';
import { OUTPUT_NODE } from 'src/editor/shader-graph/nodes/output-node';
import { previewFragment, previewVertex } from 'src/editor/shader-graph/preview/graph-preview-source';

const link = (id: string, from: string, fromPort: string, to: string, toPort: string): GraphLink =>
  ({ id, from: { node: from, port: fromPort }, to: { node: to, port: toPort } });

/** Noise lifts the vertices by a Height property, and also colours the surface; Time only tints it. */
function waveGraph(): ShaderGraph {
  return {
    nodes: [
      { id: 'out', type: OUTPUT_NODE.type, x: 0, y: 0, values: { mode: 'lit' } },
      { id: 'noise', type: 'effect.noise', x: 0, y: 0, values: {} },
      { id: 'height', type: 'property.float', x: 0, y: 0, values: { name: 'Height', value: [0.3] } },
      { id: 'lift', type: 'math.multiply', x: 0, y: 0, values: {} },
      { id: 'time', type: 'input.time', x: 0, y: 0, values: {} },
    ],
    links: [
      link('a', 'noise', 'out', 'lift', 'a'),
      link('b', 'height', 'out', 'lift', 'b'),
      link('c', 'lift', 'out', 'out', 'vertex_offset'),
      link('d', 'noise', 'out', 'out', 'base_color'),
      link('e', 'time', 'out', 'out', 'emissive'),
    ],
  };
}

describe('Graph stages', () => {
  it('put the nodes that move the vertices in the vertex stage, shared ones in both', () => {
    const stages = stagesOf(waveGraph(), 'out');
    expect([...stages.vertex].sort()).toEqual(['height', 'lift', 'noise']);
    expect([...stages.fragment].sort()).toEqual(['noise', 'out', 'time']);
  });

  it('compile a vertex stage with only what it needs', () => {
    const { compiled, problems } = compileShaderGraph(waveGraph());
    expect(problems).toEqual([]);
    const vertex = compiled!.vertex!;
    expect(vertex.declarations).toContain('uniform float p_height;');
    expect(vertex.declarations).toContain('float sgNoise(vec2 p)');
    expect(vertex.body).toContain('offset = vec3(');
    expect(vertex.reach).toBe(1);
    expect(vertex.body).not.toContain('i.time');
    expect(compiled!.body).not.toContain('p_height');
    expect(compiled!.body).toContain('sgNoise(');
    expect(compiled!.properties.map((p) => p.name)).toEqual(['Height']);
  });

  it('leave graphs that do not move their vertices without a vertex stage', () => {
    const graph = waveGraph();
    graph.links = graph.links.filter((l) => l.to.port !== 'vertex_offset');
    expect('vertex' in compileShaderGraph(graph).compiled!).toBe(false);
  });

  it('refuse nodes that only work per pixel in the vertex stage', () => {
    const graph = waveGraph();
    graph.nodes.push({ id: 'sun', type: 'scene.main_light', x: 0, y: 0, values: {} });
    graph.links.push(link('f', 'sun', 'facing', 'lift', 'b'));
    graph.links = graph.links.filter((l) => l.id !== 'b');
    expect(compileShaderGraph(graph).problems).toEqual([{ nodeId: 'sun', code: 'pixel_only' }]);
  });

  it('link in WebGL, the vertex stage and the surface together', () => {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return pending('No WebGL 2 here.');
    const compiled = compileShaderGraph(waveGraph()).compiled!;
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
    expect(gl.getProgramInfoLog(program) || '').toBe('');
    expect(gl.getProgramParameter(program, gl.LINK_STATUS)).toBe(true);
  });
});
