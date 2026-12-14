/**
 * @description Defines the available modes for the Gizmo editor tool.
 * These modes dictate the type of transformation (translation, rotation, or scaling)
 * that the user can apply to selected objects in the scene editor.
 */
export enum GizmoMode {
  /**
   * Represents the translation mode, allowing movement along axes.
   */
  Translate = 'translate',
  /**
   * Represents the rotation mode, allowing angular adjustments.
   */
  Rotate = 'rotate',
  /**
   * Represents the scaling mode, allowing resizing of objects.
   */
  Scale = 'scale',
}