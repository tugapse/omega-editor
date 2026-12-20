/** A box's top-left corner. */
export interface Place {
  x: number;
  y: number;
}

/**
 * Where a box opened at a point goes so that it stays whole inside its area:
 * moved left or up when it would pass the right or bottom edge, never past
 * the left or top one. A box larger than the area sits at the margin.
 * @param at Where it was asked for.
 * @param size The box's width and height.
 * @param area The area's width and height.
 * @param margin Space kept from every edge.
 */
export function placeInside(at: Place, size: { width: number; height: number }, area: { width: number; height: number }, margin = 6): Place {
  const fit = (start: number, length: number, room: number) => Math.max(margin, Math.min(start, room - margin - length));
  return { x: fit(at.x, size.width, area.width), y: fit(at.y, size.height, area.height) };
}
