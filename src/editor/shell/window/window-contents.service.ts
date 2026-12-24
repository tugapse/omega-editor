import { ApplicationRef, ComponentRef, createComponent, EnvironmentInjector, inject, Injectable } from '@angular/core';
import { WindowConfig } from './window.interface';
import { WindowService } from './window.service';

/** Marks a window's content wherever it is: floating, docked or in a browser window of its own. */
export const WINDOW_CONTENT_ATTRIBUTE = 'data-window-content';

/** A component shown in a window may refuse to close (unsaved changes). */
interface Closable {
  canClose?(): boolean;
}

/**
 * The components the windows show. Each lives from the window's opening to its
 * closing, and only its element moves when the window is docked, floats or
 * leaves the page: nothing in it is lost.
 */
@Injectable({ providedIn: 'root' })
export class WindowContents {
  private readonly app = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);
  private readonly windows = inject(WindowService);
  private readonly refs = new Map<string, ComponentRef<unknown>>();

  constructor() {
    this.windows.windows$.subscribe((open) => this.sync(open));
  }

  /** Puts a window's content in a place on screen. */
  show(id: string, place: HTMLElement): void {
    const element = this.element(id);
    if (element && element.parentElement !== place) place.append(element);
  }

  /** Takes out what a place still shows, before the place goes. */
  leave(place: HTMLElement): void {
    for (const ref of this.refs.values()) {
      const element = ref.location.nativeElement as HTMLElement;
      if (element.parentElement === place) element.remove();
    }
  }

  element(id: string): HTMLElement | null {
    return this.refs.get(id)?.location.nativeElement ?? null;
  }

  /** Closes a window, unless what it shows asks to stay. */
  close(id: string): void {
    const content = this.refs.get(id)?.instance as Closable | undefined;
    if (content?.canClose?.() === false) return;
    this.windows.close(id);
  }

  closeAll(): void {
    for (const id of [...this.refs.keys()]) this.close(id);
  }

  private sync(open: readonly WindowConfig[]): void {
    const ids = new Set(open.map((w) => w.id));
    for (const [id, ref] of this.refs) {
      if (ids.has(id)) continue;
      this.refs.delete(id);
      ref.destroy();
    }
    for (const window of open) if (!this.refs.has(window.id)) this.refs.set(window.id, this.create(window));
  }

  private create(window: WindowConfig): ComponentRef<unknown> {
    const ref = createComponent(window.component, { environmentInjector: this.injector });
    for (const [name, value] of Object.entries(window.inputs ?? {})) ref.setInput(name, value);
    (ref.location.nativeElement as HTMLElement).setAttribute(WINDOW_CONTENT_ATTRIBUTE, '');
    this.app.attachView(ref.hostView);
    return ref;
  }
}
