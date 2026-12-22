import { ANY_STATE, AnimatorControllers } from 'omega-game-engine';
import { ControllerEdits } from 'src/editor/animator-controller/controller-edits';
import { GraphGeometry } from 'src/editor/animator-controller/graph-geometry';

describe('GraphGeometry', () => {
  const W = GraphGeometry.width;
  const H = GraphGeometry.height;

  it('puts "any state" to the left of the states', () => {
    const c = AnimatorControllers.fromClips(['A', 'B']);
    const any = GraphGeometry.anyBox(c);
    expect(any.name).toBe(ANY_STATE);
    expect(any.x + W).toBeLessThan(Math.min(...c.states.map((s) => s.position.x)));
  });

  it('cuts an arrow at the edges of its boxes', () => {
    const a = GraphGeometry.arrow({ name: 'A', x: 0, y: 0 }, { name: 'B', x: 400, y: 0 }, 0, 0);
    expect([a.x1, a.y1, a.x2, a.y2]).toEqual([W, H / 2, 400, H / 2]);
    expect(a.angle).toBe(0);
  });

  it('draws two transitions going both ways side by side, and several the same way as one', () => {
    let c = AnimatorControllers.fromClips(['A', 'B']);
    c = ControllerEdits.addTransition(c, 'A', 'B');
    c = ControllerEdits.addTransition(c, 'A', 'B');
    c = ControllerEdits.addTransition(c, 'B', 'A');
    const arrows = GraphGeometry.arrows(c);
    expect(arrows.map((a) => a.index)).toEqual([0, 2]);
    expect(Math.abs(arrows[0].y1 - arrows[1].y2)).toBeCloseTo(2 * GraphGeometry.pairGap);
  });

  it('finds the box under a point', () => {
    const boxes = [{ name: 'A', x: 0, y: 0 }, { name: 'B', x: 200, y: 0 }];
    expect(GraphGeometry.boxAt(boxes, 210, 10)?.name).toBe('B');
    expect(GraphGeometry.boxAt(boxes, 180, 10)).toBeNull();
  });
});
