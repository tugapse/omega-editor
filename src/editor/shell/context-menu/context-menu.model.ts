import { ContextMenuBuilder } from './context-menu-builder';

/**
 * Context menus built from registered options. Each option says where it
 * goes with a path ("Copy", or "Camera/Align with view": every "/" opens a
 * submenu), and when it shows for the thing the menu opened on (the context).
 */
/**
 * @template C The context type on which the menu is built.
 * @interface ContextMenuOption
 * @description Defines a single selectable item or action within a context menu.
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
  /** The action to execute when this option is selected. */
  run: (context: C) => void | Promise<void>;
}

/**
 * One row of a built menu: an option to run, or a submenu.
 * @interface MenuNode
 * @description Represents a node in the final, rendered menu structure.
 */
export interface MenuNode {
  id: string;
  label: string;
  icon?: string;
  shortcut?: string;
  disabled?: boolean;
  separatorBefore?: boolean;
  /** On or off, for a row that says a state; absent on the others. */
  checked?: boolean;
  /** The state is one out of several rows (a dot instead of a tick). */
  radio?: boolean;
  /** A submenu (then there is no run). */
  children?: MenuNode[];
  /** The action to execute if this node is a leaf option. */
  run?: () => void | Promise<void>;
}

/**
 * The options of one kind of context menu (e.g. the Scene Tree's), open to registration.
 * @template C The context type for this registry.
 * @class ContextMenuRegistry
 * @description Manages the collection of options for a specific context menu, allowing registration and building the final menu structure.
 */
export class ContextMenuRegistry<C> {
  private readonly options: ContextMenuOption<C>[] = [];
  private readonly groupIcons = new Map<string, string>();

  /**
   * Adds an option (replacing one with the same id); returns a function that removes it.
   * @param option The option to register.
   * @returns A cleanup function that, when called, unregisters the provided option.
   */
  register(option: ContextMenuOption<C>): () => void {
    this.unregister(option.id);
    this.options.push(option);
    return () => this.unregister(option.id);
  }

  /**
   * Removes an option from the registry by its unique ID.
   * @param id The unique identifier of the option to remove.
   */
  unregister(id: string): void {
    const i = this.options.findIndex((o) => o.id === id);
    if (i >= 0) this.options.splice(i, 1);
  }

  /**
   * Sets the icon for a submenu identified by its path.
   * @param path The path of the submenu (e.g., "Camera").
   * @param icon The Font Awesome icon class string.
   */
  setGroupIcon(path: string, icon: string): void {
    this.groupIcons.set(ContextMenuBuilder.splitPath(path).join('/'), icon);
  }

  /**
   * Builds the final menu structure for the given context using all registered options.
   * @param context The context object.
   * @returns An array of MenuNode objects representing the fully constructed menu.
   */
  build(context: C): MenuNode[] {
    return ContextMenuBuilder.build(this.options, context, this.groupIcons);
  }
}