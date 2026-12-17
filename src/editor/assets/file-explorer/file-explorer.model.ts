/**
 * @fileoverview Defines the data structures for representing file system nodes and context menu actions
 * within the file explorer component.
 */
export interface FileNode {
  /** The human-readable name of the file or directory. */
  name: string;
  /** The full path to the file or directory. */
  path: string;
  /** The type of the node, either 'file' or 'directory'. */
  type: 'file' | 'directory';
  /** The size of the file in bytes (optional). */
  size?: number;
  /** The file extension (e.g., 'js', 'ts') (optional). */
  extension?: string;
  /** An array of child FileNode objects if the node is a directory (optional). */
  children?: FileNode[];
}

/**
 * @interface ContextMenuAction
 * @description Defines the structure for an action item available in a context menu.
 */
export interface ContextMenuAction {
  /** A unique identifier for the action. */
  id: string;
  /** The text label displayed for the action in the menu. */
  label: string;
  /** An optional icon identifier associated with the action. */
  icon?: string;
}