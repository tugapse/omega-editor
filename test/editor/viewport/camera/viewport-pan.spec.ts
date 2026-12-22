import { vec3, vec4 } from 'gl-matrix';
import { Camera, CameraType, CanvasViewport } from 'omega-game-engine';
import { ViewDepth } from 'src/editor/viewport/camera/view-depth';
import { ViewportPan } from 'src/editor/viewport/camera/viewport-pan';

describe('ViewportPan', () => {
  const size = [CanvasViewport.rendererWidth, CanvasViewport.rendererHeight];

  beforeAll(() => {
    CanvasViewport.rendererWidth = 1200;
    CanvasViewport.rendererHeight = 800;
  });

  afterAll(() => {
    [CanvasViewport.rendererWidth, CanvasViewport.rendererHeight] = size;
  });

  /** A camera above the ground that looks down at the origin. */
  function cameraAt(y: number, z: number): Camera {
    const camera = new Camera();
    camera.aspectRatio = 1.5;
    camera.farPlane = 5000;
    camera.transform.setLocalPosition(0, y, z);
    camera.transform.lookAt(vec3.create());
    camera.refreshMatrices();
    return camera;
  }

  const toScreen = (camera: Camera, point: vec3) => {
    camera.refreshMatrices();
    const c = vec4.fromValues(point[0], point[1], point[2], 1);
    vec4.transformMat4(c, c, camera.viewMatrix);
    vec4.transformMat4(c, c, camera.projectionMatrix);
    return { x: (c[0] / c[3] + 1) * 600, y: (1 - c[1] / c[3]) * 400 };
  };

  it('keeps what was grabbed under the mouse, near and far', () => {
    for (const k of [1, 10, 60]) {
      const camera = cameraAt(3 * k, 4 * k);
      const pan = new ViewportPan(new ViewDepth(() => null));
      const at = toScreen(camera, vec3.create());
      for (const [x, y] of [[0, 0], [1, 0], [40, -25], [200, 90]])
        pan.update(camera, { x: at.x + x, y: at.y + y });
      const now = toScreen(camera, vec3.create());
      expect(now.x - at.x).toBeCloseTo(200, 0);
      expect(now.y - at.y).toBeCloseTo(90, 0);
    }
  });

  it('does not move while the mouse is still, nor after letting go', () => {
    const camera = cameraAt(3, 4);
    const pan = new ViewportPan(new ViewDepth(() => null));
    pan.update(camera, { x: 600, y: 400 });
    pan.update(camera, { x: 700, y: 400 });
    const there = [...camera.transform.worldPosition];
    pan.update(camera, { x: 700, y: 400 });
    pan.end();
    pan.update(camera, { x: 100, y: 100 });
    expect([...camera.transform.worldPosition]).toEqual(there);
  });

  it('follows the mouse in the 2D view', () => {
    const camera = cameraAt(0, 30);
    camera.cameraType = CameraType.ORTHOGRAPHIC;
    camera.orthoSize = 7;
    const from = toScreen(camera, vec3.create());
    const pan = new ViewportPan(new ViewDepth(() => null));
    pan.update(camera, { x: 300, y: 300 });
    pan.update(camera, { x: 420, y: 250 });
    const now = toScreen(camera, vec3.create());
    expect(now.x - from.x).toBeCloseTo(120, 0);
    expect(now.y - from.y).toBeCloseTo(-50, 0);
  });

  it('does not shoot away when it grabs the horizon', () => {
    const camera = cameraAt(2, 400);
    const pan = new ViewportPan(new ViewDepth(() => null));
    pan.update(camera, { x: 600, y: 400 });
    pan.update(camera, { x: 700, y: 400 });
    expect(Math.abs(camera.transform.worldPosition[0])).toBeLessThan(10);
  });
});
