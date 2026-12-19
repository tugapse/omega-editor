import { UiPoint, UiViewport } from 'omega-game-engine';

/** Room left around the screen when it is fitted to the view (px). */
const MARGIN = 32;
const MIN_ZOOM = 0.05;
const MAX_ZOOM = 16;

/** Where the edited screen is in the UI view: how big it is drawn and where it starts. */
export class StageView {
  /** Null: as big as fits. */
  private zoom: number | null = null;
  private origin: UiPoint = { x: 0, y: 0 };

  /**
   * The screen's place in the view.
   * @param screen The screen's size (CSS px).
   * @param width The view's width.
   * @param height The view's height.
   */
  viewport(screen: UiPoint, width: number, height: number): UiViewport {
    if (this.zoom === null) {
      const zoom = StageView.clamp(Math.min((width - MARGIN * 2) / screen.x, (height - MARGIN * 2) / screen.y));
      this.origin = { x: Math.round((width - screen.x * zoom) / 2), y: Math.round((height - screen.y * zoom) / 2) };
      return { width: screen.x, height: screen.y, density: 1, ...this.origin, zoom };
    }
    return { width: screen.x, height: screen.y, density: 1, ...this.origin, zoom: this.zoom };
  }

  /** Shows the whole screen, and goes on doing so when the view changes size. */
  fit(): void {
    this.zoom = null;
  }

  /**
   * Zooms, with what is under the pointer staying there.
   * @param factor How many times bigger.
   * @param x The pointer.
   * @param now The place of the screen now.
   */
  zoomAt(factor: number, x: number, y: number, now: UiViewport): void {
    const zoom = StageView.clamp(now.zoom * factor), k = zoom / now.zoom;
    this.zoom = zoom;
    this.origin = { x: x - (x - now.x) * k, y: y - (y - now.y) * k };
  }

  /** Moves the screen. */
  pan(dx: number, dy: number, now: UiViewport): void {
    this.zoom = now.zoom;
    this.origin = { x: now.x + dx, y: now.y + dy };
  }

  private static clamp(zoom: number): number {
    return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
  }
}
