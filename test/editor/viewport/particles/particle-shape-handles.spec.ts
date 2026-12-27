import { ParticleDefaults, ParticleShapeType } from 'omega-game-engine';
import { ParticleShapeHandles } from '@editor/viewport/particles/particle-shape-handles';

describe('ParticleShapeHandles', () => {
  const shape = (type: ParticleShapeType, flat = false) => ({ ...ParticleDefaults.settings().shape, type, flat });
  /** A camera with perspective, a little to the side. */
  const project = (p: readonly [number, number, number]) => {
    const far = 6 - p[2] + p[0] * 0.3;
    return far > 0 ? ([400 + (500 * p[0]) / far, 300 - (500 * p[1]) / far] as const) : null;
  };

  it('a handle dragged to where another size puts it gives that size', () => {
    for (const [type, size, value] of [
      [ParticleShapeType.Sphere, 'radius', 2.5], [ParticleShapeType.Cone, 'radius', 1.2], [ParticleShapeType.Cone, 'angle', 60],
      [ParticleShapeType.Box, 'width', 4], [ParticleShapeType.Box, 'height', 0.5], [ParticleShapeType.Edge, 'width', 3],
    ] as const) {
      const from = shape(type), handle = ParticleShapeHandles.of(from).find((h) => h.size === size)!;
      const to = project(handle.at({ ...from, [size]: value }))!;
      expect(ParticleShapeHandles.sizeAt(handle, from, to, project)).withContext(`${type} ${size}`).toBeCloseTo(value, 1);
    }
  });

  it('stays in its limits, and as it is when the mouse says nothing', () => {
    const cone = shape(ParticleShapeType.Cone), [radius, angle] = ParticleShapeHandles.of(cone);
    expect(ParticleShapeHandles.sizeAt(radius, cone, [900, 300], project)).toBe(0.01);
    expect(ParticleShapeHandles.sizeAt(angle, cone, [900, 300], project)).toBe(0);
    expect(ParticleShapeHandles.sizeAt(radius, cone, [0, 0], () => [10, 10])).toBe(cone.radius);
  });

  it('a flat box has no depth, and a point nothing to drag', () => {
    expect(ParticleShapeHandles.of(shape(ParticleShapeType.Box, true)).map((h) => h.size)).toEqual(['width', 'height']);
    expect(ParticleShapeHandles.of(shape(ParticleShapeType.Point))).toEqual([]);
  });
});
