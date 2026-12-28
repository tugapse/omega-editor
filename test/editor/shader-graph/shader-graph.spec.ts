import { parseCompiledShaderGraph } from 'omega-game-engine';
import { compileShaderGraph } from 'src/editor/shader-graph/compiler/graph-compiler';
import { orderFrom, wouldCycle } from 'src/editor/shader-graph/compiler/graph-order';
import { uniformName } from 'src/editor/shader-graph/compiler/graph-properties';
import { defaultShaderGraph } from 'src/editor/shader-graph/document/default-graph';
import { ShaderGraphDocumentFile } from 'src/editor/shader-graph/document/shader-graph-document-file';
import { GraphNode, ShaderGraph } from 'src/editor/shader-graph/model/graph-types';
import { castExpr, literal, isSampler } from 'src/editor/shader-graph/model/port-types';
import { addNode, connect, copyNodes, moveNodes, pasteClip, removeNodes } from 'src/editor/shader-graph/model/graph-edits';
import { GraphHistory } from 'src/editor/shader-graph/state/graph-history';
import { placeInside } from 'src/editor/shader-graph/palette/palette-place';
import { groupNodes, renameGroup, ungroup } from 'src/editor/shader-graph/model/graph-groups';
import { boxBetween, groupBox, nodesIn } from 'src/editor/shader-graph/canvas/node-layout';
import { gradientAt, gradientStops, gradientValues } from 'src/editor/shared/gradient-field/gradient';
import { NodeRegistry } from 'src/editor/shader-graph/nodes/node-registry';
import { PREVIEW_VERTEX, previewFragment } from 'src/editor/shader-graph/preview/graph-preview-source';

const node = (id: string, type: string, values: GraphNode['values'] = {}): GraphNode => ({ id, type, x: 0, y: 0, values });
const link = (from: string, fromPort: string, to: string, toPort: string) => ({ id: `${from}-${to}-${toPort}`, from: { node: from, port: fromPort }, to: { node: to, port: toPort } });

/** Every kind of node linked into one chain, so each one's GLSL is compiled. */
function everyNodeGraph(): ShaderGraph {
  const graph: ShaderGraph = { nodes: [node('out', 'output.surface'), node('tex', 'property.texture', { name: 'Tex', value: 'builtin://white' }), node('cube', 'property.cubemap', { name: 'Cube' })], links: [] };
  let previous: { node: string; port: string } | null = null;
  for (const def of NodeRegistry.all()) {
    // A vertex value cannot come after the nodes only pixels have: vertex-stage.spec.ts has it.
    if (def.category === 'output' || def.graphOnly) continue;
    const id = def.type.replace('.', '_');
    const values: GraphNode['values'] = def.category === 'property' ? { name: id } : {};
    graph.nodes.push(node(id, def.type, values));
    const textureIn = def.inputs.find((p) => p.type === 'texture');
    if (textureIn) graph.links.push(link('tex', 'out', id, textureIn.id));
    const cubemapIn = def.inputs.find((p) => p.type === 'cubemap');
    if (cubemapIn) graph.links.push(link('cube', 'out', id, cubemapIn.id));
    const numberIn = def.inputs.find((p) => !isSampler(p.type));
    if (previous && numberIn) graph.links.push(link(previous.node, previous.port, id, numberIn.id));
    const out = def.outputs.find((p) => !isSampler(p.type));
    if (out) previous = { node: id, port: out.id };
  }
  graph.links.push(link(previous!.node, previous!.port, 'out', 'base_color'));
  return graph;
}

describe('shader graph', () => {
  describe('port types', () => {
    it('casts between number types', () => {
      expect(castExpr('x', 'float', 'vec3')).toBe('vec3(x)');
      expect(castExpr('x', 'vec4', 'vec3')).toBe('(x).xyz');
      expect(castExpr('x', 'vec3', 'vec4')).toBe('vec4(x, 1.0)');
      expect(castExpr('x', 'vec2', 'vec3')).toBe('vec3(x, 0.0)');
      expect(castExpr('x', 'vec3', 'float')).toBe('(x).x');
    });

    it('writes GLSL literals', () => {
      expect(literal('float', [2])).toBe('2.0');
      expect(literal('vec3', [1, 0.5])).toBe('vec3(1.0, 0.5, 0.0)');
    });
  });

  describe('compiler', () => {
    it('compiles the default graph into a colour property', () => {
      const { compiled, problems } = compileShaderGraph(defaultShaderGraph());
      expect(problems).toEqual([]);
      expect(compiled!.mode).toBe('lit');
      expect(compiled!.declarations).toContain('uniform vec4 p_color;');
      expect(compiled!.body).toContain('o.baseColor = (p_color).xyz;');
      expect(compiled!.properties).toEqual([{ name: 'Color', uniform: 'p_color', type: 'color', default: [0.8, 0.8, 0.8, 1] }]);
      // What the engine reads back.
      expect(() => parseCompiledShaderGraph(JSON.parse(JSON.stringify(compiled)))).not.toThrow();
    });

    it('sets the output inputs typed on the node, and leaves the others to the material', () => {
      const graph: ShaderGraph = { nodes: [node('out', 'output.surface', { alpha_clip: [0.8] })], links: [] };
      const { compiled } = compileShaderGraph(graph);
      expect(compiled!.body).toContain('o.alphaClip = 0.8;');
      expect(compiled!.body).not.toContain('o.alpha =');
    });

    it('leaves out nodes the output does not reach', () => {
      const graph = defaultShaderGraph();
      graph.nodes.push(node('lost', 'effect.noise'));
      expect(compileShaderGraph(graph).compiled!.declarations).not.toContain('sgNoise');
    });

    it('makes dynamic ports as wide as their widest input', () => {
      const graph: ShaderGraph = {
        nodes: [node('out', 'output.surface'), node('uv', 'input.uv'), node('mul', 'math.multiply', { b: [2] })],
        links: [link('uv', 'out', 'mul', 'a'), link('mul', 'out', 'out', 'base_color')],
      };
      const result = compileShaderGraph(graph);
      expect(result.portTypes.get('mul:out')).toBe('vec2');
      expect(result.compiled!.body).toContain('(i.uv * vec2(2.0))');
      expect(result.compiled!.body).toContain('vec3(');
    });

    it('works a value out once when several nodes read it', () => {
      const graph: ShaderGraph = {
        nodes: [node('out', 'output.surface'), node('n', 'effect.noise'), node('add', 'math.add')],
        links: [link('n', 'out', 'add', 'a'), link('n', 'out', 'add', 'b'), link('add', 'out', 'out', 'roughness')],
      };
      const body = compileShaderGraph(graph).compiled!.body;
      expect(body.match(/sgNoise\(/g)!.length).toBe(1);
    });

    it('reports a graph without an output, a cycle, a texture not linked and properties without names', () => {
      expect(compileShaderGraph({ nodes: [], links: [] }).problems[0]!.code).toBe('no_output');
      const cycle: ShaderGraph = {
        nodes: [node('out', 'output.surface'), node('a', 'math.add'), node('b', 'math.add')],
        links: [link('a', 'out', 'b', 'a'), link('b', 'out', 'a', 'a'), link('b', 'out', 'out', 'alpha')],
      };
      expect(compileShaderGraph(cycle).problems.map((p) => p.code)).toContain('cycle');
      const noTexture: ShaderGraph = { nodes: [node('out', 'output.surface'), node('s', 'texture.sample')], links: [link('s', 'rgb', 'out', 'base_color')] };
      expect(compileShaderGraph(noTexture).problems).toEqual([{ nodeId: 's', code: 'texture_not_linked' }]);
      const unnamed: ShaderGraph = { nodes: [node('out', 'output.surface'), node('p', 'property.float')], links: [link('p', 'out', 'out', 'alpha')] };
      expect(compileShaderGraph(unnamed).problems[0]!.code).toBe('property_without_name');
    });

    it('shares one uniform between property nodes of a name, and refuses another type for it', () => {
      const graph: ShaderGraph = {
        nodes: [node('out', 'output.surface'), node('a', 'property.float', { name: 'Glow' }), node('b', 'property.float', { name: 'Glow' }), node('add', 'math.add')],
        links: [link('a', 'out', 'add', 'a'), link('b', 'out', 'add', 'b'), link('add', 'out', 'out', 'alpha')],
      };
      expect(compileShaderGraph(graph).compiled!.properties.length).toBe(1);
      graph.nodes[2] = node('b', 'property.vec3', { name: 'Glow' });
      expect(compileShaderGraph(graph).problems[0]!.code).toBe('property_conflict');
    });

    it('in unlit mode sets only the colour, emission and alpha', () => {
      const graph: ShaderGraph = {
        nodes: [node('out', 'output.surface', { mode: 'unlit' }), node('f', 'constant.float')],
        links: [link('f', 'out', 'out', 'roughness'), link('f', 'out', 'out', 'alpha')],
      };
      const compiled = compileShaderGraph(graph).compiled!;
      expect(compiled.mode).toBe('unlit');
      expect(compiled.body).toContain('o.alpha');
      expect(compiled.body).not.toContain('o.roughness');
    });

    it('names uniforms after their property, once each', () => {
      expect(uniformName('Tint Color!', new Set())).toBe('p_tint_color');
      expect(uniformName('Tint Color', new Set(['p_tint_color']))).toBe('p_tint_color_2');
    });

    it('finds the order and the links that would close a cycle', () => {
      const graph = defaultShaderGraph();
      expect(orderFrom(graph, 'output').order.map((n) => n.id)).toEqual(['color', 'output']);
      expect(wouldCycle(graph, 'output', 'color')).toBeTrue();
      expect(wouldCycle(graph, 'color', 'output')).toBeFalse();
    });
  });

  describe('document', () => {
    it('reads back what it writes', () => {
      const graph = defaultShaderGraph();
      expect(ShaderGraphDocumentFile.read(ShaderGraphDocumentFile.write(graph))).toEqual(graph);
    });

    it('drops broken links and a second link into one input', () => {
      const graph = ShaderGraphDocumentFile.from({
        nodes: [node('out', 'output.surface'), node('a', 'constant.float'), node('a', 'constant.float'), { id: 'x' }],
        links: [link('a', 'out', 'out', 'alpha'), link('a', 'out', 'out', 'alpha'), link('a', 'nope', 'out', 'ao'), link('a', 'out', 'ghost', 'x')],
      });
      expect(graph.nodes.map((n) => n.id)).toEqual(['out', 'a']);
      expect(graph.links.length).toBe(1);
    });

    it('names the compiled file beside the graph', () => {
      expect(ShaderGraphDocumentFile.compiledName('Water.shadergraph')).toBe('Water.shader.json');
    });
  });

  describe('GLSL', () => {
    const gl = document.createElement('canvas').getContext('webgl2');

    function compileError(fragment: string): string | null {
      const vs = gl!.createShader(gl!.VERTEX_SHADER)!, fs = gl!.createShader(gl!.FRAGMENT_SHADER)!;
      gl!.shaderSource(vs, PREVIEW_VERTEX);
      gl!.compileShader(vs);
      gl!.shaderSource(fs, fragment);
      gl!.compileShader(fs);
      const error = gl!.getShaderParameter(vs, gl!.COMPILE_STATUS) ? (gl!.getShaderParameter(fs, gl!.COMPILE_STATUS) ? null : gl!.getShaderInfoLog(fs)) : gl!.getShaderInfoLog(vs);
      gl!.deleteShader(vs);
      gl!.deleteShader(fs);
      return error;
    }

    it('every node compiles, in lit and unlit graphs', () => {
      if (!gl) return pending('No WebGL 2 here.');
      const graph = everyNodeGraph();
      for (const mode of ['lit', 'unlit']) {
        graph.nodes[0]!.values['mode'] = mode;
        const result = compileShaderGraph(graph);
        expect(result.problems).toEqual([]);
        expect(compileError(previewFragment(result.compiled!))).toBeNull();
      }
    });
  });
  describe('edits', () => {
    it('adds nodes, but never a second output', () => {
      const graph = defaultShaderGraph();
      expect(addNode(graph, 'math.add', 10, 20)!.graph.nodes.length).toBe(3);
      expect(addNode(graph, 'output.surface', 0, 0)).toBeNull();
    });

    it('keeps the output when nodes are removed, with their links', () => {
      const graph = removeNodes(defaultShaderGraph(), new Set(['color', 'output']));
      expect(graph.nodes.map((n) => n.id)).toEqual(['output']);
      expect(graph.links).toEqual([]);
    });

    it('links replace the input\'s link and refuse loops and textures into numbers', () => {
      let graph = addNode(defaultShaderGraph(), 'constant.color', 0, 0)!.graph;
      const types = compileShaderGraph(graph).portTypes;
      const done = connect(graph, { node: 'n1', port: 'out' }, { node: 'output', port: 'base_color' }, types);
      expect('graph' in done).toBeTrue();
      graph = (done as { graph: ShaderGraph }).graph;
      expect(graph.links.filter((l) => l.to.port === 'base_color').map((l) => l.from.node)).toEqual(['n1']);
      expect(connect(graph, { node: 'output', port: 'x' }, { node: 'n1', port: 'x' }, types)).toEqual({ refused: 'unknown' });
      const tex = addNode(graph, 'property.texture', 0, 0)!;
      expect(connect(tex.graph, { node: tex.id, port: 'out' }, { node: 'output', port: 'alpha' }, types)).toEqual({ refused: 'types' });
      const chain = addNode(addNode(graph, 'math.add', 0, 0)!.graph, 'math.add', 0, 0)!.graph;
      const ab = (connect(chain, { node: 'n2', port: 'out' }, { node: 'n3', port: 'a' }, types) as { graph: ShaderGraph }).graph;
      expect(connect(ab, { node: 'n3', port: 'out' }, { node: 'n2', port: 'a' }, types)).toEqual({ refused: 'cycle' });
    });

    it('moves and pastes nodes with new ids and their links', () => {
      const graph = moveNodes(defaultShaderGraph(), new Set(['color']), 10, 5);
      expect(graph.nodes[0]!.x).toBe(-310);
      const clip = copyNodes(graph, new Set(['color', 'output']));
      expect(clip.nodes.map((n) => n.id)).toEqual(['color']);
      const pasted = pasteClip(graph, clip, 40, 40);
      expect(pasted.ids).toEqual(['n1']);
      expect(pasted.graph.nodes.length).toBe(3);
    });
  });

  describe('history', () => {
    it('undoes and redoes, and merges quick steps of one key', () => {
      const h = new GraphHistory<number>();
      h.push(0, 'drag', 0);
      h.push(1, 'drag', 100);
      h.push(2, null, 200);
      expect(h.undo(3)).toBe(2);
      expect(h.undo(2)).toBe(0);
      expect(h.undo(0)).toBeNull();
      expect(h.redo(0)).toBe(2);
    });
  });
  describe('palette place', () => {
    const size = { width: 220, height: 340 };
    const area = { width: 800, height: 500 };
    it('stays where it was opened when it fits', () => {
      expect(placeInside({ x: 100, y: 50 }, size, area)).toEqual({ x: 100, y: 50 });
    });
    it('moves back inside past the right and bottom edges', () => {
      expect(placeInside({ x: 790, y: 490 }, size, area)).toEqual({ x: 574, y: 154 });
    });
    it('never passes the left and top edges', () => {
      expect(placeInside({ x: -40, y: -10 }, size, area)).toEqual({ x: 6, y: 6 });
      expect(placeInside({ x: 300, y: 300 }, size, { width: 100, height: 100 })).toEqual({ x: 6, y: 6 });
    });
  });
  describe('gradient', () => {
    const ramp = [1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 0.5, 1, 0, 0, 1];
    it('reads stops in order and writes them back', () => {
      const stops = gradientStops(ramp);
      expect(stops.map((s) => s.at)).toEqual([0, 0.5, 1]);
      expect(gradientStops(gradientValues(stops))).toEqual(stops);
      expect(gradientStops([]).length).toBe(2);
    });
    it('blends between stops, or steps', () => {
      const stops = gradientStops(ramp);
      expect(gradientAt(stops, 0.25)[0]).toBeCloseTo(0.5);
      expect(gradientAt(stops, 0.25, true)).toEqual([0, 0, 0, 1]);
      expect(gradientAt(stops, 1)).toEqual([1, 1, 1, 1]);
    });
    it('compiles to mixes between its stops', () => {
      let graph = addNode(defaultShaderGraph(), 'effect.gradient', 0, 0)!.graph;
      const types = compileShaderGraph(graph).portTypes;
      graph = (connect(graph, { node: 'n1', port: 'out' }, { node: 'output', port: 'base_color' }, types) as { graph: ShaderGraph }).graph;
      graph = { ...graph, nodes: graph.nodes.map((n) => (n.id === 'n1' ? { ...n, values: { stops: ramp } } : n)) };
      const { compiled, problems } = compileShaderGraph(graph);
      expect(problems).toEqual([]);
      expect(compiled!.body.match(/mix\(/g)?.length).toBe(2);
    });
  });
  describe('groups', () => {
    const three = (): ShaderGraph => {
      let g: ShaderGraph = { nodes: [], links: [] };
      g = addNode(g, 'math.add', 0, 0)!.graph;
      g = addNode(g, 'math.add', 300, 0)!.graph;
      g = addNode(g, 'math.add', 600, 400)!.graph;
      return g;
    };

    it('groups nodes, a node in one group only, and drops groups left empty', () => {
      let g = groupNodes(three(), new Set(['n1', 'n2']), '  Noise   part ')!.graph;
      expect(g.groups).toEqual([{ id: 'g1', title: 'Noise part', nodes: ['n1', 'n2'] }]);
      g = groupNodes(g, new Set(['n2', 'n3', 'nope']), 'Other')!.graph;
      expect(g.groups!.map((x) => x.nodes)).toEqual([['n1'], ['n2', 'n3']]);
      g = removeNodes(g, new Set(['n1']));
      expect(g.groups!.map((x) => x.id)).toEqual(['g2']);
      expect(groupNodes(g, new Set(['nope']), 'x')).toBeNull();
    });

    it('renames and ungroups without touching the nodes', () => {
      const before = groupNodes(three(), new Set(['n1']), 'A')!.graph;
      expect(renameGroup(before, 'g1', 'B').groups![0]!.title).toBe('B');
      const after = ungroup(before, 'g1');
      expect(after.groups).toBeUndefined();
      expect(after.nodes).toEqual(before.nodes);
    });

    it('frames its nodes, and follows them', () => {
      let g = groupNodes(three(), new Set(['n1', 'n2']), 'A')!.graph;
      const box = groupBox(g, g.groups![0]!)!;
      expect(box.x).toBeLessThan(0);
      expect(box.x + box.width).toBeGreaterThan(300 + 190);
      g = moveNodes(g, new Set(['n1', 'n2']), 50, 20);
      expect(groupBox(g, g.groups![0]!)!.x).toBe(box.x + 50);
    });

    it('is copied with all its nodes, and read back from the file', () => {
      const g = groupNodes(three(), new Set(['n1', 'n2']), 'A')!.graph;
      expect(copyNodes(g, new Set(['n1'])).groups).toEqual([]);
      const pasted = pasteClip(g, copyNodes(g, new Set(['n1', 'n2'])), 40, 40);
      expect(pasted.graph.groups!.map((x) => [x.id, x.nodes])).toEqual([['g1', ['n1', 'n2']], ['g2', pasted.ids]]);
      expect(ShaderGraphDocumentFile.read(ShaderGraphDocumentFile.write(g))).toEqual(g);
      const read = ShaderGraphDocumentFile.from({ ...g, groups: [{ id: 'g1', title: 5, nodes: ['n1', 'zz'] }, { id: 'g2', title: 'B', nodes: ['n1'] }] });
      expect(read.groups).toEqual([{ id: 'g1', title: '', nodes: ['n1'] }]);
    });

    it('selects the nodes a box touches, drawn either way', () => {
      const g = three();
      expect(nodesIn(g, boxBetween({ x: 350, y: 10 }, { x: -10, y: -10 })).sort()).toEqual(['n1', 'n2']);
      expect(nodesIn(g, boxBetween({ x: 700, y: 390 }, { x: 650, y: 420 }))).toEqual(['n3']);
    });
  });
});
