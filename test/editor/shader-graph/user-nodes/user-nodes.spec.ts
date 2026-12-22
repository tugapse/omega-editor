import { compileShaderGraph } from 'src/editor/shader-graph/compiler/graph-compiler';
import { NodeRegistry } from 'src/editor/shader-graph/nodes/node-registry';
import { OUTPUT_NODE } from 'src/editor/shader-graph/nodes/output-node';
import { ShaderGraph } from 'src/editor/shader-graph/model/graph-types';
import { UserNode, userFunction, userNodeDef, userNodeProblems, userNodeType } from 'src/editor/shader-graph/user-nodes/user-node';
import { UserNodeFile } from 'src/editor/shader-graph/user-nodes/user-node-file';
import { ShaderGraphDocumentFile } from 'src/editor/shader-graph/document/shader-graph-document-file';
import { bodyStart, parseGlslLog, tryUserNode } from 'src/editor/shader-graph/user-nodes/user-node-check';

const ID = '1b2c3d4e-0000-4000-8000-000000000001';

function hexNode(): UserNode {
  return {
    name: 'Dots',
    description: 'Round dots.',
    inputs: [
      { id: 'uv', name: 'UV', type: 'vec2', implicit: 'uv' },
      { id: 'scale', name: 'Scale', type: 'float', default: [8] },
    ],
    outputs: [{ id: 'result', name: 'Result', type: 'float' }, { id: 'cell', name: 'Cell', type: 'vec2' }],
    glsl: 'cell = floor(uv * scale);\nresult = step(length(fract(uv * scale) - 0.5), 0.3);',
  };
}

describe('user shader nodes', () => {
  afterEach(() => NodeRegistry.setUserNodes([]));

  it('find names that are not GLSL, taken twice, reserved, and outputs that are textures', () => {
    const node = hexNode();
    expect(userNodeProblems(node)).toEqual([]);
    node.inputs.push({ id: '2x', name: '', type: 'float' }, { id: 'scale', name: '', type: 'float' }, { id: 'float', name: '', type: 'float' });
    node.outputs.push({ id: 'pic', name: '', type: 'texture' });
    node.name = ' ';
    expect(userNodeProblems(node).map((p) => p.code)).toEqual(['no_name', 'bad_id', 'duplicate_id', 'reserved_id', 'texture_output']);
  });

  it('write a function with the outputs as out parameters', () => {
    expect(userFunction('fn', hexNode())).toContain('void fn(vec2 uv, float scale, out float result, out vec2 cell) {');
  });

  it('read back what they write, and drop what does not fit', () => {
    expect(UserNodeFile.read(UserNodeFile.write(hexNode()))).toEqual(hexNode());
    const odd = UserNodeFile.from({ name: 5, inputs: [{ id: 'a', type: 'mat9', default: [1, 'x'], implicit: 'nowhere' }, { nope: 1 }], outputs: 'x' });
    expect(odd).toEqual({ name: '', description: '', inputs: [{ id: 'a', name: '', type: 'float' }], outputs: [], glsl: '' });
  });

  it('compile in a graph once the registry knows them, twice used and declared once', () => {
    NodeRegistry.putUserNode(userNodeDef(ID, hexNode()));
    const graph: ShaderGraph = {
      nodes: [
        { id: 'out', type: OUTPUT_NODE.type, x: 0, y: 0, values: {} },
        { id: 'a', type: userNodeType(ID), x: 0, y: 0, values: {} },
        { id: 'b', type: userNodeType(ID), x: 0, y: 0, values: { scale: [3] } },
      ],
      links: [
        { id: 'l1', from: { node: 'a', port: 'result' }, to: { node: 'out', port: 'base_color' } },
        { id: 'l2', from: { node: 'b', port: 'result' }, to: { node: 'out', port: 'alpha' } },
      ],
    };
    const result = compileShaderGraph(graph);
    expect(result.problems).toEqual([]);
    expect(result.compiled!.declarations.split('void sgUser_').length - 1).toBe(1);
    expect(result.compiled!.body).toContain('i.uv, 3.0');
    expect(NodeRegistry.inCategory('user').map((d) => d.label)).toEqual(['Dots']);
  });

  it('make the compiled graph ask for the scene behind only when a node reads it', () => {
    const graph = (type: string, port: string): ShaderGraph => ({
      nodes: [
        { id: 'out', type: OUTPUT_NODE.type, x: 0, y: 0, values: {} },
        { id: 'n', type, x: 0, y: 0, values: {} },
      ],
      links: [{ id: 'l', from: { node: 'n', port }, to: { node: 'out', port: 'base_color' } }],
    });
    expect(compileShaderGraph(graph('scene.scene_color', 'color')).compiled!.readsScene).toBe(true);
    expect(compileShaderGraph(graph('scene.depth_fade', 'fade')).compiled!.readsScene).toBe(true);
    expect('readsScene' in compileShaderGraph(graph('scene.camera', 'distance')).compiled!).toBe(false);
    const glass = { ...hexNode(), glsl: 'cell = uv;\nresult = graphSceneColor(graphSceneUv()).r;' };
    NodeRegistry.putUserNode(userNodeDef(ID, glass));
    expect(compileShaderGraph(graph(userNodeType(ID), 'result')).compiled!.readsScene).toBe(true);
  });

  it('put GLSL errors on the lines of the body', () => {
    const log = 'ERROR: 0:42: \'nope\' : undeclared identifier\nERROR: 0:7: \'x\' : syntax error\nERROR: 2 compilation errors.  No code generated.';
    expect(parseGlslLog(log, 40, 3)).toEqual([
      { line: 2, text: '\'nope\' : undeclared identifier' },
      { line: 0, text: '\'x\' : syntax error' },
    ]);
    expect(bodyStart('a\n// user node body: fn\nb', 'fn')).toBe(2);
  });

  it('compile with WebGL, and name the line of a mistake', () => {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return pending('No WebGL 2 here.');
    const good = tryUserNode(gl, ID, hexNode(), 'cell');
    expect(good.errors).toEqual([]);
    expect(good.compiled).not.toBeNull();
    const bad = { ...hexNode(), glsl: 'cell = vec2(0.0);\nresult = nope * 2.0;' };
    const trial = tryUserNode(gl, ID, bad, 'result');
    expect(trial.compiled).toBeNull();
    expect(trial.errors[0]?.line).toBe(2);
  });

  it('are kept as asset references, so a copied project finds its own copy of the file', () => {
    const copy = '7a7a7a7a-1111-4222-8333-444444444444';
    NodeRegistry.putUserNode(userNodeDef(copy, hexNode()));
    const graph: ShaderGraph = {
      nodes: [{ id: 'out', type: OUTPUT_NODE.type, x: 0, y: 0, values: {} }, { id: 'a', type: userNodeType(ID), x: 0, y: 0, values: {} }],
      links: [{ id: 'l', from: { node: 'a', port: 'result' }, to: { node: 'out', port: 'alpha' } }],
    };
    expect(userNodeType(ID)).toBe(`user.asset://${ID}`);
    // What the server does to every asset:// reference when it copies a project.
    const text = ShaderGraphDocumentFile.write(graph).replace(/asset:\/\/([0-9a-f-]{36})/g, (_, id: string) => `asset://${id === ID ? copy : id}`);
    const read = ShaderGraphDocumentFile.read(text);
    expect(read.nodes[1]!.type).toBe(userNodeType(copy));
    expect(read.links.length).toBe(1);
    expect(compileShaderGraph(read).problems).toEqual([]);
  });

  it('read the old "user.<id>" types as asset references', () => {
    const old = { nodes: [{ id: 'a', type: `user.${ID}`, x: 0, y: 0, values: {} }, { id: 'b', type: 'user.not-an-id', x: 0, y: 0, values: {} }], links: [] };
    expect(ShaderGraphDocumentFile.from(old).nodes.map((n) => n.type)).toEqual([userNodeType(ID), 'user.not-an-id']);
  });
});
