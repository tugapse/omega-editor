import { AnimationClipData, AnimationClipFile, SceneEntity, UiRect } from 'omega-game-engine';
import { AnimatableFields } from 'src/editor/animation/model/animatable-fields';
import { ClipEdits } from 'src/editor/animation/model/clip-edits';
import { AnimationPreviewService } from 'src/editor/animation/preview/animation-preview.service';

const at = (property: string, path: string[] = []) => ({ path, component: 'Transform', property });

describe('AnimationPreviewService', () => {
  let root: SceneEntity, leaf: SceneEntity, preview: AnimationPreviewService, clip: AnimationClipData;

  beforeEach(() => {
    root = new SceneEntity('Door');
    leaf = new SceneEntity('Leaf');
    leaf.transform.setParent(root.transform);
    leaf.transform.setLocalPosition(7, 0, 0);
    preview = new AnimationPreviewService();
    clip = ClipEdits.setKey(AnimationClipFile.empty('Open'), at('position', ['Leaf']), 0, [1, 2, 3]);
  });
  const x = () => leaf.transform.localPosition[0];

  it('shows a clip and puts the scene back', () => {
    preview.show(root, clip, 0);
    expect(x()).toBe(1);
    expect(preview.animates(leaf, 'Transform', 'position')).toBe(true);
    expect(preview.animates(root, 'Transform', 'position')).toBe(false);
    preview.stop();
    expect(x()).toBe(7);
  });

  it('gives a property no longer in the clip its own value back', () => {
    preview.show(root, clip, 0);
    preview.show(root, { ...clip, tracks: [] }, 0);
    expect(x()).toBe(7);
  });

  it('reads the scene as it is saved, also when asked to twice at once', () => {
    preview.show(root, clip, 0);
    const resume = preview.suspend();
    expect(preview.atRest(() => leaf.toJsonObject()['transform'].position[0])).toBe(7);
    expect(x()).toBe(7);
    resume();
    resume();
    expect(x()).toBe(1);
  });

  it('finds what a hand changed, and only that', () => {
    preview.show(root, clip, 0, [leaf]);
    expect(preview.changes([leaf])).toEqual([]);
    leaf.transform.rotate(0, 90, 0);
    leaf.transform.rotate(0, 30, 0);
    const changes = preview.changes([leaf]);
    expect(changes.map((c) => c.target.property)).toEqual(['rotation']);
    // Past a quarter turn a quaternion reads back as other angles: these go on from the ones before.
    expect((changes[0].value as number[]).map(Math.round)).toEqual([0, 120, 0]);
    expect(preview.changes([leaf])).toEqual([]);
    // Its own value comes back although it was not in the clip.
    preview.stop();
    expect(leaf.transform.localRotation[1]).toBeCloseTo(0);
  });
});

describe('AnimatableFields', () => {
  it('lists numbers, switches, points and colours, not texts nor what the engine keeps', () => {
    const entity = new SceneEntity('Panel');
    entity.addBehaviour(new UiRect());
    const names = AnimatableFields.of(entity).map((f) => `${f.component}.${f.property}`);
    expect(names).toContain('Transform.rotation');
    expect(names).toContain('Entity.active');
    expect(names).toContain('UiRect.opacity');
    expect(names).toContain('UiRect.position');
    expect(names.some((n) => /name|uuid|renderLayer|updateInEditor|show/i.test(n))).toBe(false);
  });
});
