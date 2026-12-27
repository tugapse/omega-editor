import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, output, signal } from '@angular/core';
import { PortRef } from '../model/graph-types';
import { tr } from '../node-graph.i18n';
import { CanvasMenu, MenuItem } from './canvas-menu';
import { boxBetween, linkPath } from './geometry';
import { GRAPH_CANVAS_HOST } from './graph-canvas-host';
import { GraphGroupView } from './graph-group-view';
import { PortPress, SharedGraphNodeView } from './graph-node-view';
import { SharedNodePalette } from './node-palette';

interface View {
  x: number;
  y: number;
  zoom: number;
}

type Gesture =
  | { kind: 'pan'; id: number; x: number; y: number; moved: boolean; button: number }
  | { kind: 'box'; id: number; x: number; y: number; add: boolean; moved: boolean }
  | { kind: 'move'; id: number; x: number; y: number; drag: string }
  | { kind: 'link'; id: number; from: PortRef };

let drags = 0;

interface MenuState {
  x: number;
  y: number;
  at: { x: number; y: number };
  groupId: string | null;
}

/**
 * Shared interactive node-graph canvas: pan/zoom, marquee selection, moving
 * nodes and groups, linking ports (both data and exec), context menu, and
 * searchable node palette.
 */
@Component({
  selector: 'editor-node-graph-canvas',
  imports: [SharedGraphNodeView, GraphGroupView, SharedNodePalette, CanvasMenu],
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
export class NodeGraphCanvas {
  protected readonly tr = tr;
  protected readonly host = inject(GRAPH_CANVAS_HOST);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  /** A short status notice (for example, a refused link). */
  readonly notice = output<string>();

  protected readonly view = signal<View>({ x: 0, y: 0, zoom: 1 });
  protected readonly palette = signal<{ x: number; y: number; at: { x: number; y: number } } | null>(null);
  protected readonly loose = signal<{ path: string; color: string; exec: boolean } | null>(null);
  protected readonly menu = signal<MenuState | null>(null);
  protected readonly renaming = signal<string | null>(null);
  protected readonly marquee = signal<{ x: number; y: number; width: number; height: number } | null>(null);
  private gesture: Gesture | null = null;
  private pointer = { x: 0, y: 0 };

  protected readonly transform = computed(() => {
    const v = this.view();
    return `translate(${v.x}px, ${v.y}px) scale(${v.zoom})`;
  });

  protected readonly menuItems = computed<MenuItem[]>(() => {
    const menu = this.menu();
    if (!menu) return [];
    const items: MenuItem[] = [{ id: 'add', label: tr('menu.add_node'), icon: 'fa-plus', keys: tr('label.key_space') }];
    if (menu.groupId) {
      items.push({ id: 'rename', label: tr('menu.rename_group'), icon: 'fa-pen' });
      items.push({ id: 'ungroup', label: tr('menu.ungroup'), icon: 'fa-object-ungroup' });
    }
    if (this.host.selection().size) {
      items.push({ id: 'group', label: tr('menu.group_selection'), icon: 'fa-object-group', keys: 'Ctrl+G' });
      items.push({ id: 'duplicate', label: tr('menu.duplicate'), icon: 'fa-clone', keys: 'Ctrl+D' });
      items.push({ id: 'delete', label: tr('menu.delete'), icon: 'fa-trash', keys: tr('label.key_delete') });
    }
    return items;
  });

  /** Centres the view around every node. */
  frame(): void {
    const bounds = this.host.bounds();
    const rect = this.element.nativeElement.getBoundingClientRect();
    if (!bounds || !rect.width) return;
    const zoom = Math.min(Math.max(Math.min((rect.width - 80) / bounds.width, (rect.height - 80) / bounds.height), 0.25), 1.25);
    this.view.set({
      zoom,
      x: rect.width / 2 - (bounds.x + bounds.width / 2) * zoom,
      y: rect.height / 2 - (bounds.y + bounds.height / 2) * zoom,
    });
  }

  /** Opens the node palette near the centre of the canvas. */
  openPaletteAtCentre(): void {
    const rect = this.element.nativeElement.getBoundingClientRect();
    this.openPalette(rect.left + rect.width / 2 - 110, rect.top + rect.height / 3);
  }

  /** Canvas coordinates of the centre of the viewport, for programmatic node insertion. */
  centreInCanvas(): { x: number; y: number } {
    const rect = this.element.nativeElement.getBoundingClientRect();
    return this.toCanvas(rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  private toCanvas(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.element.nativeElement.getBoundingClientRect();
    const v = this.view();
    return { x: (clientX - rect.left - v.x) / v.zoom, y: (clientY - rect.top - v.y) / v.zoom };
  }

  private openPalette(clientX: number, clientY: number): void {
    const rect = this.element.nativeElement.getBoundingClientRect();
    this.palette.set({ x: clientX - rect.left, y: clientY - rect.top, at: this.toCanvas(clientX, clientY) });
  }

  protected addFromPalette(type: string): void {
    const at = this.palette()?.at ?? { x: 0, y: 0 };
    this.host.addNode(type, at.x, at.y);
    this.palette.set(null);
    this.element.nativeElement.focus();
  }

  groupSelection(): void {
    const id = this.host.groupSelected(tr('label.new_group'));
    if (id) this.renaming.set(id);
  }

  protected onMenuPick(id: string): void {
    const menu = this.menu();
    this.menu.set(null);
    this.element.nativeElement.focus();
    if (!menu) return;
    if (id === 'add') {
      const rect = this.element.nativeElement.getBoundingClientRect();
      this.openPalette(rect.left + menu.x, rect.top + menu.y);
    } else if (id === 'rename' && menu.groupId) this.renaming.set(menu.groupId);
    else if (id === 'ungroup' && menu.groupId) this.host.ungroup(menu.groupId);
    else if (id === 'group') this.groupSelection();
    else if (id === 'duplicate') this.host.duplicate();
    else if (id === 'delete') this.host.removeSelected();
  }

  protected closeMenu(): void {
    this.menu.set(null);
    this.element.nativeElement.focus();
  }

  protected onGroupGrab(groupId: string, event: PointerEvent): void {
    this.element.nativeElement.focus();
    this.closePopups();
    const group = this.host.groups().find((g) => g.group.id === groupId)?.group;
    if (!group) return;
    this.host.selectMany(group.nodes, event.shiftKey || event.ctrlKey || event.metaKey);
    this.capture(event);
    this.loose.set(null);
    this.gesture = { kind: 'move', id: event.pointerId, x: event.clientX, y: event.clientY, drag: `d${++drags}` };
  }

  protected onRenamed(groupId: string, title: string | null): void {
    if (this.renaming() !== groupId) return;
    this.renaming.set(null);
    if (title !== null) this.host.renameGroup(groupId, title);
    this.element.nativeElement.focus();
  }

  private closePopups(): void {
    if (this.palette()) this.palette.set(null);
    if (this.menu()) this.menu.set(null);
  }

  private openMenu(clientX: number, clientY: number): void {
    const under = this.element.nativeElement.ownerDocument.elementFromPoint(clientX, clientY) as HTMLElement | null;
    const nodeId = under?.closest<HTMLElement>('[data-node-id]')?.dataset['nodeId'] ?? null;
    const groupId = under?.closest<HTMLElement>('[data-group]')?.dataset['group'] ?? null;
    if (nodeId && !this.host.selection().has(nodeId)) this.host.select(nodeId, false);
    const rect = this.element.nativeElement.getBoundingClientRect();
    this.menu.set({ x: clientX - rect.left, y: clientY - rect.top, at: this.toCanvas(clientX, clientY), groupId });
  }

  protected closePalette(): void {
    this.palette.set(null);
    this.element.nativeElement.focus();
  }

  protected onBackgroundDown(event: PointerEvent): void {
    this.element.nativeElement.focus();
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

  protected onGrab(nodeId: string, event: PointerEvent): void {
    this.element.nativeElement.focus();
    this.closePopups();
    const selected = this.host.selection().has(nodeId);
    if (event.shiftKey || event.ctrlKey || event.metaKey) this.host.select(nodeId, true);
    else if (!selected) this.host.select(nodeId, false);
    this.capture(event);
    this.loose.set(null);
    this.gesture = { kind: 'move', id: event.pointerId, x: event.clientX, y: event.clientY, drag: `d${++drags}` };
  }

  protected onPortPress(press: PortPress): void {
    this.element.nativeElement.focus();
    this.palette.set(null);
    let from: PortRef = { node: press.node, port: press.port };
    if (press.side === 'in') {
      // Dragging a linked input detaches its wire so it can be dropped elsewhere or discarded.
      const link = this.host.rawLinks().find((l) => l.to.node === press.node && l.to.port === press.port);
      if (!link) return;
      from = link.from;
      if (press.kind === 'exec') this.host.disconnectOutput(link.from);
      else this.host.disconnectInput(link.to);
    } else if (press.kind === 'exec') {
      // Dragging an already-linked exec output detaches its outgoing wire first.
      const existing = this.host.rawLinks().find((l) => l.from.node === press.node && l.from.port === press.port);
      if (existing) this.host.disconnectOutput(existing.from);
    }
    this.capture(press.event);
    this.gesture = { kind: 'link', id: press.event.pointerId, from };
    this.updateLoose(press.event);
  }

  protected onMove(event: PointerEvent): void {
    this.pointer = { x: event.clientX, y: event.clientY };
    const g = this.gesture;
    if (!g || g.id !== event.pointerId) return;
    if (g.kind === 'box') {
      if (!g.moved && Math.abs(event.clientX - g.x) + Math.abs(event.clientY - g.y) <= 3) return;
      g.moved = true;
      const rect = this.element.nativeElement.getBoundingClientRect();
      this.marquee.set(boxBetween({ x: g.x - rect.left, y: g.y - rect.top }, { x: event.clientX - rect.left, y: event.clientY - rect.top }));
    } else if (g.kind === 'pan') {
      const dx = event.clientX - g.x, dy = event.clientY - g.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) g.moved = true;
      this.view.update((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
      g.x = event.clientX;
      g.y = event.clientY;
    } else if (g.kind === 'move') {
      const zoom = this.view().zoom;
      this.host.moveNodes(this.host.selection(), (event.clientX - g.x) / zoom, (event.clientY - g.y) / zoom, g.drag);
      g.x = event.clientX;
      g.y = event.clientY;
    } else {
      this.updateLoose(event);
    }
  }

  protected onUp(event: PointerEvent): void {
    const g = this.gesture;
    if (g?.kind !== 'link') this.loose.set(null);
    if (!g || g.id !== event.pointerId) return;
    this.gesture = null;
    if (g.kind === 'box') {
      this.marquee.set(null);
      if (!g.moved) {
        if (!g.add) this.host.selectNone();
        return;
      }
      const box = boxBetween(this.toCanvas(g.x, g.y), this.toCanvas(event.clientX, event.clientY));
      this.host.selectMany(this.host.nodesIn(box), g.add);
    }
    if (g.kind === 'pan' && !g.moved && g.button === 2) this.openMenu(event.clientX, event.clientY);
    if (g.kind === 'link') {
      this.loose.set(null);
      const target = this.portAt(event.clientX, event.clientY);
      if (target?.side === 'in') {
        const refused = this.host.connect(g.from, { node: target.node, port: target.port });
        if (refused) this.notice.emit(refused);
      }
    }
  }

  protected onWheel(event: WheelEvent): void {
    event.preventDefault();
    if (this.menu()) this.menu.set(null);
    const rect = this.element.nativeElement.getBoundingClientRect();
    const px = event.clientX - rect.left, py = event.clientY - rect.top;
    this.view.update((v) => {
      const zoom = Math.min(Math.max(v.zoom * Math.exp(-event.deltaY * 0.0015), 0.25), 2);
      const k = zoom / v.zoom;
      return { zoom, x: px - (px - v.x) * k, y: py - (py - v.y) * k };
    });
  }

  protected onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    if (!this.gesture && event.button !== 2) this.openMenu(this.pointer.x || event.clientX, this.pointer.y || event.clientY);
  }

  protected onKey(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return;
    const mod = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();
    if (event.key === 'Delete' || event.key === 'Backspace') this.host.removeSelected();
    else if (mod && key === 'z' && event.shiftKey) this.host.redo();
    else if (mod && key === 'z') this.host.undo();
    else if (mod && key === 'y') this.host.redo();
    else if (mod && key === 'c') this.host.copy();
    else if (mod && key === 'v') this.host.paste();
    else if (mod && key === 'd') this.host.duplicate();
    else if (mod && key === 'a') this.host.selectAll();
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
    const a = this.host.portPosition(g.from, 'out');
    if (!a) return;
    this.loose.set({
      path: linkPath(a, this.toCanvas(event.clientX, event.clientY)),
      color: this.host.portColor(g.from),
      exec: this.host.isExecPort(g.from),
    });
  }

  private portAt(clientX: number, clientY: number): { node: string; port: string; side: string } | null {
    const el = (this.element.nativeElement.ownerDocument.elementFromPoint(clientX, clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-port]');
    if (!el) return null;
    return { node: el.dataset['node']!, port: el.dataset['port']!, side: el.dataset['side']! };
  }

  private capture(event: PointerEvent): void {
    try {
      this.element.nativeElement.setPointerCapture(event.pointerId);
    } catch {
      // A pointer that is gone cannot be captured.
    }
  }
}
