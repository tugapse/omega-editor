import { quat, vec3 } from 'gl-matrix';
import { Camera, CanvasViewport, SceneEntity, Transform } from 'omega-game-engine';
import { TransformSpace } from 'src/editor/viewport/scene-editor/transform-space.enum';
import { AxisIndex } from 'src/editor/viewport/gizmos/drag/gizmo-axes';
import { DEFAULT_SNAP, GizmoSnap } from 'src/editor/viewport/gizmos/drag/gizmo-snap';
import { GizmoView, ScreenPoint } from 'src/editor/viewport/gizmos/drag/gizmo-view';
import { ROTATE_RING_RADIUS, RotateDrag } from 'src/editor/viewport/gizmos/drag/rotate-drag';
import { ScaleDrag } from 'src/editor/viewport/gizmos/drag/scale-drag';
import { TranslateDrag } from 'src/editor/viewport/gizmos/drag/translate-drag';

const DISTANCES = [5, 50, 500];
const { Local, World } = TransformSpace;

describe('Gizmo drags', () => {
  const size = [CanvasViewport.rendererWidth, CanvasViewport.rendererHeight];

  beforeAll(() => {
    CanvasViewport.rendererWidth = 1200;
    CanvasViewport.rendererHeight = 800;
  });

  afterAll(() => {
    [CanvasViewport.rendererWidth, CanvasViewport.rendererHeight] = size;
  });

  /** A camera that looks at the origin from a direction, at a distance. */
  function viewFrom(direction: [number, number, number], distance: number): GizmoView {
    const camera = new Camera();
    camera.aspectRatio = 1.5;
    camera.nearPlane = 0.1;
    camera.farPlane = 5000;
    const eye = vec3.normalize(vec3.create(), direction);
    vec3.scale(eye, eye, distance);
    camera.transform.setLocalPosition(eye[0], eye[1], eye[2]);
    camera.transform.lookAt(vec3.create());
    camera.refreshMatrices();
    return new GizmoView(camera);
  }

  const entity = (scale = 1): Transform => {
    const { transform } = new SceneEntity('Entity');
    transform.setLocalScale(scale, scale, scale);
    return transform;
  };
  const moved = (from: ScreenPoint, x: number, y: number) => ({ x: from.x + x, y: from.y + y });

  /** The pixel of a point of the gizmo. */
  const handle = (view: GizmoView, t: Transform, at: [number, number, number]): ScreenPoint => {
    const k = view.gizmoSize(t.worldPosition);
    return view.toScreen(vec3.scaleAndAdd(vec3.create(), t.worldPosition, at, k))!;
  };

  describe('moving', () => {
    for (const distance of DISTANCES)
      for (const scale of [0.1, 1, 7])
        it(`keeps the entity under the mouse from ${distance} m, at scale ${scale}`, () => {
          const view = viewFrom([0, 0, 1], distance);
          const t = entity(scale);
          const from = view.toScreen(t.worldPosition)!;
          const pressed = handle(view, t, [1, 0, 0]);
          new TranslateDrag(t, pressed, view, Local, [0]).moveTo(view, moved(pressed, 300, 40));
          const now = view.toScreen(t.worldPosition)!;
          expect(now.x - from.x).toBeCloseTo(300, 0);
          expect(now.y - from.y).toBeCloseTo(0, 0);
        });

    it('follows the mouse along an axis that goes into the distance', () => {
      for (const distance of DISTANCES) {
        const view = viewFrom([1, 0.8, 1], distance);
        const t = entity();
        const from = view.toScreen(t.worldPosition)!;
        const d = view.screenDirection(t.worldPosition, vec3.fromValues(0, 0, 1))!;
        const n = Math.hypot(d.x, d.y);
        const pressed = handle(view, t, [0, 0, 1]);
        const drag = new TranslateDrag(t, pressed, view, World, [2]);
        drag.moveTo(view, moved(pressed, (d.x / n) * 120, (d.y / n) * 120));
        const now = view.toScreen(t.worldPosition)!;
        expect(Math.hypot(now.x - from.x, now.y - from.y)).toBeCloseTo(120, 0);
        expect(t.worldPosition[0]).toBeCloseTo(0, 3);
      }
    });

    it('follows the mouse on a plane', () => {
      for (const distance of DISTANCES) {
        const view = viewFrom([0.3, 1, 1], distance);
        const t = entity(3);
        const from = view.toScreen(t.worldPosition)!;
        const pressed = handle(view, t, [0.3, 0, 0.3]);
        new TranslateDrag(t, pressed, view, Local, [0, 2]).moveTo(view, moved(pressed, 150, 60));
        const now = view.toScreen(t.worldPosition)!;
        expect(now.x - from.x).toBeCloseTo(150, 0);
        expect(now.y - from.y).toBeCloseTo(60, 0);
        expect(t.worldPosition[1]).toBeCloseTo(0, 3);
      }
    });

    it('stays under the mouse when the camera moves away during the drag', () => {
      const near = viewFrom([0, 0, 1], 5);
      const far = viewFrom([0, 0, 1], 50);
      const t = entity();
      const pressed = handle(near, t, [1, 0, 0]);
      const drag = new TranslateDrag(t, pressed, near, World, [0]);
      drag.moveTo(near, moved(pressed, 200, 0));
      const before = near.toScreen(t.worldPosition)!;
      drag.moveTo(far, moved(pressed, 200, 0));
      expect(far.toScreen(t.worldPosition)!.x).toBeCloseTo(before.x, 0);
    });

    it('stays where it was past the horizon', () => {
      const view = viewFrom([0, 0.2, 1], 10);
      const t = entity();
      const pressed = handle(view, t, [0.3, 0, 0.3]);
      new TranslateDrag(t, pressed, view, World, [0, 2]).moveTo(view, moved(pressed, 0, -390));
      expect([...t.worldPosition]).toEqual([0, 0, 0]);
    });
  });

  describe('scaling', () => {
    const scaled = (distance: number, pixels: number, start = 1): number => {
      const view = viewFrom([0, 0, 1], distance);
      const t = entity(start);
      const pressed = handle(view, t, [1, 0, 0]);
      const d = view.screenDirection(t.worldPosition, vec3.fromValues(1, 0, 0))!;
      const drag = new ScaleDrag(t, pressed, view, Local, 0);
      drag.moveTo(view, moved(pressed, Math.sign(d.x) * pixels, 0));
      expect(t.localScale[1]).toBeCloseTo(start, 5);
      return t.localScale[0] / start;
    };

    it('doubles with half a viewport outwards and halves with it inwards, at any distance', () => {
      for (const distance of DISTANCES)
        for (const start of [0.1, 1, 7]) {
          expect(scaled(distance, 400, start)).toBeCloseTo(2, 4);
          expect(scaled(distance, -400, start)).toBeCloseTo(0.5, 4);
        }
    });
  });

  describe('turning', () => {
    /** Presses the near side of a ring and drags along it. */
    const turn = (t: Transform, distance: number, axis: AxisIndex, space = World, pixels = 200) => {
      const view = viewFrom([0, 0.6, 1], distance);
      const front = axis === 1 ? [0, 0, 1] : [0, 1, 0];
      const pressed = handle(view, t, front.map((v) => v * ROTATE_RING_RADIUS) as [number, number, number]);
      const unit = vec3.create();
      unit[axis] = 1;
      const d = view.screenDirection(t.worldPosition, vec3.cross(vec3.create(), unit, front as vec3))!;
      const n = Math.hypot(d.x, d.y);
      new RotateDrag(t, pressed, view, space, axis).moveTo(
        view,
        moved(pressed, (d.x / n) * pixels, (d.y / n) * pixels),
      );
    };
    const angleTo = (t: Transform, q: quat) => quat.getAngle(t.worldRotationQuat, q) * (180 / Math.PI);

    it('turns the same angle at any distance: a quarter of a viewport is 90 degrees', () => {
      for (const distance of DISTANCES)
        for (const axis of [0, 1, 2] as AxisIndex[]) {
          const t = entity();
          turn(t, distance, axis);
          const unit = vec3.create();
          unit[axis] = 1;
          const expected = quat.setAxisAngle(quat.create(), unit, Math.PI / 2);
          expect(angleTo(t, expected)).withContext(`axis ${axis} from ${distance}`).toBeLessThan(6);
        }
    });

    it('turns around the world axis inside a parent that is turned', () => {
      const parent = entity();
      parent.setLocalRotation(0, 0, 90);
      const t = entity();
      t.setParent(parent);
      const start = quat.clone(t.worldRotationQuat);
      turn(t, 20, 1);
      const expected = quat.setAxisAngle(quat.create(), [0, 1, 0], Math.PI / 2);
      expect(angleTo(t, quat.multiply(expected, expected, start))).toBeLessThan(6);
    });

    it('turns around its own axis when it is turned already', () => {
      const t = entity();
      t.setLocalRotation(90, 0, 0);
      const axis = vec3.transformQuat(vec3.create(), [0, 0, 1], t.worldRotationQuat);
      const view = viewFrom([0.4, 0.6, 1], 20);
      const pressed = handle(view, t, [ROTATE_RING_RADIUS, 0, 0]);
      new RotateDrag(t, pressed, view, Local, 2).moveTo(view, moved(pressed, 60, 90));
      const after = vec3.transformQuat(vec3.create(), [0, 0, 1], t.worldRotationQuat);
      expect(vec3.distance(axis, after)).toBeLessThan(1e-4);
    });
  });

  describe('in steps', () => {
    const snap = new GizmoSnap({ move: 0.5, rotate: 15, scale: 10 });

    it('moves on the world grid and leaves the other axes alone', () => {
      const view = viewFrom([0, 0, 1], 20);
      const t = entity(3);
      t.setWorldPosition(0.2, 0.3, 0);
      const pressed = handle(view, t, [1, 0, 0]);
      const drag = new TranslateDrag(t, pressed, view, Local, [0], () => fail('no other snapping'));
      for (const pixels of [40, 95, 170]) {
        drag.moveTo(view, moved(pressed, pixels, 0), snap);
        expect((t.worldPosition[0] * 2) % 1).toBeCloseTo(0, 4);
        expect(t.worldPosition[1]).toBeCloseTo(0.3, 5);
      }
      expect(t.worldPosition[0]).not.toBeCloseTo(0.2, 1);
    });

    it('moves whole steps from the start along an axis that is turned', () => {
      const axis = vec3.normalize(vec3.create(), [1, 1, 0]);
      const start = vec3.fromValues(0.2, 0.3, 0);
      const free = vec3.scaleAndAdd(vec3.create(), start, axis, 1.4);
      const at = snap.position(free, start, [axis]);
      expect(vec3.distance(at, start)).toBeCloseTo(1.5, 4);
    });

    it('turns and scales in steps', () => {
      expect(snap.angle(0.5)).toBeCloseTo(Math.PI / 6, 6);
      expect(snap.factor(1.234)).toBeCloseTo(1.2, 6);
      expect(snap.factor(1.04)).toBe(1);
      expect(snap.factor(0.01)).toBeCloseTo(0.1, 6);
      expect(new GizmoSnap({ ...DEFAULT_SNAP, scale: 30 }).factor(1.02)).toBe(1);
    });

    it('uses the defaults for settings that cannot be used', () => {
      expect(GizmoSnap.clean(undefined)).toEqual(DEFAULT_SNAP);
      expect(GizmoSnap.clean({ move: 0, rotate: NaN, scale: 'a' })).toEqual({ ...DEFAULT_SNAP, move: 0.01 });
    });
  });
});
