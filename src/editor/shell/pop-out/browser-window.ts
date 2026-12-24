/** Chrome's floating window without an address bar; not in every browser, and only on a secure page. */
interface DocumentPictureInPicture {
  readonly window: Window | null;
  requestWindow(options?: { width?: number; height?: number }): Promise<Window>;
}

/** A browser window for part of this page. */
export interface OpenedWindow {
  page: Window;
  /** Without an address bar, but also without minimize and maximize buttons. */
  bare: boolean;
}

/**
 * Opens an empty browser window for part of this page. The first is a Document
 * Picture-in-Picture window, which has no address bar, where the browser has it:
 * there is only one at a time. The others are popups, where the browser shows
 * the address without letting it be changed.
 */
export class BrowserWindow {
  /** Null when the browser does not let it open. Call it from a click. */
  static async open(width: number, height: number): Promise<OpenedWindow | null> {
    const pip = (window as { documentPictureInPicture?: DocumentPictureInPicture }).documentPictureInPicture;
    if (pip && !pip.window) {
      try {
        return { page: await pip.requestWindow({ width, height }), bare: true };
      } catch {
        // Not allowed here: a popup.
      }
    }
    const page = window.open('', '_blank', `popup,width=${width},height=${height}`);
    return page && { page, bare: false };
  }

  /**
   * Opens a popup as big as the screen that another window is on. Call it from a
   * click in that window: only there does the browser allow it.
   */
  static openMaximized(from: Window): Window | null {
    const { availWidth, availHeight, availLeft = 0, availTop = 0 } = from.screen as Screen & { availLeft?: number; availTop?: number };
    return from.open('', '_blank', `popup,left=${availLeft},top=${availTop},width=${availWidth},height=${availHeight}`);
  }
}
