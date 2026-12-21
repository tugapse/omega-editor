/**
 * @fileoverview The two nodes of a subgraph (a `.shadernode` made of a graph):
 * each Input becomes an input of the node that the subgraph makes, each Output
 * one of its outputs. Their ports follow their settings (name and size).
 */
import { GraphNode, PortType } from '../model/graph-types';
import { literal, typeOfSize } from '../model/port-types';
import { NodeDef, PortDef, SettingDef } from './node-definition';

export const SUBGRAPH_INPUT = 'subgraph.input';
export const SUBGRAPH_OUTPUT = 'subgraph.output';

const SIZES = ['1', '2', '3', '4'] as const;
const SIZE: SettingDef = {
  id: 'size',
  labelKey: 'setting.value_type',
  kind: 'select',
  default: '1',
  options: SIZES.map((value) => ({ value, labelKey: `option.value_type_${value}` })),
};
const NAME: SettingDef = { id: 'name', labelKey: 'setting.port_name', kind: 'text', default: '' };

/** The type of an Input or Output node, by its size setting. */
export function subgraphPortType(node: Pick<GraphNode, 'values'>): PortType {
  const size = Number(node.values['size'] ?? 1);
  return typeOfSize(SIZES.includes(String(size) as typeof SIZES[number]) ? size : 1);
}

/** The name an Input or Output node gives its port: its setting, or a stand-in. */
export function subgraphPortName(node: Pick<GraphNode, 'values'>, fallback: string): string {
  return String(node.values['name'] ?? '').trim() || fallback;
}

/**
 * A value the subgraph is given. Alone (in the subgraph's own preview) it is
 * its Default; in a graph, the value linked to the node's input, or Default
 * when nothing is (Default may be linked: to the UV, to the time...).
 */
const INPUT: NodeDef = {
  type: SUBGRAPH_INPUT,
  category: 'subgraph',
  labelKey: 'node.subgraph_input',
  inputs: [{ id: 'default', labelKey: 'port.default', type: 'float', default: [0] }],
  outputs: [{ id: 'out', labelKey: 'port.value', type: 'float' }],
  settings: [NAME, SIZE],
  specialize(node) {
    const type = subgraphPortType(node);
    const size = Number(node.values['size'] ?? 1) || 1;
    const name = subgraphPortName(node, '');
    const out: PortDef = { id: 'out', labelKey: 'port.value', type, ...(name ? { label: name } : {}) };
    return { ...this, specialize: undefined, inputs: [{ ...this.inputs[0]!, type, default: Array(size).fill(0) }], outputs: [out] };
  },
  emit: (ctx) => ({ out: ctx.input('default') }),
};

/** A value the subgraph gives back: an output of the node it makes. */
const OUTPUT: NodeDef = {
  type: SUBGRAPH_OUTPUT,
  category: 'subgraph',
  labelKey: 'node.subgraph_output',
  inputs: [{ id: 'value', labelKey: 'port.value', type: 'float', default: [0] }],
  outputs: [],
  settings: [NAME, SIZE],
  specialize(node) {
    const type = subgraphPortType(node);
    const size = Number(node.values['size'] ?? 1) || 1;
    const name = subgraphPortName(node, '');
    const port: PortDef = { id: 'value', labelKey: 'port.value', type, default: Array(size).fill(0), ...(name ? { label: name } : {}) };
    return { ...this, specialize: undefined, inputs: [port] };
  },
  emit: (ctx) => ({ value: ctx.input('value') }),
};

/** GLSL of an Output's value when nothing is linked to it. */
export function subgraphOutputDefault(node: GraphNode): string {
  const type = subgraphPortType(node);
  const own = node.values['value'];
  return literal(type, Array.isArray(own) ? own : []);
}

export const SUBGRAPH_NODES: readonly NodeDef[] = [INPUT, OUTPUT];
