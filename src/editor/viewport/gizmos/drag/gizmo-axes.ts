import { vec3 } from 'gl-matrix';
import { Transform } from 'omega-game-engine';
import { TransformSpace } from '../../scene-editor/transform-space.enum';

/** An axis of the gizmo: x, y or z. */
export type AxisIndex = 0 | 1 | 2;

/** The directions of the gizmo's handles. */
export class GizmoAxes {
  /**
   * The unit vector of an axis, before any rotation.
   * @param index The axis.
   * @returns A new vector.
   */
  static unit(index: AxisIndex): vec3 {
    const axis = vec3.create();
    axis[index] = 1;
    return axis;
  }

  /**
   * An axis as the gizmo draws it, in the world. Always of length 1: the
   * entity's scale does not count.
   * @param transform The entity's transform.
   * @param space The space the gizmo works in.
   * @param index The axis.
   * @returns A new vector.
   */
  static world(transform: Transform, space: TransformSpace, index: AxisIndex): vec3 {
    const axis = GizmoAxes.unit(index);
    if (space === TransformSpace.World) return axis;
    vec3.transformQuat(axis, axis, transform.worldRotationQuat);
    return vec3.normalize(axis, axis);
  }

  /**
   * The axes named at the end of a handle: "translateXZ" gives 0 and 2.
   * @param handle The handle's name.
   * @returns The axes, in order.
   */
  static of(handle: string): AxisIndex[] {
    const letters = /[XYZ]+$/.exec(handle)?.[0] ?? '';
    return [...letters].map((letter) => 'XYZ'.indexOf(letter) as AxisIndex);
  }
}
