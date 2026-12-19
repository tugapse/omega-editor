import { Affine, AffineMatrix, SceneEntity, UiCanvas, UiNode, UiViewport } from 'omega-game-engine';
import { RESIZE_HANDLES, StageDrag, StageHandle } from './stage-drag';
import { SnapLines } from './stage-snap';

export interface StageMarks {
  /** The screen's edge. */
  screen: { x: number; y: number; width: number; height: number };
  /** Outlines, as the points of an SVG polygon. */
  selected: string;
  hovered: string;
  handles: { id: StageHandle; x: number; y: number }[];
  /** The corners of the parent it goes by. */
  anchors: { x: number; y: number }[];
  /** The lines it stuck to: x1 y1 x2 y2. */
  guides: [number, number, number, number][];
}

/** What is drawn over the interface while it is edited, in pixels of the view. */
export class StageMarksBuilder {
  static build(view: UiViewport, canvases: readonly UiCanvas[], selected: SceneEntity | null, hovered: UiNode | null, guides: SnapLines | null): StageMarks {
    const marks: StageMarks = {
      screen: { x: view.x, y: view.y, width: view.width * view.zoom, height: view.height * view.zoom }, selected: '', hovered: '', handles: [], anchors: [], guides: [],
    };
    const canvas = canvases.find((c) => c.nodeOf(selected)), node = canvas?.nodeOf(selected);
    const over = hovered && hovered.entity !== selected ? canvases.find((c) => c.nodeOf(hovered.entity)) : null;
    if (over) marks.hovered = StageMarksBuilder.outline(over.nodeOf(hovered!.entity)!, over.onScreen);
    if (!canvas || !node) return marks;
    const own = Affine.multiply(canvas.onScreen, node.matrix), space = Affine.multiply(canvas.onScreen, node.space), { rect, room } = node;
    marks.selected = StageMarksBuilder.outline(node, canvas.onScreen);
    for (const id of RESIZE_HANDLES) {
      const side = StageDrag.side(id);
      // What fits its content has no size of its own to drag.
      if ((side.x && rect.fitWidth) || (side.y && rect.fitHeight)) continue;
      const [x, y] = Affine.apply(own, ((side.x + 1) / 2) * node.width, ((side.y + 1) / 2) * node.height);
      marks.handles.push({ id, x, y });
    }
    if (!node.inLayout) {
      for (const [u, v] of [[rect.anchorMin.x, rect.anchorMin.y], [rect.anchorMax.x, rect.anchorMin.y], [rect.anchorMax.x, rect.anchorMax.y], [rect.anchorMin.x, rect.anchorMax.y]]) {
        const [x, y] = Affine.apply(space, u * room.x, v * room.y);
        marks.anchors.push({ x, y });
      }
    }
    for (const x of guides?.x ?? []) marks.guides.push([...Affine.apply(space, x, 0), ...Affine.apply(space, x, room.y)]);
    for (const y of guides?.y ?? []) marks.guides.push([...Affine.apply(space, 0, y), ...Affine.apply(space, room.x, y)]);
    return marks;
  }

  private static outline(node: UiNode, onScreen: AffineMatrix): string {
    const m = Affine.multiply(onScreen, node.matrix);
    return [[0, 0], [node.width, 0], [node.width, node.height], [0, node.height]].map(([x, y]) => Affine.apply(m, x, y).map((v) => v.toFixed(1)).join(',')).join(' ');
  }
}
