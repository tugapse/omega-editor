/**
 * Reads and writes `.shadergraph` documents (format "omega.shadergraph").
 * What is read is checked: unknown nodes are kept (a newer editor's), but
 * links to nodes or ports that are not there, and second links into one
 * input, are dropped.
 */
import { EditorDocuments } from '@editor/assets/documents/editor-document';
import { AssetKinds } from '@editor/assets/explorer/asset-kinds';
import { GraphGroup, GraphLink, GraphNode, NodeValue, ShaderGraph } from '../model/graph-types';
import { cleanTitle } from '../model/graph-groups';
import { GRADIENT_MAX_STOPS, GRADIENT_STRIDE } from '@editor/shared/gradient-field/gradient';
import { NodeRegistry } from '../nodes/node-registry';
import { currentNodeType } from '../user-nodes/user-node';

/** The most numbers a value holds: a gradient's stops (8 of 5). */
const MAX_NUMBERS = GRADIENT_STRIDE * GRADIENT_MAX_STOPS;

const FORMAT = AssetKinds.ofType('shadergraph').document!;

export class ShaderGraphDocumentFile {
  /**
   * The document's JSON text.
   * @param graph The graph.
   */
  static write(graph: ShaderGraph): string {
    return EditorDocuments.write(FORMAT, graph);
  }

  /**
   * A graph from a document's text.
   * @param text The JSON text.
   * @throws DocumentError when it is not a shader graph this editor reads.
   */
  static read(text: string): ShaderGraph {
    return ShaderGraphDocumentFile.from(EditorDocuments.read<unknown>(text, FORMAT).data);
  }

  /**
   * A graph from untrusted data, every field checked.
   * @param raw Parsed JSON.
   */
  static from(raw: any): ShaderGraph {
    const nodes: GraphNode[] = [];
    const ids = new Set<string>();
    for (const n of Array.isArray(raw?.nodes) ? raw.nodes : []) {
      if (typeof n?.id !== 'string' || !n.id || ids.has(n.id) || typeof n.type !== 'string') continue;
      ids.add(n.id);
      nodes.push({
        id: n.id,
        type: currentNodeType(n.type),
        x: Number.isFinite(n.x) ? n.x : 0,
        y: Number.isFinite(n.y) ? n.y : 0,
        values: ShaderGraphDocumentFile.values(n.values),
      });
    }
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const links: GraphLink[] = [];
    const taken = new Set<string>();
    const linkIds = new Set<string>();
    for (const l of Array.isArray(raw?.links) ? raw.links : []) {
      const from = byId.get(l?.from?.node), to = byId.get(l?.to?.node);
      if (!from || !to || typeof l.id !== 'string' || linkIds.has(l.id)) continue;
      if (!ShaderGraphDocumentFile.hasPort(from, 'outputs', l.from.port) || !ShaderGraphDocumentFile.hasPort(to, 'inputs', l.to.port)) continue;
      const input = `${to.id}:${l.to.port}`;
      if (taken.has(input)) continue;
      taken.add(input);
      linkIds.add(l.id);
      links.push({ id: l.id, from: { node: from.id, port: l.from.port }, to: { node: to.id, port: l.to.port } });
    }
    const groups = ShaderGraphDocumentFile.groups(raw?.groups, byId);
    return groups.length ? { nodes, links, groups } : { nodes, links };
  }

  /** Groups of nodes that are there; a node only in the first group that names it. */
  private static groups(raw: unknown, byId: ReadonlyMap<string, GraphNode>): GraphGroup[] {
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

  /** A node of an unknown kind keeps its links: a newer editor knows its ports. */
  private static hasPort(node: GraphNode, side: 'inputs' | 'outputs', port: unknown): boolean {
    if (typeof port !== 'string') return false;
    const def = NodeRegistry.get(node.type);
    return !def || def[side].some((p) => p.id === port);
  }

  private static values(raw: unknown): Record<string, NodeValue> {
    const values: Record<string, NodeValue> = {};
    if (!raw || typeof raw !== 'object') return values;
    for (const [key, value] of Object.entries(raw)) {
      if (typeof value === 'string') values[key] = value;
      else if (Array.isArray(value) && value.length <= MAX_NUMBERS && value.every((v) => Number.isFinite(v))) values[key] = value as number[];
    }
    return values;
  }

  /** The name of the compiled file beside a graph: "Water.shadergraph" → "Water.shader.json". */
  static compiledName(graphName: string): string {
    return graphName.replace(/\.shadergraph$/i, '') + '.shader.json';
  }
}
