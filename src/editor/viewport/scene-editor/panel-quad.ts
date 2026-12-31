import { vec3 } from 'gl-matrix';
import { WorldPanel } from '../world-panel';
import { TriangleSoup } from './triangle-soup';

/** Draws the rectangle of a text or a canvas, with a program already in use. */
export class PanelQuad {
  /**
   * @param soup What draws its triangles.
   * @param position Where the program reads its position.
   * @param corners Those of `WorldPanel`.
   */
  static draw(soup: TriangleSoup, position: number, corners: readonly vec3[]): void {
    soup.draw(position, new Float32Array(WorldPanel.INDICES.flatMap((i) => [...corners[i]])));
  }
}
