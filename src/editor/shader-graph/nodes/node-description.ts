/** @fileoverview Where a kind of node's description is: what it does, shown when it is selected or picked. */
import { NodeDef, PortDef } from './node-definition';
import { tr } from '../shader-graph.i18n';

/**
 * The catalog key of a node's description: its label's key with `info.` for `node.`
 * (`node.math_sine` → `info.math_sine`).
 */
export function descriptionKey(def: Pick<NodeDef, 'labelKey'>): string {
  return def.labelKey.replace(/^node\./, 'info.');
}

/** A node's name: the user's, or the catalog's. */
export function nodeLabel(def: Pick<NodeDef, 'labelKey' | 'label'>): string {
  return def.label ?? tr(def.labelKey);
}

/** A port's name: the user's, or the catalog's. */
export function portLabel(port: Pick<PortDef, 'labelKey' | 'label'>): string {
  return port.label ?? tr(port.labelKey);
}

/** What a node does: the user's words, or the catalog's. */
export function nodeDescription(def: Pick<NodeDef, 'labelKey' | 'description'>): string {
  return def.description ?? tr(descriptionKey(def));
}

/** Other words a node is searched by; '' for none. */
export function nodeKeywords(def: Pick<NodeDef, 'labelKey' | 'keywords'>): string {
  return def.keywords ? tr(def.labelKey.replace(/^node\./, 'keywords.')) : '';
}
