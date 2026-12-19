import { UiAnchor, UiPoint, UiRect } from 'omega-game-engine';

export type Axis = 'x' | 'y';

/** A direction of a rectangle as people think of it: where and how long, or, stretched, how far from each side. */
export class RectAxis {
  /** How far a stretched element is from the two sides of its space. */
  static margins(rect: UiRect, axis: Axis): { start: number; end: number } {
    const start = rect.position[axis] - rect.size[axis] * rect.pivot[axis];
    return { start, end: -rect.size[axis] - start };
  }

  static setMargins(rect: UiRect, axis: Axis, { start, end }: { start: number; end: number }): void {
    rect.size[axis] = -(start + end);
    rect.position[axis] = start + rect.size[axis] * rect.pivot[axis];
  }

  /** The ready-made anchor a rectangle has, if any. */
  static anchorOf(rect: UiRect, all: readonly UiAnchor[]): UiAnchor | null {
    return all.find((a) => {
      const { min, max } = RectAxis.corners(a);
      return min.x === rect.anchorMin.x && min.y === rect.anchorMin.y && max.x === rect.anchorMax.x && max.y === rect.anchorMax.y;
    }) ?? null;
  }

  /** The two corners of a ready-made anchor. */
  static corners(anchor: UiAnchor): { min: UiPoint; max: UiPoint } {
    const { anchorMin, anchorMax } = new UiRect().anchorTo(anchor);
    return { min: anchorMin, max: anchorMax };
  }
}
