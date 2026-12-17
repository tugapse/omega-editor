import { ContextMenuOption, MenuNode } from './context-menu.model';

export const DEFAULT_ORDER = 100;

/** Builds the menus from their registered items. */
export class ContextMenuBuilder {
  /**
   * The labels of a path, without empty parts ("A//B/" is "A", "B").
   * @param path The path string to split.
   * @returns An array of non-empty path segments.
   */
  static splitPath(path: string): string[] {
    return path.split('/').map((p) => p.trim()).filter((p) => p.length > 0);
  }

  /**
   * The menu for `context`: the visible options in order, grouped into
   * submenus by their paths. A submenu sits where its first option would.
   * @template C The context type.
   * @param options An array of registered context menu options.
   * @param context The specific context object for which the menu is being built.
   * @param groupIcons A map providing icons for specific menu paths (submenus).
   * @returns An array of MenuNode objects representing the final menu structure.
   */
  static build<C>(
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
      const labels = ContextMenuBuilder.splitPath(option.path);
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
}
