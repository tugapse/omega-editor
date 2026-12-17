/** What a menu panel opens from: a point, the button above it, or the row beside it. */
export interface MenuAnchor {
  left: number;
  top: number;
  right: number;
  bottom: number;
  side: 'point' | 'below' | 'beside';
}

export interface MenuPosition {
  left: number;
  top: number;
  /** A longer menu scrolls. */
  maxHeight: number;
}

/** Pixels kept free around the window. */
const EDGE = 4;
/** A submenu's padding and border, so that its first row is level with its parent. */
const LIFT = 5;

/** Where a menu panel goes. */
export class MenuPlacement {
  /** The anchor of a menu opened at a point of the screen. */
  static atPoint(x: number, y: number): MenuAnchor {
    return { left: x, right: x, top: y, bottom: y, side: 'point' };
  }

  /**
   * Where a panel goes so that it is all on screen.
   * @param anchor What it opens from.
   * @param size The panel's own size.
   * @param screen The window's size.
   */
  static place(
    anchor: MenuAnchor,
    size: { width: number; height: number },
    screen: { width: number; height: number },
  ): MenuPosition {
    const within = (value: number, length: number, room: number) => Math.max(EDGE, Math.min(value, room - length - EDGE));
    if (anchor.side === 'below') {
      return {
        left: within(anchor.left, size.width, screen.width),
        top: anchor.bottom,
        maxHeight: Math.max(0, screen.height - anchor.bottom - EDGE),
      };
    }
    const maxHeight = screen.height - 2 * EDGE;
    const height = Math.min(size.height, maxHeight);
    if (anchor.side === 'point') {
      return { left: within(anchor.left, size.width, screen.width), top: within(anchor.top, height, screen.height), maxHeight };
    }
    const fits = anchor.right + size.width + EDGE <= screen.width;
    const left = fits || anchor.left - size.width < EDGE ? anchor.right : anchor.left - size.width;
    return { left: within(left, size.width, screen.width), top: within(anchor.top - LIFT, height, screen.height), maxHeight };
  }
}

