import { AnimationClipData, AnimationClipFile } from 'omega-game-engine';
import { ClipEdits, KeyRef } from 'src/editor/animation/model/clip-edits';
import { ClipHistory } from 'src/editor/animation/model/clip-history';
import { TimelineGeometry } from 'src/editor/animation/model/timeline-geometry';

const POSITION = { path: ['Leaf'], component: 'Transform', property: 'position' };
const OPACITY = { path: [], component: 'UiRect', property: 'opacity' };
const key = ClipEdits.keyOf(POSITION);

describe('ClipEdits', () => {
  /** Keys at 0, 0.5 and 1 on the leaf, one at 0.5 on the root. */
  function clip(): AnimationClipData {
    let c = { ...AnimationClipFile.empty('Open'), fps: 10 };
    for (const [time, x] of [[1, 2], [0, 0], [0.5, 1]]) c = ClipEdits.setKey(c, POSITION, time, [x, 0, 0]);
    return ClipEdits.setKey(c, OPACITY, 0.5, 1);
  }
  const times = (c: AnimationClipData, k = key) => ClipEdits.track(c, k)?.keys.map((x) => x.time);
  const at = (...list: number[]): KeyRef[] => list.map((time) => ({ track: key, time }));

  it('keeps keys in order, changes the one that is there, and eases by kind', () => {
    const c = ClipEdits.setKey(clip(), POSITION, 0.5, [9, 9, 9]);
    expect(times(c)).toEqual([0, 0.5, 1]);
    expect(ClipEdits.keyAt(ClipEdits.track(c, key), 0.5)).toEqual({ time: 0.5, value: [9, 9, 9], ease: 'smooth' });
    expect(ClipEdits.defaultEase({ path: [], component: 'Entity', property: 'active' }, true)).toBe('step');
    expect(ClipEdits.defaultEase({ path: [], component: 'SpriteRendererBehaviour', property: 'frame' }, 3)).toBe('step');
  });

  it('moves keys on frames, not before the start, over the ones in the way', () => {
    const moved = ClipEdits.moveKeys(clip(), at(0.5), 0.52);
    expect(times(moved.clip)).toEqual([0, 1]);
    expect(ClipEdits.keyAt(ClipEdits.track(moved.clip, key), 1)!.value).toEqual([1, 0, 0]);
    expect(moved.refs).toEqual(at(1));
    expect(times(ClipEdits.moveKeys(clip(), at(0, 0.5), -5).clip)).toEqual([0, 0.5, 1]);
  });

  it('makes the clip longer for a key after its end, and never shorter than its last', () => {
    expect(ClipEdits.moveKeys(clip(), at(1), 1).clip.duration).toBe(2);
    expect(ClipEdits.setDuration(clip(), 0.2).duration).toBe(1);
    expect(ClipEdits.setDuration(clip(), 3).duration).toBe(3);
  });

  it('takes keys out, and a property with none left', () => {
    const c = ClipEdits.removeKeys(clip(), [...at(0), { track: ClipEdits.keyOf(OPACITY), time: 0.5 }]);
    expect(times(c)).toEqual([0.5, 1]);
    expect(c.tracks.length).toBe(1);
  });

  it('pastes copied keys from a time on', () => {
    const c = clip(), pasted = ClipEdits.paste(c, ClipEdits.copy(c, at(0.5, 1)), 2);
    expect(times(pasted.clip)).toEqual([0, 0.5, 1, 2, 2.5]);
    expect(pasted.refs).toEqual(at(2, 2.5));
    expect(ClipEdits.keyTimes(pasted.clip)).toEqual([0, 0.5, 1, 2, 2.5]);
  });
});

describe('ClipHistory', () => {
  it('undoes a gesture in one step', () => {
    const history = new ClipHistory(), first = AnimationClipFile.empty('A');
    history.open(first);
    history.change({ ...first, fps: 1 }, 'record', 700, 0);
    history.change({ ...first, fps: 2 }, 'record', 700, 100);
    history.change({ ...first, fps: 3 }, 'record', 700, 2000);
    history.undo();
    expect(history.clip()!.fps).toBe(2);
    history.undo();
    expect(history.clip()).toBe(first);
    expect(history.canUndo()).toBe(false);
    history.redo();
    expect(history.clip()!.fps).toBe(2);
  });
});

describe('TimelineGeometry', () => {
  it('goes between seconds and pixels, and labels marks that have room', () => {
    expect(TimelineGeometry.toTime(TimelineGeometry.toX(1.5, 200), 200)).toBeCloseTo(1.5);
    for (const zoom of [20, 200, 4000]) {
      const labels = TimelineGeometry.marks(5, 60, zoom).filter((m) => m.label);
      expect(labels[1].x - labels[0].x).toBeGreaterThanOrEqual(56);
      expect(labels[0].label).toBe('0s');
    }
  });
});
