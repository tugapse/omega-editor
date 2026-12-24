/**
 * Makes document.activeElement tell what has the focus in the editor's other
 * browser windows too. Monaco (and whatever else asks this page) would otherwise
 * take an editor there for one without focus, and ignore its arrows and shortcuts.
 */
export class SharedFocus {
  private static readonly pages = new Set<Window>();

  /** Starts counting a browser window's focus; returns what stops it. */
  static with(page: Window): () => void {
    if (!SharedFocus.pages.size) SharedFocus.install();
    SharedFocus.pages.add(page);
    return () => {
      SharedFocus.pages.delete(page);
      // Without its own property, the document answers by itself again.
      if (!SharedFocus.pages.size) delete (document as { activeElement?: unknown }).activeElement;
    };
  }

  private static install(): void {
    const own = Object.getOwnPropertyDescriptor(Document.prototype, 'activeElement')!.get!;
    Object.defineProperty(document, 'activeElement', {
      configurable: true,
      get: () => {
        const focused = [...SharedFocus.pages].find((page) => page.document.hasFocus());
        return focused ? focused.document.activeElement : own.call(document);
      },
    });
  }
}
