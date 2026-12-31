import { mat4, vec3, vec4 } from 'gl-matrix';
import { GizmoBuffer } from 'omega-game-engine';
import { GizmoPickMesh, GizmoPickView, PICK_LINE_WIDTH } from 'src/editor/viewport/scene-editor/gizmo-pick-mesh';

const WHITE = vec4.fromValues(1, 1, 1, 1), HEIGHT = 500;

describe('GizmoPickMesh', () => {
  // At the origin, looking along -z.
  const projection = mat4.perspective(mat4.create(), Math.PI / 3, 1, 0.1, 1000);
  const view: GizmoPickView = { viewProjection: projection, eye: vec3.fromValues(0, 0, 0), forward: vec3.fromValues(0, 0, -1), height: HEIGHT, scale: projection[5] };
  const all = (b: GizmoBuffer) => ({ lines: [0, b.lines.count] as const, vertices: [0, b.vertices.count] as const });
  const pixels = (corners: Float32Array) => Array.from({ length: corners.length / 3 }, (_, i) => {
    const c = vec4.transformMat4(vec4.create(), [corners[i * 3], corners[i * 3 + 1], corners[i * 3 + 2], 1], projection);
    return ((c[1] / c[3]) * HEIGHT) / 2;
  });
  let buffer: GizmoBuffer;

  beforeEach(() => (buffer = new GizmoBuffer()));

  it('makes a line as wide on the screen near and far', () => {
    for (const z of [-2, -200]) {
      buffer.clear();
      buffer.line([z, 0, z], [-z, 0, z], WHITE);
      const heights = pixels(GizmoPickMesh.of(buffer, all(buffer), view));
      expect(heights.length).toBe(6);
      expect(Math.max(...heights) - Math.min(...heights)).toBeCloseTo(PICK_LINE_WIDTH, 3);
    }
  });

  it('cuts a line that goes behind the camera, and leaves out one that is all behind it', () => {
    buffer.line([0, 0, 5], [1, 0, 8], WHITE);
    expect(GizmoPickMesh.of(buffer, all(buffer), view).length).toBe(0);
    buffer.clear();
    buffer.line([1, 0, 5], [1, 0, -5], WHITE);
    const corners = GizmoPickMesh.of(buffer, all(buffer), view);
    expect(corners.length).toBe(18);
    for (let i = 2; i < corners.length; i += 3) expect(corners[i]).toBeLessThan(0);
  });

  it('takes only the rows asked for, and triangles as they are', () => {
    buffer.triangle([0, 0, -1], [1, 0, -1], [0, 1, -1], WHITE);
    buffer.triangle([0, 0, -2], [1, 0, -2], [0, 1, -2], WHITE);
    const corners = GizmoPickMesh.of(buffer, { lines: [0, 0], vertices: [3, 6] }, view);
    expect([...corners]).toEqual([0, 0, -2, 1, 0, -2, 0, 1, -2]);
  });
});
