import { compileShaderGraph } from 'src/editor/shader-graph/compiler/graph-compiler';
import { compilePreview, upstreamOf } from 'src/editor/shader-graph/compiler/preview-compiler';
import { GraphLink, GraphNode, ShaderGraph } from 'src/editor/shader-graph/model/graph-types';
import { OUTPUT_NODE } from 'src/editor/shader-graph/nodes/output-node';
import { PREVIEW_NODE } from 'src/editor/shader-graph/nodes/preview-node';
import { nodeHeight } from 'src/editor/shader-graph/canvas/node-layout';

const link = (id: string, from: string, fromPort: string, to: string, toPort: string): GraphLink =>
  ({ id, from: { node: from, port: fromPort }, to: { node: to, port: toPort } });
const node = (id: string, type: string, values: GraphNode['values'] = {}): GraphNode => ({ id, type, x: 0, y: 0, values });

/** uv → split.x → sine → preview → output, and the time into the output's alpha (not the preview's). */
function graph(mode = 'unlit'): ShaderGraph {
  return {
    nodes: [
      node('uv', 'input.uv'), node('split', 'vector.split'), node('sin', 'math.sine'), node('look', PREVIEW_NODE),
      node('time', 'input.time'), node('out', OUTPUT_NODE.type, { mode }),
    ],
    links: [
      link('a', 'uv', 'out', 'split', 'in'), link('b', 'split', 'x', 'sin', 'x'), link('c', 'sin', 'out', 'look', 'in'),
      link('d', 'look', 'out', 'out', 'base_color'), link('e', 'time', 'out', 'out', 'alpha'),
    ],
  };
}

describe('Preview node', () => {
  it('passes its value on unchanged', () => {
    const result = compileShaderGraph(graph());
    expect(result.problems).toEqual([]);
    expect(result.compiled!.body).toContain('sin(');
  });

  it('compiles only what feeds it, drawn as the colour', () => {
    expect([...upstreamOf(graph(), 'look')].sort()).toEqual(['sin', 'split', 'uv']);
    const compiled = compilePreview(graph(), 'look')!;
    expect(compiled).not.toBeNull();
    expect(compiled.mode).toBe('unlit');
    expect(compiled.body).toContain('sin(');
    expect(compiled.body).not.toMatch(/\bi\.time\b/);
  });

  it('shows nothing until a value is linked to it', () => {
    const g = graph();
    g.links = g.links.filter((l) => l.id !== 'c');
    expect(compilePreview(g, 'look')).toBeNull();
  });

  it('is lit when a node before it needs the lights', () => {
    const g = graph('lit');
    g.nodes.push(node('shadow', 'lighting.shadow'));
    g.links = g.links.map((l) => (l.id === 'c' ? link('c', 'shadow', 'shadow', 'look', 'in') : l));
    expect(compilePreview(g, 'look')!.mode).toBe('lit');
  });

  it('is taller with its picture, and folds it away', () => {
    const open = node('p', PREVIEW_NODE), folded = node('q', PREVIEW_NODE, { collapsed: 'on' });
    expect(nodeHeight(open)).toBeGreaterThan(nodeHeight(folded) + 100);
    expect(nodeHeight(folded)).toBe(nodeHeight(node('s', 'math.sine')));
  });
});
