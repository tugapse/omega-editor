import { quat, vec3 } from 'gl-matrix';
import { Transform } from 'omega-game-engine';

/** Never quite straight nor folded shut, so which way it bends is not lost. */
const MARGIN = 1e-3;

/** Turns two bones (thigh and shin, arm and forearm) so that what hangs from them reaches a place. */
export class TwoBoneIk {
  /**
   * @param top The first bone.
   * @param middle The one that bends: knee or elbow.
   * @param end What is pulled. It keeps its own direction, so a foot stays flat.
   * @param target World position; out of reach, the limb stretches towards it.
   * @param bend World axis to bend about when the limb is straight.
   */
  static reach(top: Transform, middle: Transform, end: Transform, target: vec3, bend: vec3 = vec3.fromValues(1, 0, 0)): void {
    const kept = end.worldRotationQuat;
    const a = vec3.clone(top.worldPosition), b = vec3.clone(middle.worldPosition), c = vec3.clone(end.worldPosition);
    const upper = vec3.distance(a, b), lower = vec3.distance(b, c);
    if (upper < 1e-6 || lower < 1e-6) return;
    const margin = MARGIN * (upper + lower);
    const far = Math.min(Math.max(vec3.distance(a, target), Math.abs(upper - lower) + margin), upper + lower - margin);

    // Bends the middle until the end is as far as the target.
    const back = vec3.subtract(vec3.create(), a, b), forth = vec3.subtract(vec3.create(), c, b);
    const axis = vec3.cross(vec3.create(), back, forth);
    if (vec3.length(axis) < 1e-4 * upper * lower) TwoBoneIk.across(axis, back, bend);
    vec3.normalize(axis, axis);
    const wanted = Math.acos(Math.min(1, Math.max(-1, (upper * upper + lower * lower - far * far) / (2 * upper * lower))));
    TwoBoneIk.turn(middle, quat.setAxisAngle(quat.create(), axis, wanted - vec3.angle(back, forth)));

    // Turns the whole limb towards it.
    const now = vec3.subtract(vec3.create(), end.worldPosition, a), to = vec3.subtract(vec3.create(), target, a);
    if (vec3.length(to) > 1e-6) TwoBoneIk.turn(top, quat.rotationTo(quat.create(), vec3.normalize(now, now), vec3.normalize(to, to)));

    end.worldRotationQuat = kept;
    end.updateMatrices();
  }

  /** An axis at right angles to a bone, as near to another as can be. */
  private static across(out: vec3, bone: vec3, near: vec3): void {
    const along = vec3.normalize(vec3.create(), bone);
    vec3.scaleAndAdd(out, near, along, -vec3.dot(near, along));
    if (vec3.length(out) < 1e-3) vec3.cross(out, along, Math.abs(along[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1]);
  }

  private static turn(bone: Transform, by: quat): void {
    bone.worldRotationQuat = quat.multiply(quat.create(), by, bone.worldRotationQuat);
    bone.updateMatrices();
  }
}
