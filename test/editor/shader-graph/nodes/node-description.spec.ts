import { BUILT_IN } from 'src/i18n/built-in';
import { descriptionKey } from 'src/editor/shader-graph/nodes/node-description';
import { NodeRegistry } from 'src/editor/shader-graph/nodes/node-registry';

describe('node descriptions', () => {
  it('takes the key from the label', () => {
    expect(descriptionKey({ labelKey: 'node.math_sine' })).toBe('info.math_sine');
  });

  it('every kind of node has one', () => {
    const missing = NodeRegistry.all()
      .map((def) => descriptionKey(def))
      .filter((key) => !BUILT_IN[`editor.shader_graph.${key}`]);
    expect(missing).toEqual([]);
  });
});
