import { ANY_STATE, AnimatorControllerData } from 'omega-game-engine';

/** A box of the graph: a state, or "any state". */
export interface GraphBox {
  name: string;
  x: number;
  y: number;
}

/** A transition's arrow: from one box's edge to the other's, with its middle for the head. */
export interface GraphArrow {
  index: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** The middle, where the arrow head is drawn. */
  mx: number;
  my: number;
  /** Direction, in degrees. */
  angle: number;
}

/** Where the boxes and arrows of a controller's graph go. Pure. */
export class GraphGeometry {
  static readonly width = 150;
  static readonly height = 40;
  /** How far apart the two arrows of a pair going both ways are. */
  static readonly pairGap = 7;

  /** The "any state" box: to the left of the states, level with the top one. */
  static anyBox(c: AnimatorControllerData): GraphBox {
    if (!c.states.length) return { name: ANY_STATE, x: 40, y: 40 };
    const x = Math.min(...c.states.map((s) => s.position.x));
    const y = Math.min(...c.states.map((s) => s.position.y));
    return { name: ANY_STATE, x: x - GraphGeometry.width - 70, y };
  }

  /** Every box, "any state" first. */
  static boxes(c: AnimatorControllerData): GraphBox[] {
    return [GraphGeometry.anyBox(c), ...c.states.map((s) => ({ name: s.name, x: s.position.x, y: s.position.y }))];
  }

  /** The arrows of the transitions; several between the same two boxes share one. */
  static arrows(c: AnimatorControllerData): GraphArrow[] {
    const boxes = new Map(GraphGeometry.boxes(c).map((b) => [b.name, b]));
    const arrows: GraphArrow[] = [];
    const drawn = new Set<string>();
    c.transitions.forEach((t, index) => {
      const a = boxes.get(t.from);
      const b = boxes.get(t.to);
      const key = `${t.from}\u0000${t.to}`;
      if (!a || !b || drawn.has(key)) return;
      drawn.add(key);
      const back = c.transitions.some((u) => u.from === t.to && u.to === t.from);
      arrows.push(GraphGeometry.arrow(a, b, back ? GraphGeometry.pairGap : 0, index));
    });
    return arrows;
  }

  /**
   * An arrow between two boxes' centres, moved `offset` to its right (so that A→B and B→A sit
   * side by side), cut at the boxes' edges.
   */
  static arrow(a: GraphBox, b: GraphBox, offset: number, index: number): GraphArrow {
    const w = GraphGeometry.width / 2;
    const h = GraphGeometry.height / 2;
    const ax = a.x + w;
    const ay = a.y + h;
    const bx = b.x + w;
    const by = b.y + h;
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const ox = nx * offset;
    const oy = ny * offset;
    const t1 = GraphGeometry.edge(dx, dy, w, h);
    const t2 = GraphGeometry.edge(-dx, -dy, w, h);
    const x1 = ax + ox + dx * t1;
    const y1 = ay + oy + dy * t1;
    const x2 = bx + ox - dx * t2;
    const y2 = by + oy - dy * t2;
    return { index, x1, y1, x2, y2, mx: (x1 + x2) / 2, my: (y1 + y2) / 2, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
  }

  /** The fraction of (dx, dy) from a box's centre to its edge (half sizes w, h). */
  private static edge(dx: number, dy: number, w: number, h: number): number {
    const tx = dx ? w / Math.abs(dx) : Infinity;
    const ty = dy ? h / Math.abs(dy) : Infinity;
    return Math.min(tx, ty, 0.5);
  }

  /** The box under a point, or null. */
  static boxAt(boxes: readonly GraphBox[], x: number, y: number): GraphBox | null {
    for (let i = boxes.length - 1; i >= 0; i--) {
      const b = boxes[i];
      if (x >= b.x && x <= b.x + GraphGeometry.width && y >= b.y && y <= b.y + GraphGeometry.height) return b;
    }
    return null;
  }
}
