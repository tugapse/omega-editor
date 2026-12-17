/** Where a popover goes next to the control that opened it. Pure. */

export interface Size { width: number; height: number }
export interface Anchor { left: number; top: number; right: number; bottom: number }

/** Space kept to the window's edges and to the control, in pixels. */
const EDGE = 8, GAP = 4;

/** Where a popover goes. */
export class PopoverPosition {
  /**
   * Places a popover below its control with their right edges together, above it
   * when there is no room below, and always inside the window.
   * @param anchor The control's box in the window.
   * @param size The popover's size.
   * @param view The window's size.
   * @returns Its left and top.
   */
  static beside(anchor: Anchor, size: Size, view: Size): { left: number; top: number } {
    const below = anchor.bottom + GAP;
    const above = anchor.top - GAP - size.height;
    const top = below + size.height <= view.height - EDGE || above < EDGE ? below : above;
    return { left: PopoverPosition.inside(anchor.right - size.width, size.width, view.width), top: PopoverPosition.inside(top, size.height, view.height) };
  }

  private static inside(at: number, size: number, room: number): number {
    return Math.max(EDGE, Math.min(at, room - size - EDGE));
  }
}

