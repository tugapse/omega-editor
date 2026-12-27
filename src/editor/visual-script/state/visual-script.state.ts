import { Injectable, computed, signal } from '@angular/core';
import {
  Box, HEADER_HEIGHT, NODE_PADDING, NODE_WIDTH, Place, ROW_HEIGHT,
  graphBoundsOf, groupBoxOf, linkPath, nodesInBox,
} from '../../node-graph/canvas/geometry';
import { CanvasGroupView, CanvasLinkView, GraphCanvasHost } from '../../node-graph/canvas/graph-canvas-host';
import { CanvasNodeView, PortView } from '../../node-graph/canvas/graph-node-view';
import { PaletteEntry } from '../../node-graph/canvas/node-palette';
import { groupNodes, renameGroup, ungroup } from '../../node-graph/model/graph-groups';
import { GraphHistory } from '../../node-graph/model/graph-history';
import { compileVisualScript } from '../compiler/vs-compiler';
import {
  addVsNode, addVsVariable, connectVsPorts, copyVsNodes, disconnectVsInput, disconnectVsOutput,
  moveVsNodes, pasteVsClip, removeVsNodes, removeVsVariable, setVsNodeValue, updateVsVariable,
} from '../model/vs-edits';
import {
  PortRef, ScriptVariable, VS_CATEGORY_COLORS, VS_PORT_COLORS, VisualScriptGraph, VsClip, VsDataType,
  VsNode, VsValue, formatVsValue, isExecType,
} from '../model/vs-types';
import { vsNodeDescription, vsNodeLabel } from '../nodes/vs-node-description';
import { VsNodeDef } from '../nodes/vs-node-definition';
import { VS_NODE_CATEGORIES, VsNodeRegistry } from '../nodes/vs-node-registry';
import { tr } from '../visual-script.i18n';

let clipboard: VsClip | null = null;

/**
 * State for one open Visual Script window: graph, selection, undo/redo, live
 * TypeScript compilation, and `GraphCanvasHost` view models.
 */
@Injectable()
export class VisualScriptState implements GraphCanvasHost {
  readonly graph = signal<VisualScriptGraph>({ variables: [], nodes: [], links: [] });
  readonly fallbackClassName = signal('VisualScript');
  readonly selection = signal<ReadonlySet<string>>(new Set());
  readonly dirty = signal(false);
  private readonly version = signal(0);

  readonly result = computed(() => compileVisualScript(this.graph(), this.fallbackClassName()));
  readonly canUndo = computed(() => (this.version(), this.history.canUndo));
  readonly canRedo = computed(() => (this.version(), this.history.canRedo));
  readonly selectedNode = computed(() => {
    const ids = [...this.selection()];
    return ids.length === 1 ? this.graph().nodes.find((n) => n.id === ids[0]) ?? null : null;
  });

  readonly rawLinks = computed(() => this.graph().links);

  readonly nodes = computed<readonly CanvasNodeView[]>(() => {
    const graph = this.graph();
    const res = this.result();
    const linkedIn = new Map<string, Set<string>>();
    const linkedOut = new Map<string, Set<string>>();
    for (const l of graph.links) {
      if (!linkedIn.has(l.to.node)) linkedIn.set(l.to.node, new Set());
      linkedIn.get(l.to.node)!.add(l.to.port);
      if (!linkedOut.has(l.from.node)) linkedOut.set(l.from.node, new Set());
      linkedOut.get(l.from.node)!.add(l.from.port);
    }
    const problems = new Map<string, string>();
    for (const p of res.problems) if (p.nodeId && !problems.has(p.nodeId)) problems.set(p.nodeId, tr(`error.${p.code}`, p.args));

    return graph.nodes.map((node) => {
      const def = VsNodeRegistry.forNode(node, graph);
      const height = this.nodeHeight(node, def);
      const inputs: PortView[] = (def?.inputs ?? []).map((p) => {
        const linked = linkedIn.get(node.id)?.has(p.id) ?? false;
        const own = node.values[p.id];
        const hint = !linked ? formatVsValue(p.type, own !== undefined ? own : p.default) : '';
        return {
          id: p.id,
          label: p.label ?? tr(p.labelKey),
          color: VS_PORT_COLORS[p.type],
          kind: isExecType(p.type) ? 'exec' : 'data',
          linked,
          hint,
        };
      });
      const outputs: PortView[] = (def?.outputs ?? []).map((p) => ({
        id: p.id,
        label: p.label ?? tr(p.labelKey),
        color: VS_PORT_COLORS[p.type],
        kind: isExecType(p.type) ? 'exec' : 'data',
        linked: linkedOut.get(node.id)?.has(p.id) ?? false,
        hint: '',
      }));
      return {
        id: node.id,
        x: node.x,
        y: node.y,
        width: NODE_WIDTH,
        height,
        title: def ? (def.label ?? tr(def.labelKey)) : tr('node.unknown', { type: node.type }),
        accent: def ? (VS_CATEGORY_COLORS[def.category] ?? '#5d7aa8') : '#884444',
        category: def?.category ?? 'unknown',
        problem: problems.get(node.id) ?? null,
        inputs,
        outputs,
      };
    });
  });

  readonly links = computed<readonly CanvasLinkView[]>(() => {
    const graph = this.graph();
    const types = this.result().portTypes;
    return graph.links.flatMap((l) => {
      const a = this.portPosition(l.from, 'out');
      const b = this.portPosition(l.to, 'in');
      if (!a || !b) return [];
      const type = types.get(`${l.from.node}:${l.from.port}`) ?? 'any';
      return [{ id: l.id, path: linkPath(a, b), color: VS_PORT_COLORS[type], exec: isExecType(type) }];
    });
  });

  readonly groups = computed<readonly CanvasGroupView[]>(() => {
    const graph = this.graph();
    const selection = this.selection();
    return (graph.groups ?? []).flatMap((group) => {
      const box = groupBoxOf(graph, group, (n) => this.nodeHeight(n));
      return box ? [{ group, box, selected: group.nodes.every((id) => selection.has(id)) }] : [];
    });
  });

  readonly paletteEntries = computed<readonly PaletteEntry[]>(() => {
    const graph = this.graph();
    const entries: PaletteEntry[] = [];
    for (const category of VS_NODE_CATEGORIES) {
      const categoryLabel = tr(`category.${category}`);
      for (const def of VsNodeRegistry.inCategory(category)) {
        if (def.single && graph.nodes.some((n) => n.type === def.type)) continue;
        entries.push({
          type: def.type,
          category,
          categoryLabel,
          label: vsNodeLabel(def),
          hint: vsNodeDescription(def),
        });
      }
    }
    return entries;
  });

  private history = new GraphHistory<VisualScriptGraph>();

  load(graph: VisualScriptGraph, fallbackClassName: string): void {
    this.history = new GraphHistory<VisualScriptGraph>();
    this.fallbackClassName.set(fallbackClassName);
    this.graph.set(graph);
    this.selection.set(new Set());
    this.dirty.set(false);
    this.version.update((v) => v + 1);
  }

  markSaved(): void {
    this.dirty.set(false);
  }

  private apply(next: VisualScriptGraph, key: string | null = null): void {
    this.history.push(this.graph(), key);
    this.graph.set(next);
    this.dirty.set(true);
    this.version.update((v) => v + 1);
  }

  private nodeHeight(node: VsNode, def = VsNodeRegistry.forNode(node, this.graph())): number {
    const rows = def ? Math.max(def.inputs.length, def.outputs.length, 1) : 1;
    return HEADER_HEIGHT + rows * ROW_HEIGHT + NODE_PADDING;
  }

  portPosition(ref: PortRef, side: 'in' | 'out'): Place | null {
    const graph = this.graph();
    const node = graph.nodes.find((n) => n.id === ref.node);
    const def = node && VsNodeRegistry.forNode(node, graph);
    if (!node || !def) return null;
    const ports = side === 'in' ? def.inputs : def.outputs;
    const index = ports.findIndex((p) => p.id === ref.port);
    if (index < 0) return null;
    return { x: node.x + (side === 'out' ? NODE_WIDTH : 0), y: node.y + HEADER_HEIGHT + index * ROW_HEIGHT + ROW_HEIGHT / 2 };
  }

  portColor(ref: PortRef): string {
    const type = this.result().portTypes.get(`${ref.node}:${ref.port}`) ?? 'any';
    return VS_PORT_COLORS[type];
  }

  isExecPort(ref: PortRef): boolean {
    const type = this.result().portTypes.get(`${ref.node}:${ref.port}`) ?? 'any';
    return isExecType(type);
  }

  bounds(): Box | null {
    return graphBoundsOf(this.graph(), (n) => this.nodeHeight(n));
  }

  nodesIn(box: Box): string[] {
    return nodesInBox(this.graph(), box, (n) => this.nodeHeight(n));
  }

  addNode(type: string, x: number, y: number, initialValues?: Record<string, VsValue>): string | null {
    const added = addVsNode(this.graph(), type, x, y, initialValues);
    if (!added) return null;
    this.apply(added.graph);
    this.selection.set(new Set([added.id]));
    return added.id;
  }

  moveNodes(ids: ReadonlySet<string>, dx: number, dy: number, dragId: string): void {
    if (!dx && !dy) return;
    this.apply(moveVsNodes(this.graph(), ids, dx, dy), `move:${dragId}`);
  }

  removeSelected(): void {
    const ids = this.selection();
    if (!ids.size) return;
    const next = removeVsNodes(this.graph(), ids);
    if (next.nodes.length === this.graph().nodes.length) return;
    this.apply(next);
    this.selection.set(new Set());
  }

  connect(from: PortRef, to: PortRef): string | null {
    const done = connectVsPorts(this.graph(), from, to);
    if ('refused' in done) return tr(`status.link_refused_${done.refused}`);
    this.apply(done.graph);
    return null;
  }

  disconnectInput(to: PortRef): void {
    if (!this.graph().links.some((l) => l.to.node === to.node && l.to.port === to.port)) return;
    this.apply(disconnectVsInput(this.graph(), to));
  }

  disconnectOutput(from: PortRef): void {
    if (!this.graph().links.some((l) => l.from.node === from.node && l.from.port === from.port)) return;
    this.apply(disconnectVsOutput(this.graph(), from));
  }

  setValue(nodeId: string, key: string, value: VsValue): void {
    this.apply(setVsNodeValue(this.graph(), nodeId, key, value), `value:${nodeId}:${key}`);
  }

  addVariable(type: ScriptVariable['type'] = 'number', exposed = true): string {
    const added = addVsVariable(this.graph(), type, exposed);
    this.apply(added.graph);
    return added.id;
  }

  updateVariable(id: string, patch: Partial<Omit<ScriptVariable, 'id'>>): void {
    this.apply(updateVsVariable(this.graph(), id, patch), `var:${id}`);
  }

  removeVariable(id: string): void {
    this.apply(removeVsVariable(this.graph(), id));
  }

  setScriptMeta(patch: { className?: string; menuPath?: string; description?: string }): void {
    this.apply({ ...this.graph(), ...patch }, 'meta');
  }

  select(id: string, add: boolean): void {
    const next = new Set(add ? this.selection() : []);
    if (add && next.has(id)) next.delete(id);
    else next.add(id);
    this.selection.set(next);
  }

  selectMany(ids: Iterable<string>, add = false): void {
    this.selection.set(new Set([...(add ? this.selection() : []), ...ids]));
  }

  selectNone(): void {
    if (this.selection().size) this.selection.set(new Set());
  }

  selectAll(): void {
    this.selection.set(new Set(this.graph().nodes.map((n) => n.id)));
  }

  groupSelected(title: string): string | null {
    const grouped = groupNodes(this.graph(), this.selection(), title);
    if (!grouped) return null;
    this.apply(grouped.graph);
    return grouped.id;
  }

  ungroup(groupId: string): void {
    if (!this.graph().groups?.some((g) => g.id === groupId)) return;
    this.apply(ungroup(this.graph(), groupId));
  }

  renameGroup(groupId: string, title: string): void {
    const group = this.graph().groups?.find((g) => g.id === groupId);
    if (!group || group.title === title.trim()) return;
    this.apply(renameGroup(this.graph(), groupId, title));
  }

  copy(): void {
    const clip = copyVsNodes(this.graph(), this.selection());
    if (clip.nodes.length) clipboard = clip;
  }

  paste(dx = 40, dy = 40): void {
    if (!clipboard) return;
    const pasted = pasteVsClip(this.graph(), clipboard, dx, dy);
    this.apply(pasted.graph);
    this.selection.set(new Set(pasted.ids));
  }

  duplicate(): void {
    const clip = copyVsNodes(this.graph(), this.selection());
    if (!clip.nodes.length) return;
    const pasted = pasteVsClip(this.graph(), clip, 40, 40);
    this.apply(pasted.graph);
    this.selection.set(new Set(pasted.ids));
  }

  undo(): void {
    const before = this.history.undo(this.graph());
    if (!before) return;
    this.graph.set(before);
    this.dirty.set(true);
    this.dropMissingSelection();
    this.version.update((v) => v + 1);
  }

  redo(): void {
    const after = this.history.redo(this.graph());
    if (!after) return;
    this.graph.set(after);
    this.dirty.set(true);
    this.dropMissingSelection();
    this.version.update((v) => v + 1);
  }

  private dropMissingSelection(): void {
    const ids = new Set(this.graph().nodes.map((n) => n.id));
    this.selection.set(new Set([...this.selection()].filter((id) => ids.has(id))));
  }
}
