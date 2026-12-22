import { vec3, vec4 } from 'gl-matrix';
import { Camera, CameraType, CanvasViewport } from 'omega-game-engine';
import { ViewDepth } from 'src/editor/viewport/camera/view-depth';
import { ViewportZoom } from 'src/editor/viewport/camera/viewport-zoom';

describe('ViewportZoom', () => {
  const size = [CanvasViewport.rendererWidth, CanvasViewport.rendererHeight];
  const IN = { deltaY: -100, deltaMode: 0 };
  const OUT = { deltaY: 100, deltaMode: 0 };

  beforeAll(() => {
    CanvasViewport.rendererWidth = 1200;
    CanvasViewport.rendererHeight = 800;
  });

  afterAll(() => {
    [CanvasViewport.rendererWidth, CanvasViewport.rendererHeight] = size;
  });

  /** A camera above the ground, looking down near the origin. */
  function cameraAt(height: number): Camera {
    const camera = new Camera();
    camera.aspectRatio = 1.5;
    camera.farPlane = 5000;
    camera.transform.setLocalPosition(0, height, height);
    camera.transform.lookAt(vec3.fromValues(height * 0.2, 0, height * 0.1));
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
  const zoomer = () => new ViewportZoom(new ViewDepth(() => null));
  /** Runs frames until the zoom is done. */
  const settle = (zoom: ViewportZoom, camera: Camera, fps = 60, speed = 1) => {
    for (let i = 0; i < fps * 2; i++) zoom.update(camera, 1 / fps, speed);
  };
  const distance = (camera: Camera) => vec3.length(camera.transform.worldPosition);

  it('goes the same part of the way near and far, to what is under the mouse', () => {
    for (const height of [2, 30, 400])
      for (const fps of [30, 144]) {
        const camera = cameraAt(height);
        const before = distance(camera);
        const at = toScreen(camera, vec3.create());
        const zoom = zoomer();
        zoom.wheel(IN, at);
        settle(zoom, camera, fps);
        expect(distance(camera) / before).toBeCloseTo(0.85, 3);
        const now = toScreen(camera, vec3.create());
        expect(now.x).toBeCloseTo(at.x, 0);
        expect(now.y).toBeCloseTo(at.y, 0);
      }
  });

  it('goes back where it was with as many turns out', () => {
    const camera = cameraAt(30);
    const from = vec3.clone(camera.transform.worldPosition);
    const at = toScreen(camera, vec3.create());
    const zoom = zoomer();
    for (const turn of [IN, IN, IN, OUT, OUT, OUT]) {
      zoom.wheel(turn, at);
      settle(zoom, camera);
    }
    expect(vec3.distance(camera.transform.worldPosition, from)).toBeLessThan(0.01);
  });

  it('passes through what it reaches', () => {
    const camera = cameraAt(2);
    const at = toScreen(camera, vec3.create());
    const zoom = zoomer();
    for (let i = 0; i < 40; i++) zoom.wheel(IN, at);
    settle(zoom, camera);
    expect(camera.transform.worldPosition[1]).toBeLessThan(0);
  });

  it('counts a notch the same in lines, and uses the speed', () => {
    const camera = cameraAt(30);
    const before = distance(camera);
    const zoom = zoomer();
    zoom.wheel({ deltaY: -3, deltaMode: 1 }, toScreen(camera, vec3.create()));
    settle(zoom, camera, 60, 2);
    expect(distance(camera) / before).toBeCloseTo(0.85 ** 2, 3);
  });

  it('keeps the point under the mouse in the 2D view', () => {
    const camera = new Camera();
    camera.aspectRatio = 1.5;
    camera.cameraType = CameraType.ORTHOGRAPHIC;
    camera.orthoSize = 10;
    camera.transform.setLocalPosition(0, 0, 30);
    camera.transform.lookAt(vec3.create());
    const point = vec3.fromValues(4, 3, 0);
    const at = toScreen(camera, point);
    const zoom = zoomer();
    zoom.wheel(IN, at);
    settle(zoom, camera);
    expect(camera.orthoSize).toBeCloseTo(8.5, 3);
    const now = toScreen(camera, point);
    expect(now.x).toBeCloseTo(at.x, 0);
    expect(now.y).toBeCloseTo(at.y, 0);
  });
});
