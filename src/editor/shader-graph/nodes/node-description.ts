/** @fileoverview Where a kind of node's description is: what it does, shown when it is selected or picked. */
import { NodeDef } from './node-definition';

/**
 * The catalog key of a node's description: its label's key with `info.` for `node.`
 * (`node.math_sine` → `info.math_sine`).
 */
export function descriptionKey(def: Pick<NodeDef, 'labelKey'>): string {
  return def.labelKey.replace(/^node\./, 'info.');
}
