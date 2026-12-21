/** A box on the screen. */
export interface ScreenBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  height: number;
}

/**
 * How far an open list must move to sit against its button, whole inside
 * the window: under the button when it fits there, above it when it fits
 * there, otherwise as low as fits; never past the right or left edge.
 * Measured from where the list is drawn now, whatever placed it there.
 * @param list Where the list is drawn now.
 * @param button Its button.
 * @param window The window's size.
 * @param margin Space kept from the edges.
 */
export function listShift(list: ScreenBox, button: ScreenBox, window: { width: number; height: number }, margin = 4): { x: number; y: number } {
  const height = list.bottom - list.top, width = list.right - list.left;
  let top = button.bottom;
  if (top + height > window.height - margin) {
    top = button.top - height >= margin ? button.top - height : Math.max(margin, window.height - margin - height);
  }
  const left = Math.max(margin, Math.min(button.left, window.width - margin - width));
  return { x: left - list.left, y: top - list.top };
}
