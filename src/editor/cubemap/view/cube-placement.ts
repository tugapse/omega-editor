/** @fileoverview Where the sides of a cube go on the page, seen from its middle with CSS 3D. */
import { CubemapSideInfo } from 'omega-game-engine';

/** Which way the view looks, in degrees: to the right of the front, and up. */
export interface CubeLook {
  yaw: number;
  pitch: number;
}

/** A direction of the world on the page, where Y goes down. */
const onPage = (v: readonly number[]): number[] => [v[0]! + 0, -v[1]! + 0, v[2]! + 0];

/**
 * Places a side of the cube.
 * @param side The side.
 * @param size The side's width in pixels; the element is that wide, with its middle at the cube's.
 * @returns A CSS transform.
 */
export function sideTransform(side: CubemapSideInfo, size: number): string {
  const x = onPage(side.right), y = onPage(side.up).map((n) => -n + 0), out = onPage(side.forward);
  const z = [x[1]! * y[2]! - x[2]! * y[1]!, x[2]! * y[0]! - x[0]! * y[2]!, x[0]! * y[1]! - x[1]! * y[0]!].map((n) => n + 0);
  return `matrix3d(${[...x, 0, ...y, 0, ...z, 0, ...out.map((n) => (n * size) / 2 + 0), 1].join(',')})`;
}

/** Turns the cube so that the view looks a way. */
export function lookTransform(look: CubeLook, perspective: number): string {
  return `translateZ(${perspective}px) rotateX(${look.pitch}deg) rotateY(${look.yaw}deg)`;
}

/** The direction of the world in the middle of the view. */
export function lookDirection(look: CubeLook): [number, number, number] {
  const yaw = (look.yaw * Math.PI) / 180, pitch = (look.pitch * Math.PI) / 180;
  return [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
}

/** The look that has a side in the middle of the view. */
export function lookAtSide(side: CubemapSideInfo): CubeLook {
  const [x, y, z] = side.forward;
  return { yaw: y ? 0 : (Math.atan2(x, -z) * 180) / Math.PI, pitch: y * 90 };
}
