import { WINDOW_CONTENT_ATTRIBUTE } from '../window/window-contents.service';

const RELAYED = [
  'mousedown', 'mousemove', 'mouseup', 'click', 'pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'keydown', 'keyup',
] as const;

/**
 * What the editor shows listens to its own page's document (drags, closing on a
 * click outside, keys). In another browser window those events never get there:
 * this passes them on, each still pointing at what it happened to.
 */
export class EventRelay {
  /** Starts passing on a window's events; returns what stops it. */
  static start(from: Window, to: Document = document): () => void {
    const relay = (event: Event) => EventRelay.pass(event, from, to);
    for (const type of RELAYED) from.addEventListener(type, relay);
    return () => {
      for (const type of RELAYED) from.removeEventListener(type, relay);
    };
  }

  private static pass(event: Event, from: Window, to: Document): void {
    const copy = EventRelay.copy(event);
    // With nothing focused, a key is for the window's content, never for the scene.
    const content = from.document.querySelector(`[${WINDOW_CONTENT_ATTRIBUTE}]`);
    const nowhere = event.target === from.document.body || event.target === from.document.documentElement;
    Object.defineProperty(copy, 'target', { value: nowhere && content ? content : event.target });
    to.dispatchEvent(copy);
    if (copy.defaultPrevented) event.preventDefault();
  }

  private static copy(event: Event): Event {
    if (event.type.startsWith('key')) return new KeyboardEvent(event.type, event as KeyboardEvent);
    if (event.type.startsWith('mouse')) return new MouseEvent(event.type, event as MouseEvent);
    return new PointerEvent(event.type, event as PointerEvent);
  }
}
