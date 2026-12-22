import { Affine, Scene, SceneEntity, UiCanvas, UiFactory, UiKind, UiNode, UiRect } from 'omega-game-engine';
import { StageDrag, StageHandle } from 'src/editor/ui/stage/stage-drag';
import { StageMarksBuilder } from 'src/editor/ui/stage/stage-marks';
import { StagePicking } from 'src/editor/ui/stage/stage-picking';
import { StageSnap } from 'src/editor/ui/stage/stage-snap';
import { StageView } from 'src/editor/ui/stage/stage-view';

describe('UI view', () => {
  const none = { x: [], y: [] };
  let scene: Scene, root: SceneEntity, canvas: UiCanvas;
  const VIEW = { width: 1280, height: 720, density: 1, x: 100, y: 50, zoom: 0.5 };

  beforeEach(() => {
    scene = new Scene();
    root = UiFactory.canvas(document.createElement('canvas').getContext('webgl2')!);
    canvas = root.getBehaviour(UiCanvas)!;
    scene.addEntity(root);
  });
  afterEach(() => canvas.destroy());

  const add = (kind: UiKind, parent = root) => UiFactory.addTo(scene, UiFactory.element(kind, kind), parent);
  const node = (e: SceneEntity): UiNode => {
    canvas.fit(VIEW);
    return canvas.nodeOf(e)!;
  };
  const onView = (n: UiNode, u: number, v: number) => Affine.apply(Affine.multiply(canvas.onScreen, n.matrix), u * n.width, v * n.height);
  const drag = (e: SceneEntity, handle: StageHandle, dx: number, dy: number, options = {}) => {
    const d = new StageDrag(node(e), canvas.onScreen, handle, { x: 0, y: 0 }, none);
    e.getBehaviour(UiRect)!.setBox(d.to(dx, dy, options).box, d.parent);
    return node(e);
  };

  it('fits the screen, and zooms about the pointer', () => {
    const view = new StageView(), v = view.viewport({ x: 1280, y: 720 }, 704, 600);
    expect([v.zoom, v.x, v.y]).toEqual([0.5, 32, 120]);
    view.zoomAt(2, 132, 220, v);
    const w = view.viewport({ x: 1280, y: 720 }, 704, 600);
    expect([w.zoom, w.x, w.y]).toEqual([1, -68, 20]);
    view.fit();
    expect(view.viewport({ x: 1280, y: 720 }, 704, 600)).toEqual(v);
  });

  it('moves an element by what the pointer moved, at any zoom', () => {
    const e = add('panel'), before = onView(node(e), 0, 0), after = onView(drag(e, 'move', 40, -10), 0, 0);
    expect([after[0] - before[0], after[1] - before[1]]).toEqual([40, -10]);
  });

  it('moves one that is in a turned parent the way the pointer goes', () => {
    const outer = add('panel'), e = add('button', outer);
    outer.transform.setLocalRotation(0, 0, 90);
    const before = onView(node(e), 0.5, 0.5), after = onView(drag(e, 'move', 30, 0), 0.5, 0.5);
    expect(after[0] - before[0]).toBeCloseTo(30);
    expect(after[1] - before[1]).toBeCloseTo(0);
  });

  it('keeps the opposite corner still while resizing, turned or not', () => {
    for (const angle of [0, 30]) {
      const e = add('panel');
      e.transform.setLocalRotation(0, 0, angle);
      const still = onView(node(e), 1, 1), size = node(e).width, after = drag(e, 'nw', -20, -10, { free: true });
      expect(after.width).toBeGreaterThan(size);
      onView(after, 1, 1).forEach((v, i) => expect(Math.abs(v - still[i])).withContext(`${angle}°`).toBeLessThan(0.3));
    }
  });

  it('keeps the shape with Shift', () => {
    const e = add('panel'), n = drag(e, 'se', 80, 0, { keepRatio: true });
    expect(n.width / n.height).toBeCloseTo(320 / 200);
  });

  it('sticks to the middle and to neighbours within reach, else to whole units', () => {
    const lines = StageSnap.lines({ x: 400, y: 300 }, [{ x: 10, y: 10, width: 50, height: 20 }]);
    const box = { x: 152, y: 60.4, width: 100, height: 40 };
    expect(StageSnap.move(box, lines, 4)).toEqual({ box: { ...box, x: 150, y: 60 }, guides: { x: [200], y: [] } });
    expect(StageSnap.move(box, lines, -1).box.x).toBe(152);
    expect(StageSnap.resize({ x: 12, y: 0, width: 100, height: 40 }, { x: -1, y: 0 }, lines, 4).box).toEqual({ x: 10, y: 0, width: 102, height: 40 });
  });

  it('selects a button, and what is in it once inside', () => {
    const button = add('button'), label = button.transform.children[0].parentEntity!, n = node(button);
    const hits = StagePicking.at([canvas], ...onView(n, 0.5, 0.5));
    expect(hits.map((h) => h.node.entity)).toEqual([label, button]);
    expect(StagePicking.choose(hits, null)!.entity).toBe(button);
    expect(StagePicking.choose(hits, button)!.entity).toBe(button);
    expect(StagePicking.choose(hits, label)!.entity).toBe(label);
    expect(StagePicking.choose(hits, null, true)!.entity).toBe(label);
    expect(StagePicking.at([canvas], 0, 0)).toEqual([]);
  });

  it('offers no handle for a side that follows its content, and no anchors in a layout', () => {
    const list = add('layout'), text = add('text', list);
    text.getBehaviour(UiRect)!.fitHeight = true;
    node(text);
    const marks = StageMarksBuilder.build(VIEW, [canvas], text, null, null);
    expect(marks.handles.map((h) => h.id)).toEqual(['e', 'w']);
    expect(marks.anchors).toEqual([]);
    expect(StageMarksBuilder.build(VIEW, [canvas], list, null, null).anchors.length).toBe(4);
  });
});
