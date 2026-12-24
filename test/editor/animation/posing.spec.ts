import { mat4, quat, vec3 } from 'gl-matrix';
import { SceneEntity, SkinnedMeshRendererBehaviour, Transform } from 'omega-game-engine';
import { BoneNames } from 'src/editor/animation/pose/bone-names';
import { PoseCopy } from 'src/editor/animation/pose/pose-copy';
import { PoseSkeleton } from 'src/editor/animation/pose/pose-skeleton';
import { TwoBoneIk } from 'src/editor/animation/pose/two-bone-ik';

/** A body with two arms of three joints; the right one's axes point another way, as models have them. */
function man() {
  const root = new SceneEntity('Man'), mesh = new SceneEntity('Mesh'), bones: Record<string, SceneEntity> = {};
  mesh.transform.setParent(root.transform);
  const bone = (name: string, parent: SceneEntity, at: vec3, turn: [number, number, number] = [0, 0, 0]) => {
    const e = (bones[name] = new SceneEntity(name));
    e.transform.setParent(parent.transform);
    e.transform.setLocalRotation(...turn);
    e.transform.worldPosition = at;
    e.transform.updateMatrices();
    return e;
  };
  const hips = bone('Hips', root, [0, 1, 0]);
  for (const [side, x, turn] of [['Left', 1, [0, 0, 0]], ['Right', -1, [180, 0, 35]]] as const) {
    const arm = bone(`${side}Arm`, hips, [0.2 * x, 1.5, 0], [...turn]);
    const fore = bone(`${side}ForeArm`, arm, [0.5 * x, 1.5, 0]);
    bone(`${side}Hand`, fore, [0.8 * x, 1.5, 0]);
  }
  const skin = new SkinnedMeshRendererBehaviour(null as unknown as WebGL2RenderingContext);
  skin.boneIds = Object.values(bones).map((b) => b.uuid);
  (skin as unknown as { inverseBindMatrices: mat4[] }).inverseBindMatrices = Object.values(bones).map((b) => mat4.invert(mat4.create(), b.transform.modelMatrix)!);
  mesh.addBehaviour(skin);
  // Somewhere in the world, turned.
  root.transform.setLocalPosition(5, 0, 2);
  root.transform.setLocalRotation(0, 70, 0);
  root.transform.updateMatrices();
  return { root, bones, skeleton: PoseSkeleton.of(root)! };
}

/** Where a bone is, as the character sees it. */
const seen = (root: SceneEntity, bone: SceneEntity) => [...vec3.transformMat4(vec3.create(), bone.transform.worldPosition, mat4.invert(mat4.create(), root.transform.modelMatrix)!)];
const expectNear = (a: ArrayLike<number>, b: ArrayLike<number>, digits = 3) => Array.from(a).forEach((v, i) => expect(v).withContext(`part ${i}`).toBeCloseTo(b[i], digits));
const turnBone = (t: Transform, ...by: [number, number, number]) => { t.rotate(...by); t.updateMatrices(); };

describe('BoneNames', () => {
  it('finds the other side in the ways models write it', () => {
    const pairs = { LeftArm: 'RightArm', 'mixamorig:RightHand': 'mixamorig:LeftHand', arm_l: 'arm_r', 'hand.R': 'hand.L', 'Bip01 L Thigh': 'Bip01 R Thigh', 'LEFT LEG': 'RIGHT LEG' };
    for (const [name, other] of Object.entries(pairs)) {
      expect(BoneNames.mirrored(name)).toBe(other);
      expect(BoneNames.mirrored(other)).toBe(name);
    }
    for (const name of ['Hips', 'Skull', 'Collar', 'Spine1']) expect(BoneNames.mirrored(name)).toBe(name);
  });
});

describe('PoseSkeleton', () => {
  it('has the bones of the meshes under an entity, and what each hangs from', () => {
    const { skeleton, bones, root } = man();
    expect(skeleton.bones.length).toBe(7);
    expect(skeleton.parentOf(bones['LeftHand'])).toBe(bones['LeftForeArm']);
    expect(skeleton.parentOf(bones['Hips'])).toBeNull();
    expect(skeleton.has(root)).toBeFalse();
    expect(PoseSkeleton.of(new SceneEntity('Box'))).toBeNull();
  });
});

describe('PoseCopy', () => {
  it('puts a pose back, and the model\'s own', () => {
    const { skeleton, bones, root } = man();
    const rest = seen(root, bones['LeftHand']);
    turnBone(bones['LeftArm'].transform, 10, 20, 60);
    bones['Hips'].transform.setLocalPosition(0, 0.6, 0.1);
    root.transform.updateMatrices();
    const hand = seen(root, bones['LeftHand']), pose = PoseCopy.of(skeleton);
    PoseCopy.reset(skeleton);
    expectNear(seen(root, bones['LeftHand']), rest);
    pose.apply(skeleton);
    expectNear(seen(root, bones['LeftHand']), hand);
  });

  it('swaps left and right although the bones\' axes differ', () => {
    const { skeleton, bones, root } = man();
    turnBone(bones['LeftArm'].transform, 10, 20, 60);
    turnBone(bones['LeftForeArm'].transform, 0, 50, 0);
    turnBone(bones['Hips'].transform, 0, 15, 5);
    bones['Hips'].transform.setLocalPosition(0.3, 0.9, 0);
    root.transform.updateMatrices();
    const mirror = ([x, y, z]: number[]) => [-x, y, z];
    const left = seen(root, bones['LeftHand']), right = seen(root, bones['RightHand']);
    PoseCopy.of(skeleton).applyMirrored(skeleton);
    expectNear(seen(root, bones['RightHand']), mirror(left));
    expectNear(seen(root, bones['LeftHand']), mirror(right));
    // Mirrored twice, it is what it was.
    PoseCopy.of(skeleton).applyMirrored(skeleton);
    expectNear(seen(root, bones['LeftHand']), left);
  });
});

describe('TwoBoneIk', () => {
  const limb = man;

  it('takes the hand to a place, with the bones as long as they are and the hand facing the same way', () => {
    const { bones } = limb();
    const [arm, fore, hand] = ['LeftArm', 'LeftForeArm', 'LeftHand'].map((n) => bones[n].transform);
    const facing = quat.clone(hand.worldRotationQuat), shoulder = vec3.clone(arm.worldPosition);
    for (const by of [[0.1, 0.2, 0.1], [-0.1, -0.3, 0.05], [0, 0.1, -0.2]] as vec3[]) {
      const target = vec3.add(vec3.create(), shoulder, vec3.add(vec3.create(), [0.05, -0.2, 0.1], by));
      TwoBoneIk.reach(arm, fore, hand, target);
      expectNear(hand.worldPosition, target, 2);
      expect(vec3.distance(arm.worldPosition, fore.worldPosition)).toBeCloseTo(0.3, 3);
      expect(vec3.distance(fore.worldPosition, hand.worldPosition)).toBeCloseTo(0.3, 3);
      expect(Math.abs(quat.dot(hand.worldRotationQuat, facing))).toBeCloseTo(1, 4);
    }
  });

  it('stretches towards what is out of reach', () => {
    const { bones } = limb();
    const [arm, fore, hand] = ['RightArm', 'RightForeArm', 'RightHand'].map((n) => bones[n].transform);
    const shoulder = vec3.clone(arm.worldPosition);
    TwoBoneIk.reach(arm, fore, hand, vec3.add(vec3.create(), shoulder, [0, -9, 0]));
    expectNear(hand.worldPosition, vec3.add(vec3.create(), shoulder, [0, -0.6, 0]), 2);
  });
});
