export interface TreeNode<T> {
  id:string;
  name: string;
  icon: string;
  isClickable?: boolean;
  children?: TreeNode<T>[];
  object:T;
  /** The entity was placed from a prefab (its prefabUri). */
  prefabUri?: string;
  /** The entity is not active (greyed in the tree). */
  inactive?: boolean;
}
