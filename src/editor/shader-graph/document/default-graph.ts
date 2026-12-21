import { ShaderGraph } from '../model/graph-types';

/** A new graph: a colour property into the output's base colour. */
export function defaultShaderGraph(): ShaderGraph {
  return {
    nodes: [
      { id: 'color', type: 'property.color', x: -320, y: 0, values: { name: 'Color', value: [0.8, 0.8, 0.8, 1] } },
      { id: 'output', type: 'output.surface', x: 0, y: 0, values: { mode: 'lit' } },
    ],
    links: [{ id: 'l1', from: { node: 'color', port: 'out' }, to: { node: 'output', port: 'base_color' } }],
  };
}
