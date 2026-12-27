/**
 * @fileoverview Reads and writes `.vscript` documents (format "omega.vscript" v1).
 */
import { EditorDocuments } from '@editor/assets/documents/editor-document';
import { AssetKinds } from '@editor/assets/explorer/asset-kinds';
import { cleanTitle } from '../../node-graph/model/graph-groups';
import {
  GraphGroup, GraphLink, ScriptVariable, VisualScriptGraph, VsDataType, VsNode, VsValue,
  defaultValueFor,
} from '../model/vs-types';

const VALID_VAR_TYPES = new Set<ScriptVariable['type']>(['boolean', 'number', 'string', 'vec2', 'vec3', 'color', 'entity']);

export class VisualScriptDocumentFile {
  private static format() {
    return AssetKinds.ofType('vscript').document!;
  }

  static write(graph: VisualScriptGraph): string {
    return EditorDocuments.write(VisualScriptDocumentFile.format(), graph);
  }

  static read(text: string): VisualScriptGraph {
    return VisualScriptDocumentFile.from(EditorDocuments.read<unknown>(text, VisualScriptDocumentFile.format()).data);
  }

  static from(raw: any): VisualScriptGraph {
    const variables = VisualScriptDocumentFile.variables(raw?.variables);
    const nodes: VsNode[] = [];
    const ids = new Set<string>();
    for (const n of Array.isArray(raw?.nodes) ? raw.nodes : []) {
      if (typeof n?.id !== 'string' || !n.id || ids.has(n.id) || typeof n.type !== 'string') continue;
      ids.add(n.id);
      nodes.push({
        id: n.id,
        type: n.type,
        x: Number.isFinite(n.x) ? n.x : 0,
        y: Number.isFinite(n.y) ? n.y : 0,
        values: VisualScriptDocumentFile.values(n.values),
      });
    }
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const links: GraphLink[] = [];
    const linkIds = new Set<string>();
    for (const l of Array.isArray(raw?.links) ? raw.links : []) {
      const from = byId.get(l?.from?.node), to = byId.get(l?.to?.node);
      if (!from || !to || typeof l.id !== 'string' || linkIds.has(l.id)) continue;
      if (typeof l.from.port !== 'string' || typeof l.to.port !== 'string') continue;
      linkIds.add(l.id);
      links.push({ id: l.id, from: { node: from.id, port: l.from.port }, to: { node: to.id, port: l.to.port } });
    }
    const groups = VisualScriptDocumentFile.groups(raw?.groups, byId);
    const className = typeof raw?.className === 'string' && raw.className.trim() ? raw.className.trim() : undefined;
    const menuPath = typeof raw?.menuPath === 'string' && raw.menuPath.trim() ? raw.menuPath.trim() : undefined;
    const description = typeof raw?.description === 'string' ? raw.description : undefined;
    return {
      ...(className ? { className } : {}),
      ...(menuPath ? { menuPath } : {}),
      ...(description !== undefined ? { description } : {}),
      variables,
      nodes,
      links,
      ...(groups.length ? { groups } : {}),
    };
  }

  private static variables(raw: unknown): ScriptVariable[] {
    const list: ScriptVariable[] = [];
    const ids = new Set<string>();
    for (const v of Array.isArray(raw) ? raw : []) {
      if (typeof v?.id !== 'string' || !v.id || ids.has(v.id)) continue;
      const type = VALID_VAR_TYPES.has(v.type) ? (v.type as ScriptVariable['type']) : 'number';
      ids.add(v.id);
      const range = v.range && typeof v.range === 'object' && Number.isFinite(v.range.min) && Number.isFinite(v.range.max)
        ? {
            min: Number(v.range.min),
            max: Number(v.range.max),
            ...(Number.isFinite(v.range.step) && Number(v.range.step) > 0 ? { step: Number(v.range.step) } : {}),
          }
        : undefined;
      const space = Number.isFinite(v.space) && Number(v.space) > 0 ? Number(v.space) : undefined;
      list.push({
        id: v.id,
        name: typeof v.name === 'string' && v.name.trim() ? v.name.trim() : 'value',
        type,
        exposed: v.exposed !== false,
        defaultValue: VisualScriptDocumentFile.cleanValue(v.defaultValue) ?? defaultValueFor(type),
        ...(typeof v.header === 'string' && v.header ? { header: v.header } : {}),
        ...(typeof v.tooltip === 'string' && v.tooltip ? { tooltip: v.tooltip } : {}),
        ...(range ? { range } : {}),
        ...(space ? { space } : {}),
        ...(v.readOnly === true ? { readOnly: true } : {}),
        ...(v.hidden === true ? { hidden: true } : {}),
      });
    }
    return list;
  }

  private static groups(raw: unknown, byId: ReadonlyMap<string, VsNode>): GraphGroup[] {
    const groups: GraphGroup[] = [];
    const ids = new Set<string>();
    const grouped = new Set<string>();
    for (const g of Array.isArray(raw) ? raw : []) {
      if (typeof g?.id !== 'string' || !g.id || ids.has(g.id) || !Array.isArray(g.nodes)) continue;
      const nodes = g.nodes.filter((id: unknown): id is string => typeof id === 'string' && byId.has(id) && !grouped.has(id));
      nodes.forEach((id: string) => grouped.add(id));
      if (!nodes.length) continue;
      ids.add(g.id);
      groups.push({ id: g.id, title: cleanTitle(typeof g.title === 'string' ? g.title : ''), nodes: [...new Set<string>(nodes)] });
    }
    return groups;
  }

  private static values(raw: unknown): Record<string, VsValue> {
    const out: Record<string, VsValue> = {};
    if (!raw || typeof raw !== 'object') return out;
    for (const [key, value] of Object.entries(raw)) {
      const cleaned = VisualScriptDocumentFile.cleanValue(value);
      if (cleaned !== undefined) out[key] = cleaned;
    }
    return out;
  }

  private static cleanValue(value: unknown): VsValue | undefined {
    if (typeof value === 'string' || typeof value === 'boolean') return value;
    if (Array.isArray(value) && value.length <= 4 && value.every((v) => typeof v === 'number' && Number.isFinite(v))) {
      return value as number[];
    }
    return undefined;
  }
}
