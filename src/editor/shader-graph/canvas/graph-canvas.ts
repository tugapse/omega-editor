import { previewCollapsed } from '../nodes/preview-node';
import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, output, signal } from '@angular/core';
import { PortRef, PortType } from '../model/graph-types';
import { PendingWire, incompatibleNodeTypes } from '../model/port-match';
import { NodeRegistry } from '../nodes/node-registry';
import { ShaderGraphState } from '../state/shader-graph.state';
import { tr } from '../shader-graph.i18n';
import { NodePalette } from '../palette/node-palette';
import { GraphNodeView, PortPress } from './graph-node-view';
import { HEADER_HEIGHT, NODE_WIDTH, boxBetween, graphBounds, groupBox, linkPath, nodesIn, portPosition } from './node-layout';
import { GraphGroupView } from './graph-group-view';
import { CanvasMenu, MenuItem } from './canvas-menu';
import { PORT_COLORS } from './port-colors';

/** The view onto the canvas: an offset in pixels and a zoom. */
interface View {
  x: number;
  y: number;
  zoom: number;
}

/** What the pointer is doing. */
type Gesture =
  | { kind: 'pan'; id: number; x: number; y: number; moved: boolean; button: number }
  | { kind: 'box'; id: number; x: number; y: number; add: boolean; moved: boolean }
  | { kind: 'move'; id: number; x: number; y: number; drag: string }
  | { kind: 'link'; id: number; side: 'in' | 'out'; ref: PortRef; x: number; y: number; moved: boolean };

let drags = 0;

/** The right-click menu: where it opened, and what it was opened on. */
interface MenuState {
  x: number;
  y: number;
  /** The canvas point, for a node added from it. */
  at: { x: number; y: number };
  groupId: string | null;
}

/**
 * The graph's canvas: nodes, groups, links, selecting (click, or drag a box
 * on the background; Shift or Ctrl adds), panning (drag with the right or the
 * middle button), zoom (wheel), moving nodes (drag them, or a group by its
 * title), linking ports (drag from an output; drag a linked input away to
 * unlink it), the right-click menu and the palette (Space).
 */
@Component({
  selector: 'editor-graph-canvas',
  imports: [GraphNodeView, GraphGroupView, NodePalette, CanvasMenu],
  templateUrl: './graph-canvas.html',
  styleUrl: './graph-canvas.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    tabindex: '0',
    '(pointerdown)': 'onBackgroundDown($event)',
    '(pointermove)': 'onMove($event)',
    '(pointerup)': 'onUp($event)',
    '(pointercancel)': 'onUp($event)',
    '(wheel)': 'onWheel($event)',
    '(contextmenu)': 'onContextMenu($event)',
    '(keydown)': 'onKey($event)',
  },
})
export class GraphCanvas {
  protected readonly tr = tr;
  protected readonly state = inject(ShaderGraphState);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  /** A short message for the window to show (a link refused). */
  readonly notice = output<string>();

  protected readonly view = signal<View>({ x: 0, y: 0, zoom: 1 });
  protected readonly palette = signal<{ x: number; y: number; at: { x: number; y: number }; wire?: PendingWire } | null>(null);
  /** The link being dragged, from its output to the pointer (canvas units). */
  protected readonly loose = signal<{ path: string; color: string } | null>(null);
  protected readonly menu = signal<MenuState | null>(null);
  /** The group whose title is being edited. */
  protected readonly renaming = signal<string | null>(null);
  /** The selection box being drawn, in pixels inside the canvas. */
  protected readonly marquee = signal<{ x: number; y: number; width: number; height: number } | null>(null);
  private gesture: Gesture | null = null;
  private pointer = { x: 0, y: 0 };

  protected readonly transform = computed(() => {
    const v = this.view();
    return `translate(${v.x}px, ${v.y}px) scale(${v.zoom})`;
  });

  protected readonly links = computed(() => {
    const graph = this.state.graph();
    const types = this.state.result().portTypes;
    return graph.links.flatMap((l) => {
      const a = portPosition(graph, l.from, 'out'), b = portPosition(graph, l.to, 'in');
      if (!a || !b) return [];
      const type = types.get(`${l.from.node}:${l.from.port}`) ?? 'float';
      return [{ id: l.id, path: linkPath(a, b), color: PORT_COLORS[type] }];
    });
  });

  /** Linked inputs of each node. */
  protected readonly linkedInputs = computed(() => {
    const map = new Map<string, Set<string>>();
    for (const l of this.state.graph().links) {
      if (!map.has(l.to.node)) map.set(l.to.node, new Set());
      map.get(l.to.node)!.add(l.to.port);
    }
    return map;
  });

  /** Each node's problem, in words. */
  protected readonly problems = computed(() => {
    const map = new Map<string, string>();
    for (const p of this.state.result().problems) if (p.nodeId && !map.has(p.nodeId)) map.set(p.nodeId, tr(`error.${p.code}`, p.args));
    return map;
  });

  protected readonly unavailable = computed(() => {
    const own = this.state.subgraphType();
    const blocked = new Set(NodeRegistry.all().filter((d) => {
      // A subgraph has Inputs and Outputs instead of the surface, and is no node of its own.
      if (own) return d.type === own || d.category === 'output' || !!d.graphOnly;
      return d.category === 'subgraph' || (d.single && this.state.graph().nodes.some((n) => n.type === d.type));
    }).map((d) => d.type));
    const wire = this.palette()?.wire;
    if (wire) {
      for (const type of incompatibleNodeTypes(NodeRegistry.all(), wire)) blocked.add(type);
    }
    return blocked;
  });

  protected readonly noLinks: ReadonlySet<string> = new Set();

  /** Each group with its frame; one whose nodes are all selected is shown selected. */
  protected readonly groups = computed(() => {
    const graph = this.state.graph();
    const selection = this.state.selection();
    return (graph.groups ?? []).flatMap((group) => {
      const box = groupBox(graph, group);
      return box ? [{ group, box, selected: group.nodes.every((id) => selection.has(id)) }] : [];
    });
  });

  protected readonly menuItems = computed<MenuItem[]>(() => {
    const menu = this.menu();
    if (!menu) return [];
    const items: MenuItem[] = [{ id: 'add', label: tr('menu.add_node'), icon: 'fa-plus', keys: tr('label.key_space') }];
    if (menu.groupId) {
      items.push({ id: 'rename', label: tr('menu.rename_group'), icon: 'fa-pen' });
      items.push({ id: 'ungroup', label: tr('menu.ungroup'), icon: 'fa-object-ungroup' });
    }
    if (this.state.selection().size) {
      items.push({ id: 'group', label: tr('menu.group_selection'), icon: 'fa-object-group', keys: 'Ctrl+G' });
      items.push({ id: 'duplicate', label: tr('menu.duplicate'), icon: 'fa-clone', keys: 'Ctrl+D' });
      items.push({ id: 'delete', label: tr('menu.delete'), icon: 'fa-trash', keys: tr('label.key_delete') });
    }
    return items;
  });

  /** Shows every node, centred. */
  frame(): void {
    const bounds = graphBounds(this.state.graph());
    const rect = this.host.nativeElement.getBoundingClientRect();
    if (!bounds || !rect.width) return;
    const zoom = Math.min(Math.max(Math.min((rect.width - 80) / bounds.width, (rect.height - 80) / bounds.height), 0.25), 1.25);
    this.view.set({
      zoom,
      x: rect.width / 2 - (bounds.x + bounds.width / 2) * zoom,
      y: rect.height / 2 - (bounds.y + bounds.height / 2) * zoom,
    });
  }

  /** Opens the palette in the middle of the canvas. */
  openPaletteAtCentre(): void {
    const rect = this.host.nativeElement.getBoundingClientRect();
    this.openPalette(rect.left + rect.width / 2 - 110, rect.top + rect.height / 3);
  }

  /** The canvas point under a screen point. */
  private toCanvas(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.host.nativeElement.getBoundingClientRect(), v = this.view();
    return { x: (clientX - rect.left - v.x) / v.zoom, y: (clientY - rect.top - v.y) / v.zoom };
  }

  private openPalette(clientX: number, clientY: number, wire?: PendingWire): void {
    const rect = this.host.nativeElement.getBoundingClientRect();
    this.palette.set({ x: clientX - rect.left, y: clientY - rect.top, at: this.toCanvas(clientX, clientY), ...(wire ? { wire } : {}) });
  }

  protected addFromPalette(type: string): void {
    const p = this.palette();
    const at = p?.at ?? { x: 0, y: 0 };
    if (p?.wire) {
      const x = p.wire.side === 'in' ? at.x - NODE_WIDTH : at.x;
      const y = at.y - HEADER_HEIGHT;
      this.state.addNodeAndConnect(type, x, y, p.wire);
    } else {
      this.state.addNode(type, at.x, at.y);
    }
    this.palette.set(null);
    this.loose.set(null);
    this.host.nativeElement.focus();
  }

  /** Puts the selected nodes in a new group and starts naming it. */
  groupSelection(): void {
    const id = this.state.groupSelected(tr('label.new_group'));
    if (id) this.renaming.set(id);
  }

  protected onMenuPick(id: string): void {
    const menu = this.menu();
    this.menu.set(null);
    this.host.nativeElement.focus();
    if (!menu) return;
    if (id === 'add') {
      const rect = this.host.nativeElement.getBoundingClientRect();
      this.openPalette(rect.left + menu.x, rect.top + menu.y);
    } else if (id === 'rename' && menu.groupId) this.renaming.set(menu.groupId);
    else if (id === 'ungroup' && menu.groupId) this.state.ungroup(menu.groupId);
    else if (id === 'group') this.groupSelection();
    else if (id === 'duplicate') this.state.duplicate();
    else if (id === 'delete') this.state.removeSelected();
  }

  protected closeMenu(): void {
    this.menu.set(null);
    this.host.nativeElement.focus();
  }

  protected onGroupGrab(groupId: string, event: PointerEvent): void {
    this.host.nativeElement.focus();
    this.closePopups();
    const group = this.state.graph().groups?.find((g) => g.id === groupId);
    if (!group) return;
    this.state.selectMany(group.nodes, event.shiftKey || event.ctrlKey || event.metaKey);
    this.capture(event);
    this.loose.set(null);
    this.gesture = { kind: 'move', id: event.pointerId, x: event.clientX, y: event.clientY, drag: `d${++drags}` };
  }

  protected onRenamed(groupId: string, title: string | null): void {
    if (this.renaming() !== groupId) return;
    this.renaming.set(null);
    if (title !== null) this.state.renameGroup(groupId, title);
    this.host.nativeElement.focus();
  }

  private closePopups(): void {
    if (this.palette()) {
      this.palette.set(null);
      this.loose.set(null);
    }
    if (this.menu()) this.menu.set(null);
  }

  /** Opens the menu at a screen point, on what is under it. */
  private openMenu(clientX: number, clientY: number): void {
    const under = this.host.nativeElement.ownerDocument.elementFromPoint(clientX, clientY) as HTMLElement | null;
    const nodeId = under?.closest<HTMLElement>('[data-node-id]')?.dataset['nodeId'] ?? null;
    const groupId = under?.closest<HTMLElement>('[data-group]')?.dataset['group'] ?? null;
    // A right click on a node not selected works on that node.
    if (nodeId && !this.state.selection().has(nodeId)) this.state.select(nodeId, false);
    const rect = this.host.nativeElement.getBoundingClientRect();
    this.menu.set({ x: clientX - rect.left, y: clientY - rect.top, at: this.toCanvas(clientX, clientY), groupId });
  }

  protected closePalette(): void {
    this.palette.set(null);
    this.loose.set(null);
    this.host.nativeElement.focus();
  }

  protected onBackgroundDown(event: PointerEvent): void {
    this.host.nativeElement.focus();
    this.closePopups();
    if (event.button > 2) return;
    this.capture(event);
    this.loose.set(null);
    if (event.button === 0) {
      this.gesture = { kind: 'box', id: event.pointerId, x: event.clientX, y: event.clientY, add: event.shiftKey || event.ctrlKey || event.metaKey, moved: false };
    } else {
      this.gesture = { kind: 'pan', id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, button: event.button };
    }
  }

  /** Folds a Preview node's picture away, or shows it again. */
  protected onFold(nodeId: string): void {
    const node = this.state.graph().nodes.find((n) => n.id === nodeId);
    if (node) this.state.setValue(nodeId, 'collapsed', previewCollapsed(node) ? 'off' : 'on');
  }

  protected onGrab(nodeId: string, event: PointerEvent): void {
    this.host.nativeElement.focus();
    this.closePopups();
    const selected = this.state.selection().has(nodeId);
    if (event.shiftKey || event.ctrlKey || event.metaKey) this.state.select(nodeId, true);
    else if (!selected) this.state.select(nodeId, false);
    this.capture(event);
    this.loose.set(null);
    this.gesture = { kind: 'move', id: event.pointerId, x: event.clientX, y: event.clientY, drag: `d${++drags}` };
  }

  protected onPortPress(press: PortPress): void {
    this.host.nativeElement.focus();
    this.palette.set(null);
    let side: 'in' | 'out' = press.side;
    let ref: PortRef = { node: press.node, port: press.port };
    if (press.side === 'in') {
      // Dragging a linked input picks its link up from the output it comes from;
      // dragging an unlinked input starts a reverse wire to connect or create a source node.
      const link = this.state.graph().links.find((l) => l.to.node === press.node && l.to.port === press.port);
      if (link) {
        side = 'out';
        ref = link.from;
        this.state.disconnect(link.to);
      }
    }
    this.capture(press.event);
    this.gesture = { kind: 'link', id: press.event.pointerId, side, ref, x: press.event.clientX, y: press.event.clientY, moved: false };
    this.updateLoose(press.event);
  }

  protected onMove(event: PointerEvent): void {
    this.pointer = { x: event.clientX, y: event.clientY };
    const g = this.gesture;
    if (!g || g.id !== event.pointerId) return;
    if (g.kind === 'box') {
      if (!g.moved && Math.abs(event.clientX - g.x) + Math.abs(event.clientY - g.y) <= 3) return;
      g.moved = true;
      const rect = this.host.nativeElement.getBoundingClientRect();
      const box = boxBetween({ x: g.x - rect.left, y: g.y - rect.top }, { x: event.clientX - rect.left, y: event.clientY - rect.top });
      this.marquee.set(box);
    } else if (g.kind === 'pan') {
      const dx = event.clientX - g.x, dy = event.clientY - g.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) g.moved = true;
      this.view.update((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
      g.x = event.clientX;
      g.y = event.clientY;
    } else if (g.kind === 'move') {
      const zoom = this.view().zoom;
      this.state.moveNodes(this.state.selection(), (event.clientX - g.x) / zoom, (event.clientY - g.y) / zoom, g.drag);
      g.x = event.clientX;
      g.y = event.clientY;
    } else {
      if (!g.moved && Math.abs(event.clientX - g.x) + Math.abs(event.clientY - g.y) > 4) g.moved = true;
      this.updateLoose(event);
    }
  }

  protected onUp(event: PointerEvent): void {
    const g = this.gesture;
    // A link being drawn never outlives a released button, whichever gesture it was.
    if (g?.kind !== 'link') this.loose.set(null);
    if (!g || g.id !== event.pointerId) return;
    this.gesture = null;
    if (g.kind === 'box') {
      this.marquee.set(null);
      if (!g.moved) {
        if (!g.add) this.state.selectNone();
        return;
      }
      const box = boxBetween(this.toCanvas(g.x, g.y), this.toCanvas(event.clientX, event.clientY));
      this.state.selectMany(nodesIn(this.state.graph(), box), g.add);
    }
    if (g.kind === 'pan' && !g.moved && g.button === 2) this.openMenu(event.clientX, event.clientY);
    if (g.kind === 'link') {
      if (event.type === 'pointercancel') {
        this.loose.set(null);
        return;
      }
      const target = this.portAt(event.clientX, event.clientY);
      if (g.side === 'out' && target?.side === 'in') {
        this.loose.set(null);
        const refused = this.state.connect(g.ref, { node: target.node, port: target.port });
        if (refused) this.notice.emit(tr(`status.link_refused_${refused}`));
      } else if (g.side === 'in' && target?.side === 'out') {
        this.loose.set(null);
        const refused = this.state.connect({ node: target.node, port: target.port }, g.ref);
        if (refused) this.notice.emit(tr(`status.link_refused_${refused}`));
      } else if (!target && g.moved && !this.nodeAt(event.clientX, event.clientY)) {
        // Dropped onto empty workspace: keep the wire visible and open the node palette to auto-connect.
        this.openPalette(event.clientX, event.clientY, { side: g.side, ref: g.ref, type: this.portType(g.side, g.ref) });
      } else {
        this.loose.set(null);
      }
    }
  }

  protected onWheel(event: WheelEvent): void {
    event.preventDefault();
    if (this.menu()) this.menu.set(null);
    const rect = this.host.nativeElement.getBoundingClientRect();
    const px = event.clientX - rect.left, py = event.clientY - rect.top;
    this.view.update((v) => {
      const zoom = Math.min(Math.max(v.zoom * Math.exp(-event.deltaY * 0.0015), 0.25), 2);
      const k = zoom / v.zoom;
      return { zoom, x: px - (px - v.x) * k, y: py - (py - v.y) * k };
    });
  }

  /** The browser's menu never shows: the right button pans, and a right click without moving opens the canvas's menu (on pointer up). */
  protected onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    // The keyboard's menu key has no pointer gesture behind it.
    if (!this.gesture && event.button !== 2) this.openMenu(this.pointer.x || event.clientX, this.pointer.y || event.clientY);
  }

  protected onKey(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return;
    const mod = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();
    if (event.key === 'Delete' || event.key === 'Backspace') this.state.removeSelected();
    else if (mod && key === 'z' && event.shiftKey) this.state.redo();
    else if (mod && key === 'z') this.state.undo();
    else if (mod && key === 'y') this.state.redo();
    else if (mod && key === 'c') this.state.copy();
    else if (mod && key === 'v') this.state.paste();
    else if (mod && key === 'd') this.state.duplicate();
    else if (mod && key === 'a') this.state.selectAll();
    else if (mod && key === 'g') this.groupSelection();
    else if (event.key === 'Escape' && this.menu()) this.closeMenu();
    else if (event.key === ' ') this.openPalette(this.pointer.x || 0, this.pointer.y || 0);
    else if (key === 'f' && !mod) this.frame();
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  private updateLoose(event: PointerEvent): void {
    const g = this.gesture;
    if (g?.kind !== 'link') return;
    const graph = this.state.graph();
    const anchor = portPosition(graph, g.ref, g.side);
    if (!anchor) return;
    const tip = this.toCanvas(event.clientX, event.clientY);
    const path = g.side === 'out' ? linkPath(anchor, tip) : linkPath(tip, anchor);
    this.loose.set({ path, color: PORT_COLORS[this.portType(g.side, g.ref)] });
  }

  /** Resolved type of a port, falling back to its declared type when not reached by the compiler. */
  private portType(side: 'in' | 'out', ref: PortRef): PortType {
    const resolved = this.state.result().portTypes.get(`${ref.node}:${ref.port}`);
    if (resolved) return resolved;
    const node = this.state.graph().nodes.find((n) => n.id === ref.node);
    const def = node && NodeRegistry.forNode(node);
    const list = side === 'out' ? def?.outputs : def?.inputs;
    const declared = list?.find((p) => p.id === ref.port)?.type;
    return !declared || declared === 'dynamic' ? 'float' : declared;
  }

  /** The node under a screen point, if any. */
  private nodeAt(clientX: number, clientY: number): string | null {
    const el = (this.host.nativeElement.ownerDocument.elementFromPoint(clientX, clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-node-id]');
    return el?.dataset['nodeId'] ?? null;
  }

  /** The port dot under a screen point. */
  private portAt(clientX: number, clientY: number): { node: string; port: string; side: string } | null {
    const el = (this.host.nativeElement.ownerDocument.elementFromPoint(clientX, clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-port]');
    if (!el) return null;
    return { node: el.dataset['node']!, port: el.dataset['port']!, side: el.dataset['side']! };
  }

  private capture(event: PointerEvent): void {
    try {
      this.host.nativeElement.setPointerCapture(event.pointerId);
    } catch {
      // A pointer that is gone cannot be captured.
    }
  }
}
