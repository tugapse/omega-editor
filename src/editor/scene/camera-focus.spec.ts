import { vec3 } from 'gl-matrix';
import { focusPointDistance, focusPosition } from './camera-focus';

describe('camera-focus', () => {
  it('backs off along the view direction so the origin is centred', () => {
    const p = focusPosition(vec3.fromValues(10, 0, 0), vec3.fromValues(0, 0, -2), 0, 60);
    expect(Array.from(p)).toEqual([10, 0, 8]);
  });

  it('goes far enough for the size to fit the field of view', () => {
    const p = focusPosition(vec3.fromValues(0, 0, 0), vec3.fromValues(0, 0, 1), 2, 60);
    // 2 / sin(30°) * 2 = 8
    expect(p[2]).toBeCloseTo(-8);
    const small = focusPosition(vec3.fromValues(0, 0, 0), vec3.fromValues(0, 0, 1), 0.01, 60);
    expect(small[2]).toBeCloseTo(-3);
  });

  it('keeps about the distance when focusing a point', () => {
    expect(focusPointDistance(30)).toBe(30);
    expect(focusPointDistance(2)).toBe(8);
    expect(focusPointDistance(500)).toBe(80);
    expect(focusPointDistance(NaN)).toBe(20);
  });
});
