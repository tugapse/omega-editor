import { ReliefArea } from 'omega-game-engine';
import { ShapeFrame } from './shape-weights';

/** Relative coordinates (0 to 1 across and deep) over a terrain's area, and back to metres. */
export class AreaFrame {
  /** Metres of a relative length: the larger side. */
  readonly unit: number;
  private readonly width: number;
  private readonly depth: number;

  constructor(private readonly area: ReliefArea) {
    this.width = Math.max(area.x1 - area.x0, 1e-6);
    this.depth = Math.max(area.z1 - area.z0, 1e-6);
    this.unit = Math.max(this.width, this.depth);
  }

  /** The area's proportions, which shapes are worked out in. */
  get proportions(): ShapeFrame {
    return { sx: (this.area.x1 - this.area.x0) / this.unit, sz: (this.area.z1 - this.area.z0) / this.unit };
  }

  toU(x: number): number {
    return (x - this.area.x0) / this.width;
  }

  toV(z: number): number {
    return (z - this.area.z0) / this.depth;
  }

  toX(u: number): number {
    return this.area.x0 + u * this.width;
  }

  toZ(v: number): number {
    return this.area.z0 + v * this.depth;
  }
}
