/**
 * @description Defines the possible coordinate spaces for transformations within the editor.
 * This enum dictates whether transformations are relative to the object's local space or the global world space.
 */
export enum TransformSpace {
  /**
   * Represents the local coordinate space of an object.
   */
  Local = 'Local',
  /**
   * Represents the global coordinate space of the scene.
   */
  World = 'World'
}