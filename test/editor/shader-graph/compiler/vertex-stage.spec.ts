import { compileShaderGraph } from 'src/editor/shader-graph/compiler/graph-compiler';
import { pixelOnly } from 'src/editor/shader-graph/compiler/graph-stages';
import { addNode, copyNodes, removeNodes } from 'src/editor/shader-graph/model/graph-edits';
import { GraphLink, NodeValue, ShaderGraph } from 'src/editor/shader-graph/model/graph-types';
import { isSampler } from 'src/editor/shader-graph/model/port-types';
import { NodeRegistry } from 'src/editor/shader-graph/nodes/node-registry';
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

describe('Vertex output', () => {
  const bend = (values: Values = {}) => graphOf(
    [['vertex', 'output.vertex', values], ['place', 'input.object_position']], ['place.out>vertex.offset']);

  it('moves the vertices in the object\'s space, with normals that follow', () => {
    const { compiled, problems } = compileShaderGraph(bend({ vertex_reach: [2] }));
    expect(problems).toEqual([]);
    expect(compiled!.vertex!.body).toContain('offset += mat3(graphObjectMatrix()) * i.objectPosition;');
    expect(compiled!.vertex!.autoNormals).toBeTrue();
    expect(compiled!.vertex!.reach).toBe(2);
    expect(compiled!.inputs).toEqual(['object']);
  });

  it('keeps the mesh\'s normals when told, or when they are linked', () => {
    expect(compileShaderGraph(bend({ normals: 'mesh' })).compiled!.vertex!.autoNormals).toBeUndefined();
    const graph = bend();
    graph.links.push({ id: 'n', from: { node: 'place', port: 'out' }, to: { node: 'vertex', port: 'normal' } });
    const vertex = compileShaderGraph(graph).compiled!.vertex!;
    expect(vertex.autoNormals).toBeUndefined();
    expect(vertex.body).toContain('normal = normalize(');
  });

  it('adds to the surface\'s own offset', () => {
    const graph = bend();
    graph.links.push({ id: 's', from: { node: 'place', port: 'out' }, to: { node: 'out', port: 'vertex_offset' } });
    const vertex = compileShaderGraph(graph).compiled!.vertex!;
    expect(vertex.body.match(/offset \+=/g)!.length).toBe(2);
    expect(vertex.reach).toBe(2);
  });

  it('does nothing with nothing linked', () => {
    expect(compileShaderGraph(graphOf([['vertex', 'output.vertex']], [])).compiled!.vertex).toBeUndefined();
  });

  it('is only one, but can be removed, unlike the surface', () => {
    const graph = bend();
    expect(addNode(graph, 'output.vertex', 0, 0)).toBeNull();
    expect(removeNodes(graph, new Set(['out', 'vertex'])).nodes.map((n) => n.id)).toEqual(['out', 'place']);
    expect(copyNodes(graph, new Set(['vertex', 'place'])).nodes.map((n) => n.id)).toEqual(['place']);
  });
});

describe('Vertex to pixel', () => {
  const graph = graphOf(
    [['time', 'input.time'], ['wave', 'math.sine'], ['hand', 'utility.vertex_to_pixel']],
    ['time.out>wave.x', 'wave.out>hand.in', 'hand.out>out.emissive']);

  it('works out what feeds it in the vertices, and only reads it in the pixels', () => {
    const { compiled, problems } = compileShaderGraph(graph);
    expect(problems).toEqual([]);
    expect(compiled!.vertex!.body).toContain('v_graph0 = ');
    expect(compiled!.vertex!.declarations).toContain('out float v_graph0;');
    expect(compiled!.declarations).toContain('in float v_graph0;');
    expect(compiled!.body).not.toContain('sin(');
    expect(compiled!.body).not.toContain('v_graph0 = ');
  });

  it('refuses what only pixels have', () => {
    const wrong = graphOf([['d', 'math.ddx'], ['hand', 'utility.vertex_to_pixel']], ['d.out>hand.in', 'hand.out>out.emissive']);
    expect(compileShaderGraph(wrong).problems).toEqual([{ nodeId: 'd', code: 'pixel_only' }]);
  });
});

describe('Nodes in WebGL', () => {
  const gl = document.createElement('canvas').getContext('webgl2');
  const numbers = NodeRegistry.all().filter((d) => d.outputs.length && !['subgraph', 'output', 'user'].includes(d.category)
    && d.outputs.every((o) => !isSampler(o.type)));

  /** One node, its textures linked and named, each output feeding a port. */
  function alone(type: string, to: string, extra: [string, string, Values?][] = [], more: string[] = []): ShaderGraph {
    const def = NodeRegistry.get(type)!;
    const textures = def.inputs.filter((p) => isSampler(p.type)).map((p) => `${p.type}.out>n.${p.id}`);
    const named: Values = (def.settings ?? []).some((s) => s.id === 'name') ? { name: 'Own' } : {};
    return graphOf([['n', type, named], ['texture', 'property.texture', { name: 'Tex' }], ['cubemap', 'property.cubemap', { name: 'Cube' }], ...extra], [...textures, `n.${def.outputs[0]!.id}>${to}`, ...more]);
  }

  it('each one links on its own in the surface', () => {
    if (!gl) return pending('No WebGL 2 here.');
    const wrong = numbers.map((d) => [d.type, linkError(gl, alone(d.type, 'out.base_color'))]).filter(([, error]) => error);
    expect(wrong).toEqual([]);
  });

  it('each one that is not only for pixels links in the vertices, with automatic normals', () => {
    if (!gl) return pending('No WebGL 2 here.');
    const wrong = numbers.filter((d) => !pixelOnly(d))
      .map((d) => [d.type, linkError(gl, alone(d.type, 'v.offset', [['v', 'output.vertex']]))]).filter(([, error]) => error);
    expect(wrong).toEqual([]);
  });

  it('every choice of a node links', () => {
    if (!gl) return pending('No WebGL 2 here.');
    const wrong: string[] = [];
    for (const type of ['logic.compare', 'color.blend']) {
      const setting = NodeRegistry.get(type)!.settings![0]!;
      for (const o of setting.options!) {
        const graph = alone(type, 'out.base_color');
        graph.nodes[1]!.values[setting.id] = o.value;
        const error = linkError(gl, graph);
        if (error) wrong.push(`${type} ${o.value}: ${error}`);
      }
    }
    const [from, to, kind] = NodeRegistry.get('vector.transform')!.settings!;
    for (const f of from!.options!) for (const t of to!.options!) for (const k of kind!.options!) {
      const graph = alone('vector.transform', 'out.base_color');
      Object.assign(graph.nodes[1]!.values, { from: f.value, to: t.value, kind: k.value });
      const error = linkError(gl, graph);
      if (error) wrong.push(`${f.value} ${t.value} ${k.value}: ${error}`);
    }
    expect(wrong).toEqual([]);
  });
});

describe('Property controls', () => {
  it('a slider and a switch are numbers that say how they are edited', () => {
    const graph = graphOf([['s', 'property.slider', { name: 'Wet', min: [1], max: [0] }], ['b', 'property.bool', { name: 'On' }]],
      ['s.out>out.roughness', 'b.out>out.metallic']);
    expect(compileShaderGraph(graph).compiled!.properties.map((p) => [p.name, p.type, p.control])).toEqual(jasmine.arrayWithExactContents([
      ['Wet', 'float', { kind: 'slider', min: 0, max: 1 }], ['On', 'float', { kind: 'switch' }],
    ]));
  });
});
