import { compileShaderGraph } from 'src/editor/shader-graph/compiler/graph-compiler';
import { GraphLink, NodeValue, ShaderGraph } from 'src/editor/shader-graph/model/graph-types';
import { canConnect } from 'src/editor/shader-graph/model/port-types';
import { OUTPUT_NODE } from 'src/editor/shader-graph/nodes/output-node';
import { previewFragment, previewVertex } from 'src/editor/shader-graph/preview/graph-preview-source';

type Values = Record<string, NodeValue>;

/** A graph written short: nodes as [id, type, values], links as 'a.out>b.in'. */
function graphOf(nodes: [string, string, Values?][], links: string[]): ShaderGraph {
  return {
    nodes: [['out', OUTPUT_NODE.type, { mode: 'lit' }] as [string, string, Values], ...nodes]
      .map(([id, type, values]) => ({ id, type, x: 0, y: 0, values: values ?? {} })),
    links: links.map((text, i): GraphLink => {
      const [from, to] = text.split('>').map((end) => { const [node, port] = end.split('.'); return { node: node!, port: port! }; });
      return { id: `l${i}`, from: from!, to: to! };
    }),
  };
}

/** Compiles and links the preview's program; '' when it is fine. */
function linkError(gl: WebGL2RenderingContext, graph: ShaderGraph): string {
  const { compiled, problems } = compileShaderGraph(graph);
  if (!compiled) return JSON.stringify(problems);
  const program = gl.createProgram()!;
  const logs = ([[gl.VERTEX_SHADER, previewVertex(compiled)], [gl.FRAGMENT_SHADER, previewFragment(compiled)]] as const).map(([type, source]) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(program, s);
    const log = gl.getShaderParameter(s, gl.COMPILE_STATUS) ? '' : gl.getShaderInfoLog(s) ?? 'failed';
    gl.deleteShader(s);
    return log;
  });
  gl.linkProgram(program);
  const linked = gl.getProgramParameter(program, gl.LINK_STATUS) ? '' : gl.getProgramInfoLog(program) ?? 'failed';
  gl.deleteProgram(program);
  return logs.join('') || linked;
}

describe('Sample cubemap', () => {
  const sample = (values: Values = {}) => graphOf(
    [['sky', 'property.cubemap', { name: 'Sky', value: 'asset://7' }], ['read', 'texture.cubemap', values]],
    ['sky.out>read.cubemap', 'read.rgb>out.base_color']);

  it('reads the material\'s cubemap by what the surface mirrors', () => {
    const { compiled, problems } = compileShaderGraph(sample());
    expect(problems).toEqual([]);
    expect(compiled!.properties).toEqual([jasmine.objectContaining({ name: 'Sky', type: 'cubemap', default: 'asset://7' })]);
    expect(compiled!.declarations).toContain('uniform samplerCube');
    expect(compiled!.body).toContain('reflect(-i.viewDir, i.normal)');
  });

  it('reads one side by its name, by the uv', () => {
    const body = compileShaderGraph(sample({ mode: 'left' })).compiled!.body;
    expect(body).toContain('vec3(-1.0, 0.0, 0.0)');
    expect(body).toContain('i.uv');
    expect(body).not.toContain('reflect(');
  });

  it('asks for a cubemap, and takes no picture for one', () => {
    const graph = graphOf([['read', 'texture.cubemap']], ['read.rgb>out.base_color']);
    expect(compileShaderGraph(graph).problems.map((p) => p.code)).toContain('cubemap_not_linked');
    expect([canConnect('texture', 'cubemap'), canConnect('cubemap', 'vec3'), canConnect('cubemap', 'cubemap')]).toEqual([false, false, true]);
  });

  it('compiles for the graphics card, each side and by direction', () => {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return pending('No WebGL2 here.');
    for (const mode of ['direction', 'front', 'right', 'back', 'left', 'top', 'bottom']) {
      expect(linkError(gl, sample({ mode }))).withContext(mode).toBe('');
    }
  });
});
