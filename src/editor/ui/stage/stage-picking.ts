import { Affine, AffineMatrix, SceneEntity, UiCanvas, UiControl, UiNode } from 'omega-game-engine';

export interface StageHit {
  canvas: UiCanvas;
  node: UiNode;
}

/** Finds the element under the pointer in the UI view. */
export class StagePicking {
  /**
   * What is under a point, the one on top first.
   * @param canvases The canvases shown, the first drawn first.
   * @param x The point, in pixels of the view.
   */
  static at(canvases: readonly UiCanvas[], x: number, y: number): StageHit[] {
    const hits: StageHit[] = [];
    for (const canvas of [...canvases].reverse()) {
      const toCanvas = Affine.invert(canvas.onScreen);
      if (!toCanvas) continue;
      const [u, v] = Affine.apply(toCanvas, x, y);
      for (const node of [...canvas.nodes].reverse()) {
        const [left, top, right, bottom] = node.clip;
        if (u >= left && u <= right && v >= top && v <= bottom && StagePicking.contains(node.matrix, node, u, v)) hits.push({ canvas, node });
      }
    }
    return hits;
  }

  /**
   * The element a click selects: a button rather than the label in it, unless
   * something in that button is selected already.
   * @param hits What is under the pointer.
   * @param selected The selected entity.
   * @param deep The very one on top (a double click).
   */
  static choose(hits: readonly StageHit[], selected: SceneEntity | null, deep = false): UiNode | null {
    const top = hits[0]?.node ?? null;
    if (!top || deep) return top;
    for (let n: UiNode | null = top; n; n = n.parent) {
      if (!n.entity.getBehaviour(UiControl)) continue;
      return selected && selected !== n.entity && StagePicking.isIn(selected, n.entity) ? top : n;
    }
    return top;
  }

  /** Whether an entity is another one or under it. */
  static isIn(entity: SceneEntity, ancestor: SceneEntity): boolean {
    for (let e: SceneEntity | null | undefined = entity; e; e = e.transform.parent?.parentEntity) if (e === ancestor) return true;
    return false;
  }

  private static contains(matrix: AffineMatrix, node: UiNode, u: number, v: number): boolean {
    const inverse = Affine.invert(matrix);
    if (!inverse) return false;
    const [x, y] = Affine.apply(inverse, u, v);
    return x >= 0 && y >= 0 && x <= node.width && y <= node.height;
  }
}
