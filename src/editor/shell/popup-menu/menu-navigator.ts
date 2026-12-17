import { computed, signal } from '@angular/core';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';

/** Milliseconds the pointer rests on a row before its submenu opens, or the open one gives way. */
export const SUBMENU_DELAY = 180;

/** One open panel: the menu itself (level 0) or a submenu. */
export interface MenuLevel {
  /** Differs for each submenu, so that a new one is placed anew. */
  key: string;
  nodes: MenuNode[];
}

/** What a key did: ran out of menu on a side, picked a row, or stayed inside. */
export type MenuKeyResult = { kind: 'moved' | 'before' | 'after' | 'close' } | { kind: 'pick'; node: MenuNode };

interface Row {
  level: number;
  index: number;
}

/**
 * Where a menu stands: which submenus are open and which row is lit, for the
 * pointer and the keyboard alike. It knows nothing of the page.
 */
export class MenuNavigator {
  private readonly items = signal<MenuNode[]>([]);
  /** The rows whose submenus are open, from the first level down. */
  private readonly open = signal<number[]>([]);
  private readonly lit = signal<Row | null>(null);
  private timer: ReturnType<typeof setTimeout> | null = null;

  readonly levels = computed<MenuLevel[]>(() => {
    const levels: MenuLevel[] = [{ key: '', nodes: this.items() }];
    for (const index of this.open()) {
      const node = levels.at(-1)!.nodes[index];
      if (!node?.children) break;
      levels.push({ key: `${levels.at(-1)!.key}/${node.id}`, nodes: node.children });
    }
    return levels;
  });

  /** Starts over with a menu; `first` lights its first row (opened from the keyboard). */
  reset(items: MenuNode[], first = false): void {
    this.cancel();
    this.items.set(items);
    this.open.set([]);
    this.lit.set(null);
    if (first) this.light(0, this.step(items, -1, 1));
  }

  /** The row is lit: the pointer or the keyboard is on it, or its submenu is open. */
  isLit(level: number, index: number): boolean {
    const lit = this.lit();
    if (lit?.level === level) return lit.index === index;
    return this.isOpen(level, index);
  }

  isOpen(level: number, index: number): boolean {
    return this.open()[level] === index;
  }

  /** The open row of a level, which its submenu is placed beside. */
  openRow(level: number): number | undefined {
    return this.open()[level];
  }

  // --- pointer ---

  /**
   * The pointer is on a row. Its submenu opens after a moment, and so does an
   * open one close: the pointer may cross other rows on its way there.
   */
  hover(level: number, index: number): void {
    this.cancel();
    this.lit.set({ level, index });
    const node = this.levels()[level]?.nodes[index];
    if (this.isOpen(level, index)) return;
    if (!node?.children && this.open().length <= level) return;
    this.timer = setTimeout(() => this.show(level, index), SUBMENU_DELAY);
  }

  /** The pointer left the menu. An open submenu stays. */
  leave(): void {
    this.cancel();
    this.lit.set(null);
  }

  /** Opens a row's submenu, or closes the one open at that level when it has none. */
  show(level: number, index: number): void {
    this.cancel();
    const node = this.levels()[level]?.nodes[index];
    const open = this.open().slice(0, level);
    this.open.set(MenuNavigator.usable(node) && node.children ? [...open, index] : open);
  }

  // --- keyboard ---

  /** Answers a key; null when the menu has no use for it. */
  key(event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey'>): MenuKeyResult | null {
    const row = this.current();
    const nodes = this.levels()[row.level].nodes;
    switch (event.key) {
      case 'ArrowDown':
        return this.move(row.level, this.step(nodes, row.index, 1));
      case 'ArrowUp':
        return this.move(row.level, this.step(nodes, row.index < 0 ? 0 : row.index, -1));
      case 'Home':
        return this.move(row.level, this.step(nodes, -1, 1));
      case 'End':
        return this.move(row.level, this.step(nodes, 0, -1));
      case 'ArrowRight':
        return this.enter(row) ? { kind: 'moved' } : { kind: 'after' };
      case 'ArrowLeft':
        return this.back(row.level) ? { kind: 'moved' } : { kind: 'before' };
      case 'Escape':
        return this.back(row.level) ? { kind: 'moved' } : { kind: 'close' };
      case 'Enter':
      case ' ': {
        const node = nodes[row.index];
        if (!MenuNavigator.usable(node)) return { kind: 'moved' };
        if (node.children) return this.enter(row), { kind: 'moved' };
        return { kind: 'pick', node };
      }
    }
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return null;
    const found = this.startingWith(nodes, event.key, row.index);
    return found < 0 ? { kind: 'moved' } : this.move(row.level, found);
  }

  /** Where the keyboard is: the lit row, or above the first one of the deepest open panel. */
  private current(): Row {
    return this.lit() ?? { level: this.levels().length - 1, index: -1 };
  }

  private move(level: number, index: number): MenuKeyResult {
    this.cancel();
    this.open.update((open) => open.slice(0, level));
    this.light(level, index);
    return { kind: 'moved' };
  }

  private light(level: number, index: number): void {
    if (index >= 0) this.lit.set({ level, index });
  }

  /** Goes into the row's submenu. */
  private enter({ level, index }: Row): boolean {
    const node = this.levels()[level].nodes[index];
    if (!MenuNavigator.usable(node) || !node.children) return false;
    this.show(level, index);
    this.light(level + 1, this.step(node.children, -1, 1));
    return true;
  }

  /** Closes the submenu the keyboard is in. */
  private back(level: number): boolean {
    if (!level) return false;
    this.cancel();
    const parent = this.open()[level - 1];
    this.open.update((open) => open.slice(0, level - 1));
    this.lit.set({ level: level - 1, index: parent });
    return true;
  }

  /** The next usable row in a direction, around the ends; -1 when there is none. */
  private step(nodes: MenuNode[], from: number, by: 1 | -1): number {
    for (let i = 1; i <= nodes.length; i++) {
      const index = (((from + by * i) % nodes.length) + nodes.length) % nodes.length;
      if (MenuNavigator.usable(nodes[index])) return index;
    }
    return -1;
  }

  /** The next usable row whose name starts with a letter, accents aside. */
  private startingWith(nodes: MenuNode[], letter: string, from: number): number {
    const plain = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    for (let i = 1; i <= nodes.length; i++) {
      const index = (from + i + nodes.length) % nodes.length;
      if (MenuNavigator.usable(nodes[index]) && plain(nodes[index].label).startsWith(plain(letter))) return index;
    }
    return -1;
  }

  private cancel(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }

  private static usable(node: MenuNode | undefined): node is MenuNode {
    return !!node && !node.disabled;
  }
}
