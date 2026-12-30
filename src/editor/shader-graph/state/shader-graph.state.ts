import { Injectable, computed, signal } from '@angular/core';
import { compileShaderGraph } from '../compiler/graph-compiler';
import { compileSubgraph } from '../compiler/subgraph-compiler';
import {
  ConnectRefusal, GraphClip, addNode, addNodeAndConnect, connect, copyNodes, disconnect, moveNodes, pasteClip, removeNodes, setValue,
} from '../model/graph-edits';
import { PendingWire } from '../model/port-match';
import { groupNodes, renameGroup, ungroup } from '../model/graph-groups';
import { NodeValue, PortRef, ShaderGraph } from '../model/graph-types';
import { GraphHistory } from './graph-history';

/** The clipboard is shared by every graph window. */
let clipboard: GraphClip | null = null;

/**
 * One open graph: the graph, the selection, undo and redo, and what it
 * compiles to. Each graph window has its own (provided by the window).
 */
@Injectable()
export class ShaderGraphState {
  readonly graph = signal<ShaderGraph>({ nodes: [], links: [] });
  readonly selection = signal<ReadonlySet<string>>(new Set());
  /** Changed since it was loaded or saved. */
  readonly dirty = signal(false);
  /** Bumped on every change, for undo/redo buttons. */
  private readonly version = signal(0);

  /** When the graph is a subgraph (a node made of a graph): its node type; null for a shader graph. */
  readonly subgraphType = signal<string | null>(null);

  /** What the graph compiles to now (a subgraph: alone, its first output shown). Cheap: it runs on every change. */
  readonly result = computed(() => (this.subgraphType() ? compileSubgraph(this.graph()) : compileShaderGraph(this.graph())));
  readonly canUndo = computed(() => (this.version(), this.history.canUndo));
  readonly canRedo = computed(() => (this.version(), this.history.canRedo));
  /** The one selected node, when exactly one is. */
  readonly selectedNode = computed(() => {
    const ids = [...this.selection()];
    return ids.length === 1 ? this.graph().nodes.find((n) => n.id === ids[0]) ?? null : null;
  });

  private history = new GraphHistory<ShaderGraph>();

  /** Starts on a graph just read (no history, not dirty). */
  load(graph: ShaderGraph): void {
    this.history = new GraphHistory<ShaderGraph>();
    this.graph.set(graph);
    this.selection.set(new Set());
    this.dirty.set(false);
    this.version.update((v) => v + 1);
  }

  markSaved(): void {
    this.dirty.set(false);
  }

  /** Something kept with the graph but outside it changed (a subgraph's name). */
  markDirty(): void {
    this.dirty.set(true);
  }

  /** Applies a change and keeps the graph before it for undo. */
  private apply(next: ShaderGraph, key: string | null = null): void {
    this.history.push(this.graph(), key);
    this.graph.set(next);
    this.dirty.set(true);
    this.version.update((v) => v + 1);
  }

  addNode(type: string, x: number, y: number): string | null {
    const added = addNode(this.graph(), type, x, y);
    if (!added) return null;
    this.apply(added.graph);
    this.selection.set(new Set([added.id]));
    return added.id;
  }

  /** Adds a node and links it to a dropped wire in one undo step. */
  addNodeAndConnect(type: string, x: number, y: number, wire: PendingWire): string | null {
    const added = addNodeAndConnect(this.graph(), type, x, y, wire, this.result().portTypes);
    if (!added) return null;
    this.apply(added.graph);
    this.selection.set(new Set([added.id]));
    return added.id;
  }

  /** Moves the given nodes; a whole drag is one undo step. */
  moveNodes(ids: ReadonlySet<string>, dx: number, dy: number, dragId: string): void {
    if (!dx && !dy) return;
    this.apply(moveNodes(this.graph(), ids, dx, dy), `move:${dragId}`);
  }

  removeSelected(): void {
    const ids = this.selection();
    if (!ids.size) return;
    const next = removeNodes(this.graph(), ids);
    if (next.nodes.length === this.graph().nodes.length) return;
    this.apply(next);
    this.selection.set(new Set());
  }

  /** Links two ports; returns why not when it cannot. */
  connect(from: PortRef, to: PortRef): ConnectRefusal | null {
    const done = connect(this.graph(), from, to, this.result().portTypes);
    if ('refused' in done) return done.refused;
    this.apply(done.graph);
    return null;
  }

  disconnect(to: PortRef): void {
    if (!this.graph().links.some((l) => l.to.node === to.node && l.to.port === to.port)) return;
    this.apply(disconnect(this.graph(), to));
  }

  /** Sets a value; changes of one value in quick succession are one undo step. */
  setValue(nodeId: string, key: string, value: NodeValue): void {
    this.apply(setValue(this.graph(), nodeId, key, value), `value:${nodeId}:${key}`);
  }

  select(id: string, add: boolean): void {
    const next = new Set(add ? this.selection() : []);
    if (add && next.has(id)) next.delete(id);
    else next.add(id);
    this.selection.set(next);
  }

  /** Selects these nodes; with `add`, as well as those already selected. */
  selectMany(ids: Iterable<string>, add = false): void {
    this.selection.set(new Set([...(add ? this.selection() : []), ...ids]));
  }

  /** Puts the selected nodes in a new group; returns its id. */
  groupSelected(title: string): string | null {
    const grouped = groupNodes(this.graph(), this.selection(), title);
    if (!grouped) return null;
    this.apply(grouped.graph);
    return grouped.id;
  }

  /** Removes a group, keeping its nodes. */
  ungroup(groupId: string): void {
    if (!this.graph().groups?.some((g) => g.id === groupId)) return;
    this.apply(ungroup(this.graph(), groupId));
  }

  renameGroup(groupId: string, title: string): void {
    const group = this.graph().groups?.find((g) => g.id === groupId);
    if (!group || group.title === title.trim()) return;
    this.apply(renameGroup(this.graph(), groupId, title));
  }

  selectNone(): void {
    if (this.selection().size) this.selection.set(new Set());
  }

  selectAll(): void {
    this.selection.set(new Set(this.graph().nodes.map((n) => n.id)));
  }

  copy(): void {
    const clip = copyNodes(this.graph(), this.selection());
    if (clip.nodes.length) clipboard = clip;
  }

  paste(dx = 40, dy = 40): void {
    if (!clipboard) return;
    const pasted = pasteClip(this.graph(), clipboard, dx, dy);
    this.apply(pasted.graph);
    this.selection.set(new Set(pasted.ids));
  }

  duplicate(): void {
    const clip = copyNodes(this.graph(), this.selection());
    if (!clip.nodes.length) return;
    const pasted = pasteClip(this.graph(), clip, 40, 40);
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
