/**
 * @fileoverview Human-readable label and description helpers for Visual Script
 * nodes (`node.event_start` → `info.event_start`).
 */
import { tr } from '../visual-script.i18n';
import { VsNodeDef } from './vs-node-definition';

export function vsDescriptionKey(def: Pick<VsNodeDef, 'labelKey'>): string {
  return def.labelKey.replace(/^node\./, 'info.');
}

export function vsNodeLabel(def: Pick<VsNodeDef, 'labelKey' | 'label'>): string {
  return def.label ?? tr(def.labelKey);
}

export function vsNodeDescription(def: Pick<VsNodeDef, 'labelKey'>): string {
  return tr(vsDescriptionKey(def));
}
