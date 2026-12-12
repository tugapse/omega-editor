/**
 * Context menus built from registered options. Each option says where it
 * goes with a path ("Copy", or "Camera/Align with view": every "/" opens a
 * submenu), and when it shows for the thing the menu opened on (the context).
 */
export interface ContextMenuOption<C> {
  /** Unique within its registry. */
  id: string;
  /** Labels from the top menu down to the option, separated by "/". */
  path: string;
  /** Font Awesome icon class, e.g. 'fa-copy'. */
  icon?: string;
  /** Shown on the right, e.g. 'Ctrl+C' (for information only). */
  shortcut?: string;
  /** Lower comes first (default 100); equal orders keep registration order. */
  order?: number;
  /** Draws a line above the option. */
  separatorBefore?: boolean;
  /** Whether the option is in the menu for this context (default: always). */
  visible?: (context: C) => boolean;
  /** Whether it can be picked now (default: yes); shown greyed out otherwise. */
  enabled?: (context: C) => boolean;
  run: (context: C) => void | Promise<void>;
}

/** One row of a built menu: an option to run, or a submenu. */
export interface MenuNode {
  id: string;
  label: string;
  icon?: string;
  shortcut?: string;
  disabled?: boolean;
  separatorBefore?: boolean;
  /** A submenu (then there is no run). */
  children?: MenuNode[];
  run?: () => void | Promise<void>;
}

const DEFAULT_ORDER = 100;

/** The labels of a path, without empty parts ("A//B/" is "A", "B"). */
export function splitMenuPath(path: string): string[] {
  return path.split('/').map((p) => p.trim()).filter((p) => p.length > 0);
}

/**
 * The menu for `context`: the visible options in order, grouped into
 * submenus by their paths. A submenu sits where its first option would.
 */
export function buildMenu<C>(
  options: readonly ContextMenuOption<C>[],
  context: C,
  groupIcons: ReadonlyMap<string, string> = new Map(),
): MenuNode[] {
  const visible = options
    .map((option, index) => ({ option, index }))
    .filter(({ option }) => option.visible?.(context) ?? true)
    .sort((a, b) => (a.option.order ?? DEFAULT_ORDER) - (b.option.order ?? DEFAULT_ORDER) || a.index - b.index);

  const root: MenuNode[] = [];
  for (const { option } of visible) {
    const labels = splitMenuPath(option.path);
    if (!labels.length) continue;
    let level = root;
    let groupPath = '';
    for (const label of labels.slice(0, -1)) {
      groupPath = groupPath ? `${groupPath}/${label}` : label;
      let group = level.find((n) => n.children && n.label === label);
      if (!group) {
        group = { id: `group:${groupPath}`, label, icon: groupIcons.get(groupPath), children: [] };
        if (option.separatorBefore && level === root) group.separatorBefore = true;
        level.push(group);
      }
      level = group.children!;
    }
    level.push({
      id: option.id,
      label: labels[labels.length - 1],
      icon: option.icon,
      shortcut: option.shortcut,
      separatorBefore: labels.length === 1 ? option.separatorBefore : undefined,
      disabled: !(option.enabled?.(context) ?? true),
      run: () => option.run(context),
    });
  }
  return root;
}

/** The options of one kind of context menu (e.g. the Scene Tree's), open to registration. */
export class ContextMenuRegistry<C> {
  private readonly options: ContextMenuOption<C>[] = [];
  private readonly groupIcons = new Map<string, string>();

  /** Adds an option (replacing one with the same id); returns a function that removes it. */
  register(option: ContextMenuOption<C>): () => void {
    this.unregister(option.id);
    this.options.push(option);
    return () => this.unregister(option.id);
  }

  unregister(id: string): void {
    const i = this.options.findIndex((o) => o.id === id);
    if (i >= 0) this.options.splice(i, 1);
  }

  /** The icon of a submenu, by its path ("Camera"). */
  setGroupIcon(path: string, icon: string): void {
    this.groupIcons.set(splitMenuPath(path).join('/'), icon);
  }

  /** The menu for `context` (empty when no option shows). */
  build(context: C): MenuNode[] {
    return buildMenu(this.options, context, this.groupIcons);
  }
}
