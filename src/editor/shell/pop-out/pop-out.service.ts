import { ApplicationRef, EnvironmentInjector, inject, Injectable, NgZone } from '@angular/core';
import { ToastService } from '@editor/shell/toast/toast.service';
import { scoped } from '../../../i18n/i18n';
import { WindowContents } from '../window/window-contents.service';
import { WindowConfig, WindowPlace } from '../window/window.interface';
import { WindowService } from '../window/window.service';
import { BareWindow } from './bare-window';
import { BrowserWindow, OpenedWindow } from './browser-window';
import { EventRelay } from './event-relay';
import { SharedFocus } from './shared-focus';
import { StyleMirror } from './style-mirror';

const tr = scoped('editor.window');
const DEFAULT_SIZE = { width: 900, height: 640 };

/** A window of the editor in a browser window of its own. */
interface PopOut {
  page: Window;
  /** Where it goes back to. */
  from: WindowPlace | undefined;
  stop(): void;
}

/**
 * Moves the editor's windows to browser windows of their own, for another
 * screen. They are still part of this page: the scene and they see each other's
 * changes. Closing the browser window brings the window back to the editor.
 */
@Injectable({ providedIn: 'root' })
export class PopOutService {
  private readonly windows = inject(WindowService);
  private readonly contents = inject(WindowContents);
  private readonly toast = inject(ToastService);
  private readonly app = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);
  private readonly zone = inject(NgZone);
  private readonly popOuts = new Map<string, PopOut>();

  constructor() {
    this.windows.windows$.subscribe((list) => {
      for (const id of [...this.popOuts.keys()]) if (!list.some((w) => w.id === id && w.place === 'popout')) this.dispose(id);
    });
    // Asked for from the editor again, it comes to the front.
    this.windows.activeWindowId$.subscribe((id) => id && this.popOuts.get(id)?.page.focus());
    window.addEventListener('pagehide', () => [...this.popOuts.keys()].forEach((id) => this.dispose(id)));
  }

  /** Whether any window is out of the page. */
  get any(): boolean {
    return this.popOuts.size > 0;
  }

  /** Opens a window in the browser window of its own. Call it from a click. */
  async open(id: string): Promise<void> {
    if (this.popOuts.has(id)) return;
    const { width, height } = this.windows.find(id)?.bounds ?? {};
    const opened = await BrowserWindow.open(Math.round(width ?? DEFAULT_SIZE.width), Math.round(height ?? DEFAULT_SIZE.height));
    const win = this.windows.find(id);
    if (!opened || !win) {
      opened?.page.close();
      if (!opened) this.toast.show(tr('error.pop_out_blocked'));
      return;
    }
    this.attach(win, opened, win.place);
    this.windows.place(id, 'popout');
  }

  /** From a window without buttons to an ordinary one that fills the screen, which has them. */
  private maximize(id: string): void {
    const old = this.popOuts.get(id);
    const win = this.windows.find(id);
    if (!old || !win) return;
    const page = BrowserWindow.openMaximized(old.page);
    if (!page) {
      this.toast.show(tr('error.pop_out_blocked'));
      return;
    }
    this.popOuts.delete(id);
    this.attach(win, { page, bare: false }, old.from);
    old.stop();
    old.page.close();
  }

  /** Puts a window's content in a browser window, and connects the two pages. */
  private attach(win: WindowConfig, { page, bare }: OpenedWindow, from: WindowPlace | undefined): void {
    const { id } = win;
    const { frame, place } = this.fill(page, win.title);
    this.contents.show(id, place);
    const bar = bare
      ? new BareWindow(page, frame, this.app, this.injector, { title: win.title, icon: win.iconName }, () => this.maximize(id))
      : null;
    const styles = this.zone.runOutsideAngular(() => new StyleMirror(page.document));
    const stopRelay = EventRelay.start(page);
    const stopFocus = SharedFocus.with(page);
    const back = () => this.zone.run(() => this.bringBack(id));
    page.addEventListener('pagehide', back);
    this.popOuts.set(id, {
      page,
      from,
      stop: () => {
        page.removeEventListener('pagehide', back);
        stopRelay();
        stopFocus();
        styles.stop();
        bar?.destroy();
      },
    });
  }

  private fill(page: Window, title: string): { frame: HTMLElement; place: HTMLElement } {
    page.document.title = title;
    const frame = page.document.createElement('main');
    frame.style.cssText =
      'position: fixed; inset: 0; display: flex; flex-direction: column; color: var(--editor-panel-color); background: var(--editor-panel-background);';
    const place = page.document.createElement('div');
    place.style.cssText = 'position: relative; flex: 1; min-height: 0; overflow: hidden;';
    frame.append(place);
    page.document.body.append(frame);
    return { frame, place };
  }

  /** The browser window is going: its content returns before the document does. */
  private bringBack(id: string): void {
    const popOut = this.popOuts.get(id);
    if (!popOut) return;
    const element = this.contents.element(id);
    if (element) document.adoptNode(element);
    this.popOuts.delete(id);
    popOut.stop();
    this.windows.place(id, popOut.from);
  }

  /** The window was closed or put elsewhere in the editor: the browser window has nothing to show. */
  private dispose(id: string): void {
    const popOut = this.popOuts.get(id);
    this.popOuts.delete(id);
    popOut?.stop();
    popOut?.page.close();
  }
}
