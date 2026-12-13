import { Injectable, Type } from '@angular/core';
import { randomId } from "src/app/random-id";
import { WindowConfig } from '@editor/interfaces/window';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WindowService {
  private windowsSubject = new BehaviorSubject<WindowConfig[]>([]);
  public windows$ = this.windowsSubject.asObservable();

  // Track the active window ID
  private activeWindowIdSubject = new BehaviorSubject<string | null>(null);
  public activeWindowId$ = this.activeWindowIdSubject.asObservable();

  // Start z-index at a base number
  private zIndexCounter = 100;

  /**
   * Floating panels that are not windows (e.g. the undocked Inspector) share the
   * windows' stacking order: layer id -> z-index.
   */
  private layerZ = new Map<string, number>();

  open(config: Omit<WindowConfig, 'id' | 'zIndex'>) {
    const newWindow: WindowConfig = {
      ...config,
      id: randomId(),
      zIndex: ++this.zIndexCounter, // Assign top-most z-index
    };

    this.windowsSubject.next([...this.windowsSubject.value, newWindow]);
    this.activeWindowIdSubject.next(newWindow.id); // Focus on open
  }

  /** Brings a window showing `component` to the front, or opens one. */
  openOnce(config: Omit<WindowConfig, 'id' | 'zIndex'>) {
    const open = this.windowsSubject.value.find((w) => w.component === config.component);
    if (open) this.focus(open.id);
    else this.open(config);
  }

  /** Closes every window showing `component`. */
  closeByComponent(component: unknown) {
    this.windowsSubject.value.filter((w) => w.component === component).forEach((w) => this.close(w.id));
  }

  focus(id: string) {
    // Prevent unnecessary updates if already focused
    if (this.activeWindowIdSubject.value === id) return;

    // Find the window and give it the newest, highest z-index
    const updatedWindows = this.windowsSubject.value.map((win) =>
      win.id === id ? { ...win, zIndex: ++this.zIndexCounter } : win,
    );

    this.windowsSubject.next(updatedWindows);
    this.activeWindowIdSubject.next(id);
  }

  /** Brings a floating panel that is not a window to the front of every window. */
  raiseLayer(layerId: string) {
    if (this.activeWindowIdSubject.value === layerId) return;
    this.layerZ.set(layerId, ++this.zIndexCounter);
    this.activeWindowIdSubject.next(layerId);
  }

  /** The z-index of a floating panel, or undefined before it was first raised. */
  layerZIndex(layerId: string): number | undefined {
    return this.layerZ.get(layerId);
  }

  /** Forgets a floating panel that closed or docked back. */
  removeLayer(layerId: string) {
    this.layerZ.delete(layerId);
    if (this.activeWindowIdSubject.value === layerId) this.activeWindowIdSubject.next(null);
  }

  close(id: string) {
    const remainingWindows = this.windowsSubject.value.filter(
      (w) => w.id !== id,
    );
    this.windowsSubject.next(remainingWindows);

    // If we closed the active window, focus the most recent one (highest z-index)
    if (
      this.activeWindowIdSubject.value === id &&
      remainingWindows.length > 0
    ) {
      const topWindow = remainingWindows.reduce((prev, current) =>
        prev.zIndex > current.zIndex ? prev : current,
      );
      this.activeWindowIdSubject.next(topWindow.id);
    } else if (remainingWindows.length === 0) {
      this.activeWindowIdSubject.next(null);
    }
  }
}
