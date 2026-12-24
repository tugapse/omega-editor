import { DockZone, SizedZone } from './dock-zones';

/** A box on screen, in viewport pixels. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The workspace on screen while a window is dragged over it. */
export interface DockAreas {
  /** All of it. */
  workspace: Box;
  /** The scene's part. */
  main: Box;
  sizes: Record<SizedZone, number>;
}

/** A square to drop a window on. */
export interface DockGuide extends Box {
  zone: DockZone;
}

export const GUIDE_SIZE = 44;
const MARGIN = 14;

/** Where the guides are, and what each one would fill. */
export class DockGuides {
  static of({ workspace, main }: DockAreas): DockGuide[] {
    const guide = (zone: DockZone, cx: number, cy: number): DockGuide => ({
      zone, x: cx - GUIDE_SIZE / 2, y: cy - GUIDE_SIZE / 2, width: GUIDE_SIZE, height: GUIDE_SIZE,
    });
    const inset = MARGIN + GUIDE_SIZE / 2;
    const middle = main.y + main.height / 2;
    const center = main.x + main.width / 2;
    const step = (GUIDE_SIZE + MARGIN) / 2;
    return [
      guide('left', workspace.x + inset, middle),
      guide('center', center - step, middle),
      guide('split', center + step, middle),
      guide('bottom', center, workspace.y + workspace.height - inset),
      guide('right', workspace.x + workspace.width - inset, middle),
    ];
  }

  static zoneAt(guides: readonly DockGuide[], x: number, y: number): DockZone | null {
    return guides.find((g) => x >= g.x && x <= g.x + g.width && y >= g.y && y <= g.y + g.height)?.zone ?? null;
  }

  /** The part of the workspace a window would take. */
  static preview({ workspace, main, sizes }: DockAreas, zone: DockZone): Box {
    const right = workspace.x + workspace.width;
    const bottom = workspace.y + workspace.height;
    const split = Math.min(sizes.split, main.width);
    switch (zone) {
      case 'left': return { ...workspace, width: sizes.left };
      case 'right': return { ...workspace, x: right - sizes.right, width: sizes.right };
      case 'bottom': return { x: main.x, width: main.width, y: bottom - sizes.bottom, height: sizes.bottom };
      case 'split': return { ...main, x: main.x + main.width - split, width: split };
      case 'center': return main;
    }
  }
}
