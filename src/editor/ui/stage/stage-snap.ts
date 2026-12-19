import { UiBox, UiNode, UiPoint } from 'omega-game-engine';

/** Places a side or a middle can stick to, in the parent's space. */
export interface SnapLines {
  x: number[];
  y: number[];
}
export interface SnapResult {
  box: UiBox;
  /** The lines it stuck to. */
  guides: SnapLines;
}

/** Sticks what is dragged to its parent's sides and middle, and to its neighbours'. */
export class StageSnap {
  /**
   * Where there is something to stick to.
   * @param room The parent's size.
   * @param neighbours The elements beside it.
   */
  static lines(room: UiPoint, neighbours: readonly Pick<UiNode, 'x' | 'y' | 'width' | 'height'>[]): SnapLines {
    const lines: SnapLines = { x: [0, room.x / 2, room.x], y: [0, room.y / 2, room.y] };
    for (const n of neighbours) {
      lines.x.push(n.x, n.x + n.width / 2, n.x + n.width);
      lines.y.push(n.y, n.y + n.height / 2, n.y + n.height);
    }
    return lines;
  }

  /** Moves a box to the nearest lines within reach. */
  static move(box: UiBox, lines: SnapLines, reach: number): SnapResult {
    const x = StageSnap.nearest([box.x, box.x + box.width / 2, box.x + box.width], lines.x, reach);
    const y = StageSnap.nearest([box.y, box.y + box.height / 2, box.y + box.height], lines.y, reach);
    return {
      box: { ...box, x: x ? box.x + x.by : Math.round(box.x), y: y ? box.y + y.by : Math.round(box.y) },
      guides: { x: x ? [x.line] : [], y: y ? [y.line] : [] },
    };
  }

  /**
   * Moves the sides being dragged to the nearest lines within reach.
   * @param side -1: the left or top one; 1: the right or bottom one; 0: none.
   */
  static resize(box: UiBox, side: UiPoint, lines: SnapLines, reach: number): SnapResult {
    const out = { ...box }, guides: SnapLines = { x: [], y: [] };
    const along = (at: 'x' | 'y', size: 'width' | 'height') => {
      if (!side[at]) return;
      const edge = side[at] > 0 ? box[at] + box[size] : box[at];
      const hit = StageSnap.nearest([edge], lines[at], reach), by = hit ? hit.by : Math.round(edge) - edge;
      if (hit) guides[at].push(hit.line);
      if (side[at] < 0) out[at] += by;
      out[size] = Math.max(1, out[size] + by * side[at]);
    };
    along('x', 'width');
    along('y', 'height');
    return { box: out, guides };
  }

  private static nearest(points: number[], lines: number[], reach: number): { by: number; line: number } | null {
    let best: { by: number; line: number } | null = null;
    for (const line of lines)
      for (const p of points) if (Math.abs(line - p) <= reach && (!best || Math.abs(line - p) < Math.abs(best.by))) best = { by: line - p, line };
    return best;
  }
}
