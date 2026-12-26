import { Scene, SceneEntity, SkinnedMeshData, SkinnedMeshRendererBehaviour } from 'omega-game-engine';
import { BoneInfluence } from 'src/editor/viewport/skeleton/bone-influence';
import { SkeletonFinder } from 'src/editor/viewport/skeleton/skeleton-finder';
import { SkeletonGizmo } from 'src/editor/viewport/skeleton/skeleton-gizmo';

/** A level with a wall and a character: Hips > Arm > Hand; vertices follow the arm and the hand only. */
function level() {
  const scene = new Scene(), at: Record<string, SceneEntity> = {};
  const add = (name: string, parent?: string) => {
    const e = (at[name] = new SceneEntity(name));
    if (parent) e.transform.setParent(at[parent].transform);
    (scene.objects as SceneEntity[]).push(e);
    e.scene = scene;
    return e;
  };
  add('Level');
  add('Wall', 'Level');
  add('Man', 'Level');
  add('Hips', 'Man');
  add('Arm', 'Hips');
  add('Hand', 'Arm');
  add('Mesh', 'Man');
  const skin = new SkinnedMeshRendererBehaviour(null as unknown as WebGL2RenderingContext);
  skin.boneIds = ['Hand', 'Hips', 'Arm'].map((n) => at[n].uuid);
  const data = new SkinnedMeshData([]);
  data.joints = new Uint16Array([2, 0, 1, 0, 0, 0, 0, 0]);
  data.weights = new Float32Array([0.6, 0.4, 0, 0, 1, 0, 0, 0]);
  skin.mesh = { meshData: data } as unknown as typeof skin.mesh;
  at['Mesh'].addBehaviour(skin);
  return { scene, at, skin };
}

describe('SkeletonFinder', () => {
  it('finds it from the character, a bone or a mesh, and not from what is around', () => {
    const { scene, at } = level();
    for (const name of ['Man', 'Hips', 'Hand', 'Mesh']) expect(SkeletonFinder.find(scene, at[name])?.root).withContext(name).toBe(at['Man']);
    for (const name of ['Level', 'Wall']) expect(SkeletonFinder.find(scene, at[name])).withContext(name).toBeNull();
  });

  it('looks again when the selection changes', () => {
    const { at } = level(), finder = new SkeletonFinder();
    expect(finder.of(at['Arm'])).toBe(finder.of(at['Arm']));
    expect(finder.of(at['Wall'])).toBeNull();
    expect(finder.of(null)).toBeNull();
  });
});

describe('BoneInfluence', () => {
  it('tells a bone from those it carries', () => {
    const { scene, at, skin } = level(), skeleton = SkeletonFinder.find(scene, at['Man'])!;
    const of = (name: string) => BoneInfluence.of(skeleton, skin, at[name]);
    expect([of('Hips').own, of('Hips').carried[0]]).toEqual([1, 0b101]);
    expect([of('Arm').own, of('Arm').carried[0]]).toEqual([2, 0b001]);
    expect([of('Hand').own, of('Hand').carried[0]]).toEqual([0, 0]);
  });

  it('knows a bone no vertex follows', () => {
    const { scene, at } = level(), skeleton = SkeletonFinder.find(scene, at['Man'])!;
    expect(['Hips', 'Arm', 'Hand'].map((n) => BoneInfluence.movesMesh(skeleton, at[n]))).toEqual([false, true, true]);
  });
});

describe('SkeletonGizmo', () => {
  it('makes the joints of a far character smaller', () => {
    expect(SkeletonGizmo.jointRadius([80, 90, 5])).toBe(5);
    expect(SkeletonGizmo.jointRadius([20, 20, 20])).toBeCloseTo(2.8);
    expect(SkeletonGizmo.jointRadius([2, 3])).toBe(1.5);
    expect(SkeletonGizmo.jointRadius([])).toBe(5);
  });
});
