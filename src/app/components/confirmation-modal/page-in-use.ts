/**
 * Puts an element in the browser window the user is working in, when it is not
 * this page: a window of the editor in a browser window of its own asks there,
 * and not behind it. `document.activeElement` tells which one (see SharedFocus).
 */
export class PageInUse {
  private home: { parent: Node; next: Node | null } | null = null;
  private page: Window | null = null;

  /**
   * @param element What moves.
   * @param onGone The browser window closed with the element in it; the element is back by then.
   */
  constructor(private readonly element: HTMLElement, private readonly onGone: () => void) {}

  /** Goes to the browser window in use. */
  enter(): void {
    this.leave();
    const target = document.activeElement?.ownerDocument;
    const parent = this.element.parentNode;
    if (!target?.defaultView || target === document || !parent) return;
    this.home = { parent, next: this.element.nextSibling };
    this.page = target.defaultView;
    this.page.addEventListener('pagehide', this.gone);
    target.body.append(this.element);
  }

  /** Comes back to its place in this page. */
  leave(): void {
    this.page?.removeEventListener('pagehide', this.gone);
    this.page = null;
    if (this.home) this.home.parent.insertBefore(this.element, this.home.next);
    this.home = null;
  }

  private readonly gone = (): void => {
    this.leave();
    this.onGone();
  };
}
