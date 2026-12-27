import { InjectionToken, Signal } from '@angular/core';
import { GraphGroup, GraphLink, PortRef } from '../model/graph-types';
import { Box, Place } from './geometry';
import { CanvasNodeView } from './graph-node-view';
import { PaletteEntry } from './node-palette';

/** A rendered link on the canvas. */
export interface CanvasLinkView {
  id: string;
  path: string;
  color: string;
  /** Execution links are drawn thicker than data links. */
  exec?: boolean;
}

/** A rendered group frame on the canvas. */
export interface CanvasGroupView {
  group: GraphGroup;
  box: Box;
  selected: boolean;
}

/**
 * Contract between the shared `NodeGraphCanvas` and a specific graph editor
 * (Visual Scripting, Shader Graph, etc.).
 */
export interface GraphCanvasHost {
  readonly nodes: Signal<readonly CanvasNodeView[]>;
  readonly links: Signal<readonly CanvasLinkView[]>;
  readonly groups: Signal<readonly CanvasGroupView[]>;
  readonly selection: Signal<ReadonlySet<string>>;
  readonly paletteEntries: Signal<readonly PaletteEntry[]>;
  readonly rawLinks: Signal<readonly GraphLink[]>;

  /** Position of a port in canvas units, or null when hidden. */
  portPosition(ref: PortRef, side: 'in' | 'out'): Place | null;
  /** Stroke colour for a loose link dragged from an output port. */
  portColor(ref: PortRef): string;
  /** Whether a loose link dragged from an output port is an execution wire. */
  isExecPort(ref: PortRef): boolean;
  /** Bounding box of all nodes, for framing. */
  bounds(): Box | null;
  /** Node ids intersecting a canvas-space box. */
  nodesIn(box: Box): string[];

  addNode(type: string, x: number, y: number): string | null;
  moveNodes(ids: ReadonlySet<string>, dx: number, dy: number, dragId: string): void;
  removeSelected(): void;
  /** Links an output to an input; returns a localized refusal message or null on success. */
  connect(from: PortRef, to: PortRef): string | null;
  /** Removes a link connected to an input (data) or output (exec). */
  disconnectInput(to: PortRef): void;
  disconnectOutput(from: PortRef): void;

  select(id: string, add: boolean): void;
  selectMany(ids: Iterable<string>, add?: boolean): void;
  selectNone(): void;
  selectAll(): void;

  groupSelected(title: string): string | null;
  ungroup(groupId: string): void;
  renameGroup(groupId: string, title: string): void;

  copy(): void;
  paste(dx?: number, dy?: number): void;
  duplicate(): void;
  undo(): void;
  redo(): void;
}

/** DI token provided by each graph window for `NodeGraphCanvas`. */
export const GRAPH_CANVAS_HOST = new InjectionToken<GraphCanvasHost>('GRAPH_CANVAS_HOST');
