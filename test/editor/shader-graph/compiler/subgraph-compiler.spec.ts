import { compileShaderGraph } from 'src/editor/shader-graph/compiler/graph-compiler';
import { compileSubgraph, subgraphPorts } from 'src/editor/shader-graph/compiler/subgraph-compiler';
import { GraphLink, GraphNode, ShaderGraph } from 'src/editor/shader-graph/model/graph-types';
import { NodeRegistry } from 'src/editor/shader-graph/nodes/node-registry';
import { OUTPUT_NODE } from 'src/editor/shader-graph/nodes/output-node';
import { SUBGRAPH_INPUT, SUBGRAPH_OUTPUT } from 'src/editor/shader-graph/nodes/subgraph-nodes';
import { userNodeDef, userNodeType } from 'src/editor/shader-graph/user-nodes/user-node';
import { UserNodeFile } from 'src/editor/shader-graph/user-nodes/user-node-file';
import { previewFragment, previewVertex } from 'src/editor/shader-graph/preview/graph-preview-source';
import { ShaderGraphDocumentFile } from 'src/editor/shader-graph/document/shader-graph-document-file';

const WAVE = '2b2c3d4e-0000-4000-8000-000000000001';
const TWO = '2b2c3d4e-0000-4000-8000-000000000002';
const link = (id: string, from: string, fromPort: string, to: string, toPort: string): GraphLink =>
  ({ id, from: { node: from, port: fromPort }, to: { node: to, port: toPort } });
const node = (id: string, type: string, values: GraphNode['values'] = {}, y = 0): GraphNode => ({ id, type, x: 0, y, values });

/** sin(Along × Scale + Time): Along defaults to the uv's x (a link), Scale to 3; gives the wave and its double. */
function wave(): ShaderGraph {
  return {
    nodes: [
      node('scale', SUBGRAPH_INPUT, { name: 'Scale', size: '1', default: [3] }, 100),
      node('along', SUBGRAPH_INPUT, { name: 'Along', size: '1' }, 0),
      node('uv', 'input.uv'), node('split', 'vector.split'), node('time', 'input.time'),
      node('k', 'math.multiply'), node('t', 'math.add'), node('sin', 'math.sine'),
      node('height', 'property.float', { name: 'Height', value: [0.5] }), node('lift', 'math.multiply'),
      node('wave', SUBGRAPH_OUTPUT, { name: 'Wave', size: '1' }, 0),
      node('twice', SUBGRAPH_OUTPUT, { name: 'Lifted', size: '3' }, 50),
    ],
    links: [
      link('a', 'uv', 'out', 'split', 'in'), link('b', 'split', 'x', 'along', 'default'),
      link('c', 'along', 'out', 'k', 'a'), link('d', 'scale', 'out', 'k', 'b'),
      link('e', 'k', 'out', 't', 'a'), link('f', 'time', 'out', 't', 'b'), link('g', 't', 'out', 'sin', 'x'),
      link('h', 'sin', 'out', 'wave', 'value'), link('i', 'sin', 'out', 'lift', 'a'), link('j', 'height', 'out', 'lift', 'b'),
      link('k2', 'lift', 'out', 'twice', 'value'),
    ],
  };
}

function useWave(extra: Partial<ShaderGraph> = {}): ShaderGraph {
  return {
    nodes: [node('out', OUTPUT_NODE.type, { mode: 'lit' }), node('w', userNodeType(WAVE), { scale: [5] }), ...(extra.nodes ?? [])],
    links: [link('l1', 'w', 'wave', 'out', 'alpha'), link('l2', 'w', 'twice', 'out', 'vertex_offset'), ...(extra.links ?? [])],
  };
}

describe('Subgraphs', () => {
  beforeEach(() => NodeRegistry.putUserNode(userNodeDef(WAVE, UserNodeFile.subgraph('Wave', 'A wave.', wave()))));
  afterEach(() => NodeRegistry.setUserNodes([]));

  it('have a port per Input and Output, top to bottom, with their names, types and defaults', () => {
    const ports = subgraphPorts(wave());
    expect(ports.inputs.map((p) => [p.id, p.label, p.type])).toEqual([['along', 'Along', 'float'], ['scale', 'Scale', 'float']]);
    expect(ports.inputs[0]!.implicit).toBeDefined();
    expect(ports.inputs[1]!.default).toEqual([3]);
    expect(ports.outputs.map((p) => [p.id, p.label, p.type])).toEqual([['wave', 'Wave', 'float'], ['twice', 'Lifted', 'vec3']]);
  });

  it('compile inline where they are used: the given value, the default link, their properties', () => {
    const { compiled, problems } = compileShaderGraph(useWave());
    expect(problems).toEqual([]);
    expect(compiled!.body).toContain('i.uv');
    expect(compiled!.body).toContain('5.0');
    expect(compiled!.body).toContain('sin(');
    expect(compiled!.properties.map((p) => p.name)).toEqual(['Height']);
    expect(compiled!.vertex!.body).toContain('p_height');
  });

  it('take what is linked to an input instead of its default', () => {
    const graph = useWave({ nodes: [node('c', 'constant.float', { value: [0.25] })], links: [link('l3', 'c', 'out', 'w', 'along')] });
    const { compiled, problems } = compileShaderGraph(graph);
    expect(problems).toEqual([]);
    expect(compiled!.body).not.toContain('i.uv');
  });

  it('pass on what their nodes need: the scene, the lights, the pixel', () => {
    const glass: ShaderGraph = {
      nodes: [node('c', 'scene.scene_color'), node('o', SUBGRAPH_OUTPUT, { size: '3' })],
      links: [link('a', 'c', 'color', 'o', 'value')],
    };
    NodeRegistry.putUserNode(userNodeDef(TWO, UserNodeFile.subgraph('Glass', '', glass)));
    const graph: ShaderGraph = { nodes: [node('out', OUTPUT_NODE.type), node('g', userNodeType(TWO))], links: [link('l', 'g', 'o', 'out', 'emissive')] };
    expect(compileShaderGraph(graph).compiled!.readsScene).toBe(true);
    graph.links = [link('l', 'g', 'o', 'out', 'vertex_offset')];
    expect(compileShaderGraph(graph).problems.map((p) => p.code)).toContain('pixel_only');
  });

  it('may hold other subgraphs, but not themselves', () => {
    const outer: ShaderGraph = {
      nodes: [node('w', userNodeType(WAVE)), node('o', SUBGRAPH_OUTPUT)],
      links: [link('a', 'w', 'wave', 'o', 'value')],
    };
    NodeRegistry.putUserNode(userNodeDef(TWO, UserNodeFile.subgraph('Outer', '', outer)));
    const graph: ShaderGraph = { nodes: [node('out', OUTPUT_NODE.type), node('g', userNodeType(TWO))], links: [link('l', 'g', 'o', 'out', 'alpha')] };
    expect(compileShaderGraph(graph).problems).toEqual([]);
    const self: ShaderGraph = { nodes: [node('me', userNodeType(TWO)), node('o', SUBGRAPH_OUTPUT)], links: [link('a', 'me', 'o', 'o', 'value')] };
    NodeRegistry.putUserNode(userNodeDef(TWO, UserNodeFile.subgraph('Self', '', self)));
    expect(compileShaderGraph(graph).problems.map((p) => p.code)).toEqual(['subgraph_in_itself']);
  });

  it('report a broken subgraph on the node that uses it', () => {
    const broken = wave();
    broken.nodes.push(node('ghost', 'math.nothing'));
    broken.links.push(link('z', 'ghost', 'out', 'k', 'b'));
    broken.links = broken.links.filter((l) => l.id !== 'd');
    NodeRegistry.putUserNode(userNodeDef(WAVE, UserNodeFile.subgraph('Wave', '', broken)));
    expect(compileShaderGraph(useWave()).problems).toEqual([{ nodeId: 'w', code: 'subgraph_invalid' }]);
  });

  it('compile alone for their own preview, and need an output', () => {
    const alone = compileSubgraph(wave());
    expect(alone.problems).toEqual([]);
    expect(alone.compiled!.mode).toBe('unlit');
    expect(compileSubgraph({ nodes: [node('a', SUBGRAPH_INPUT)], links: [] }).problems.map((p) => p.code)).toEqual(['subgraph_no_outputs']);
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return;
    const shader = (type: number, source: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      expect(gl.getShaderInfoLog(s) || '').toBe('');
      return s;
    };
    const program = gl.createProgram()!;
    const used = compileShaderGraph(useWave()).compiled!;
    gl.attachShader(program, shader(gl.VERTEX_SHADER, previewVertex(used)));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, previewFragment(used)));
    gl.linkProgram(program);
    expect(gl.getProgramParameter(program, gl.LINK_STATUS)).toBe(true);
  });

  it('are kept in .shadernode files with their graph, read back the same', () => {
    const file = UserNodeFile.subgraph('Wave', 'A wave.', wave());
    const read = UserNodeFile.read(UserNodeFile.write(file));
    expect(read.graph).toEqual(ShaderGraphDocumentFile.from(wave()));
    expect(read.outputs.map((p) => p.name)).toEqual(['Wave', 'Lifted']);
    expect(UserNodeFile.starterSubgraph('New').graph!.nodes.length).toBe(3);
    expect(compileSubgraph(UserNodeFile.starterSubgraph('New').graph!).problems).toEqual([]);
  });
});
