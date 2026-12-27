import { vec3 } from 'gl-matrix';
import { Camera, CanvasViewport, Keybord, Mouse } from 'omega-game-engine';
import { EditorSettings } from 'src/editor/core/editor-settings';
import { ViewDepth } from 'src/editor/viewport/camera/view-depth';
import { ViewportOrbit } from 'src/editor/viewport/camera/viewport-orbit';
import { EditorCameraBehaviour } from 'src/editor/viewport/scene-editor/editor-camera-behaviour';

describe('ViewportOrbit', () => {
  const size = [CanvasViewport.rendererWidth, CanvasViewport.rendererHeight];

  beforeAll(() => {
    CanvasViewport.rendererWidth = 1200;
    CanvasViewport.rendererHeight = 800;
  });

  afterAll(() => {
    [CanvasViewport.rendererWidth, CanvasViewport.rendererHeight] = size;
  });

  it('defaults EditorSettings.viewport.isOrbit to true', () => {
    const fresh = new EditorSettings();
    expect(fresh.viewport.isOrbit).toBeTrue();

    const migrated = new EditorSettings();
    migrated.fromJson({ viewport: { is2D: false } } as never);
    expect(migrated.viewport.isOrbit).toBeTrue();
  });

  /** A perspective camera looking down at the origin from (0, y, z). */
  function cameraAt(y: number, z: number): Camera {
    const camera = new Camera();
    camera.aspectRatio = 1.5;
    camera.farPlane = 5000;
    camera.transform.setLocalPosition(0, y, z);
    camera.transform.lookAt(vec3.create());
    camera.refreshMatrices();
    return camera;
  }

  it('places the focus point at the centre of the camera view without moving the camera', () => {
    const camera = cameraAt(6, 8);
    const before = vec3.clone(camera.transform.worldPosition);
    const orbit = new ViewportOrbit();

    orbit.focusFromCenter(camera, new ViewDepth(() => null));

    // Ray from (0, 6, 8) through origin hits ground y=0 at (0, 0, 0), distance 10.
    expect(orbit.distance).toBeCloseTo(10, 3);
    expect(orbit.pivot[0]).toBeCloseTo(0, 3);
    expect(orbit.pivot[1]).toBeCloseTo(0, 3);
    expect(orbit.pivot[2]).toBeCloseTo(0, 3);
    expect(vec3.distance(camera.transform.worldPosition, before)).toBeCloseTo(0, 5);
  });

  it('orbits around the focus point while keeping the distance constant and facing the pivot', () => {
    const camera = cameraAt(6, 8);
    const orbit = new ViewportOrbit();
    orbit.focusFromCenter(camera, new ViewDepth(() => null));

    const pivotBefore = orbit.pivot;
    orbit.updateRotation(camera, 40, -15, 0.1, 5, 1);

    const pos = camera.transform.worldPosition;
    expect(vec3.distance(pos, pivotBefore)).toBeCloseTo(10, 3);
    // Camera must still point directly at the pivot.
    const toPivot = vec3.normalize(vec3.create(), vec3.sub(vec3.create(), pivotBefore, pos));
    const forward = vec3.normalize(vec3.create(), camera.transform.forward);
    expect(vec3.dot(toPivot, forward)).toBeCloseTo(1, 4);
  });

  it('keeps the camera undisturbed while idle', () => {
    const camera = cameraAt(6, 8);
    const orbit = new ViewportOrbit();
    orbit.focusFromCenter(camera, new ViewDepth(() => null));

    camera.transform.setWorldPosition(3, 4, 5);
    orbit.updateRotation(camera, 0, 0, 0.016, 5, 0.2);

    expect([...camera.transform.worldPosition]).toEqual([3, 4, 5]);
  });

  it('shifts the focus point when panned so subsequent orbits stay centred', () => {
    const camera = cameraAt(6, 8);
    const orbit = new ViewportOrbit();
    orbit.focusFromCenter(camera, new ViewDepth(() => null));

    orbit.shiftPivot(5, 0, -3);
    expect(orbit.pivot[0]).toBeCloseTo(5, 3);
    expect(orbit.pivot[1]).toBeCloseTo(0, 3);
    expect(orbit.pivot[2]).toBeCloseTo(-3, 3);

    orbit.updateRotation(camera, 20, 0, 0.1, 5, 1);
    expect(vec3.distance(camera.transform.worldPosition, orbit.pivot)).toBeCloseTo(10, 3);
  });

  it('zooms along the orbit radius with the mouse wheel', () => {
    const camera = cameraAt(6, 8);
    const orbit = new ViewportOrbit();
    orbit.focusFromCenter(camera, new ViewDepth(() => null));

    orbit.wheel({ deltaY: -100, deltaMode: 0 });
    for (let i = 0; i < 30; i++) orbit.updateZoom(camera, 0.016, 1);

    expect(orbit.distance).toBeCloseTo(8.5, 1);
    expect(vec3.distance(camera.transform.worldPosition, orbit.pivot)).toBeCloseTo(orbit.distance, 3);
  });

  it('allows panning with the pan button and Shift+look button in EditorCameraBehaviour orbit mode', () => {
    const camera = cameraAt(6, 8);
    const behaviour = new EditorCameraBehaviour(() => null);
    camera.addBehaviour(behaviour);
    behaviour.initialize();
    behaviour.setOrbitMode(true);

    const prevButtons = { ...Mouse.mouseButtonDown };
    const prevPos = { ...Mouse.mousePosition };
    const prevKeys = { ...Keybord.keyDown };
    try {
      // Pan with middle mouse button (default pan=1).
      Mouse.mouseButtonDown[1] = true;
      Mouse.mousePosition.x = 600;
      Mouse.mousePosition.y = 400;
      behaviour.update(0.016);
      Mouse.mousePosition.x = 700;
      Mouse.mousePosition.y = 400;
      behaviour.update(0.016);

      const movedX = camera.transform.worldPosition[0];
      expect(Math.abs(movedX)).toBeGreaterThan(0.1);
      // Orbit pivot shifted by the same amount as the camera.
      expect(behaviour.orbit.pivot[0]).toBeCloseTo(movedX, 3);

      // Release pan button, then pan with Shift + look button (default look=2).
      Mouse.mouseButtonDown[1] = false;
      behaviour.update(0.016);

      Keybord.keyDown['shift'] = true;
      Mouse.mouseButtonDown[2] = true;
      Mouse.mousePosition.x = 700;
      Mouse.mousePosition.y = 400;
      behaviour.update(0.016);
      Mouse.mousePosition.x = 760;
      Mouse.mousePosition.y = 400;
      behaviour.update(0.016);

      expect(behaviour.orbit.pivot[0]).toBeCloseTo(camera.transform.worldPosition[0], 3);
      expect(camera.transform.worldPosition[0]).not.toBeCloseTo(movedX, 2);
    } finally {
      Mouse.mouseButtonDown[1] = prevButtons[1] ?? false;
      Mouse.mouseButtonDown[2] = prevButtons[2] ?? false;
      Mouse.mousePosition.x = prevPos.x;
      Mouse.mousePosition.y = prevPos.y;
      Keybord.keyDown['shift'] = prevKeys['shift'] ?? false;
    }
  });
});
