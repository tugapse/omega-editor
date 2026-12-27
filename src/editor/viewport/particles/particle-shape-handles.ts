import { ParticleShape, ParticleShapeType } from 'omega-game-engine';

export type ShapeSize = 'radius' | 'angle' | 'width' | 'height' | 'depth';
type Point = readonly [number, number, number];
type Screen = readonly [number, number];

/** A point of a shape's outline that is dragged to change one of its sizes. */
export interface ShapeHandle {
  size: ShapeSize;
  min: number;
  max: number;
  /** Where it is, in the entity's space. */
  at: (shape: ParticleShape) => Point;
}

const RADIUS: ShapeHandle = { size: 'radius', min: 0.01, max: Infinity, at: (s) => [-s.radius, 0, 0] };
const WIDTH: ShapeHandle = { size: 'width', min: 0.01, max: Infinity, at: (s) => [-s.width / 2, 0, 0] };
const HEIGHT: ShapeHandle = { size: 'height', min: 0, max: Infinity, at: (s) => [0, -s.height / 2, 0] };
const DEPTH: ShapeHandle = { size: 'depth', min: 0, max: Infinity, at: (s) => [0, 0, -s.depth / 2] };
/** On the edge of the cone's top. */
const ANGLE: ShapeHandle = {
  size: 'angle', min: 0, max: 90,
  at: (s) => {
    const open = (s.angle * Math.PI) / 180;
    return [-s.radius - Math.sin(open), Math.cos(open), 0];
  },
};

/** The handles of a particle system's shape, on the sides the move gizmo does not use. */
export class ParticleShapeHandles {
  static of(shape: ParticleShape): readonly ShapeHandle[] {
    switch (shape.type) {
      case ParticleShapeType.Sphere: case ParticleShapeType.Hemisphere: case ParticleShapeType.Circle: return [RADIUS];
      case ParticleShapeType.Cone: return [RADIUS, ANGLE];
      case ParticleShapeType.Box: return shape.flat ? [WIDTH, HEIGHT] : [WIDTH, HEIGHT, DEPTH];
      case ParticleShapeType.Edge: return [WIDTH];
      default: return [];
    }
  }

  /**
   * The size that brings a handle the nearest to a place on the screen.
   * @param project From the entity's space to the screen; null behind the camera.
   */
  static sizeAt(handle: ShapeHandle, shape: ParticleShape, to: Screen, project: (p: Point) => Screen | null): number {
    const clamp = (v: number) => Math.min(Math.max(v, handle.min), handle.max);
    const place = (size: number) => project(handle.at({ ...shape, [handle.size]: size }));
    let size = shape[handle.size];
    for (let i = 0; i < 8; i++) {
      const step = handle.size === 'angle' ? 0.5 : Math.max(size, 0.1) * 0.01, here = place(size), next = place(size + step);
      if (!here || !next) break;
      const dx = (next[0] - here[0]) / step, dy = (next[1] - here[1]) / step, long = dx * dx + dy * dy;
      // It goes straight away from the camera: the mouse says nothing about it.
      if (long < 1e-3) break;
      size = clamp(size + ((to[0] - here[0]) * dx + (to[1] - here[1]) * dy) / long);
    }
    const round = handle.size === 'angle' ? 1 : 100;
    return clamp(Math.round(size * round) / round);
  }
}
