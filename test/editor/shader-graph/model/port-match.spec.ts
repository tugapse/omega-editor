import { addNodeAndConnect } from 'src/editor/shader-graph/model/graph-edits';
import { ShaderGraph } from 'src/editor/shader-graph/model/graph-types';
import { PendingWire, incompatibleNodeTypes, matchingPort } from 'src/editor/shader-graph/model/port-match';
import { NodeRegistry } from 'src/editor/shader-graph/nodes/node-registry';

describe('port-match & addNodeAndConnect', () => {
  it('picks the first compatible input when dropping a wire from an output', () => {
    const mul = NodeRegistry.get('math.multiply')!;
    const wire: PendingWire = { side: 'out', ref: { node: 'n1', port: 'out' }, type: 'vec4' };
    expect(matchingPort(mul, wire)).toBe('a');
  });

  it('picks the first compatible output when dropping a wire from an input', () => {
    const noise = NodeRegistry.get('effect.noise')!;
    const wire: PendingWire = { side: 'in', ref: { node: 'n1', port: 'a' }, type: 'float' };
    expect(matchingPort(noise, wire)).toBe('out');
  });

  it('only matches texture ports for a texture wire', () => {
    const mul = NodeRegistry.get('math.multiply')!;
    const sample = NodeRegistry.get('texture.sample')!;
    const wire: PendingWire = { side: 'out', ref: { node: 'n1', port: 'out' }, type: 'texture' };
    expect(matchingPort(mul, wire)).toBeNull();
    expect(matchingPort(sample, wire)).toBe('texture');
    const blocked = incompatibleNodeTypes([mul, sample], wire);
    expect(blocked.has('math.multiply')).toBeTrue();
    expect(blocked.has('texture.sample')).toBeFalse();
  });

  it('adds a node and connects an output wire in one edit', () => {
    const graph: ShaderGraph = {
      nodes: [{ id: 'n1', type: 'effect.noise', x: 0, y: 0, values: {} }],
      links: [],
    };
    const wire: PendingWire = { side: 'out', ref: { node: 'n1', port: 'out' }, type: 'float' };
    const done = addNodeAndConnect(graph, 'math.add', 240, 20, wire, new Map([['n1:out', 'float']]));
    expect(done).not.toBeNull();
    expect(done!.graph.nodes.length).toBe(2);
    expect(done!.graph.links.length).toBe(1);
    expect(done!.graph.links[0]!.from).toEqual({ node: 'n1', port: 'out' });
    expect(done!.graph.links[0]!.to).toEqual({ node: done!.id, port: 'a' });
  });

  it('adds a node and connects an input wire in one edit', () => {
    const graph: ShaderGraph = {
      nodes: [{ id: 'n1', type: 'math.add', x: 300, y: 0, values: {} }],
      links: [],
    };
    const wire: PendingWire = { side: 'in', ref: { node: 'n1', port: 'b' }, type: 'float' };
    const done = addNodeAndConnect(graph, 'effect.noise', 40, 0, wire, new Map());
    expect(done).not.toBeNull();
    expect(done!.graph.links.length).toBe(1);
    expect(done!.graph.links[0]!.from).toEqual({ node: done!.id, port: 'out' });
    expect(done!.graph.links[0]!.to).toEqual({ node: 'n1', port: 'b' });
  });
});
