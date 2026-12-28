/** @fileoverview A dot a link goes through, to lead it around other nodes. */
import { GraphNode } from '../model/graph-types';
import { NodeDef } from './node-definition';

const REROUTE = 'utility.reroute';

export const REROUTE_NODES: readonly NodeDef[] = [{
  type: REROUTE,
  category: 'utility',
  labelKey: 'node.reroute',
  keywords: true,
  inputs: [{ id: 'in', labelKey: 'port.value', type: 'dynamic', default: [0] }],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'dynamic' }],
  emit: (ctx) => ({ out: ctx.input('in') }),
}];

/** Whether a node is drawn small, without a header or names. */
export function isReroute(node: Pick<GraphNode, 'type'>): boolean {
  return node.type === REROUTE;
}
