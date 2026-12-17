/**
 * @interface TreeNode
 * @description Defines the structure for a node within the scene tree, representing an entity in the editor.
 * @template T The type of the underlying object associated with the node.
 */
export interface TreeNode<T> {
  /** A unique identifier for the node. */
  id:string;
  /** The human-readable name of the node. */
  name: string;
  /** The icon identifier associated with the node. */
  icon: string;
  /** Indicates whether the node can be interacted with by the user. */
  isClickable?: boolean;
  /** An array of child nodes belonging to this node. */
  children?: TreeNode<T>[];
  /** The actual data object associated with this scene node. */
  object:T;
  /** The URI pointing to the prefab from which this entity was instantiated. */
  prefabUri?: string;
  /** Indicates if the entity is currently inactive (e.g., greyed out in the tree). */
  inactive?: boolean;
}