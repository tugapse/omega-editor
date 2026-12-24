import { inject, Injectable } from '@angular/core';
import { WorkspaceLayoutService } from '@editor/shell/docking/workspace-layout.service';
import type { DockZone } from '@editor/shell/docking/dock-zones';
import { WindowBounds, WindowConfig, WindowPlace } from '@editor/shell/window/window.interface';
import { BehaviorSubject } from 'rxjs';
import { RandomId } from 'src/app/random-id';

/**
 * @description Manages the state and lifecycle of editor windows and floating panels.
 * This service tracks which windows are open, which one is currently focused,
 * and manages the stacking order (z-index) for both windows and floating layers.
 * @injectable
 */
@Injectable({ providedIn: 'root' })
export class WindowService {
  private readonly layout = inject(WorkspaceLayoutService);
  /**
   * @description Subject holding the current array of all open window configurations.
   * @private
   */
  private windowsSubject = new BehaviorSubject<WindowConfig[]>([]);
  /**
   * @description Observable stream providing read-only access to the list of all windows.
   * @public
   */
  public windows$ = this.windowsSubject.asObservable();

  /**
   * @description Subject tracking the ID of the currently active/focused window or layer.
   * @private
   */
  private activeWindowIdSubject = new BehaviorSubject<string | null>(null);
  /**
   * @description Observable stream providing read-only access to the ID of the active element.
   * @public
   */
  public activeWindowId$ = this.activeWindowIdSubject.asObservable();

  /**
   * @description Counter used to assign unique and increasing z-indices to new windows.
   * @private
   */
  private zIndexCounter = 100;

  /**
   * @description Map tracking the z-index for floating panels (layers) that are not full windows.
   * Key is the layer ID, value is its assigned z-index.
   * @private
   */
  private layerZ = new Map<string, number>();

  /**
   * Opens a new window instance.
   * Assigns a unique ID and the next highest z-index.
   * @param config Configuration object for the new window, excluding ID and zIndex.
   * @returns void
   */
  open(config: Omit<WindowConfig, 'id' | 'zIndex'>): string {
    const newWindow: WindowConfig = {
      ...config,
      id: RandomId.create(),
      zIndex: ++this.zIndexCounter, // Assign top-most z-index
      place: config.place ?? (config.kind ? this.layout.placeOf(config.kind) ?? undefined : undefined),
    };

    this.windowsSubject.next([...this.windowsSubject.value, newWindow]);
    this.activeWindowIdSubject.next(newWindow.id); // Focus on open
    return newWindow.id;
  }

  /**
   * Opens a window if it doesn't exist, or focuses it if it is already open.
   * @param config Configuration object for the window to open or focus, excluding ID and zIndex.
   * @returns void
   */
  openOnce(config: Omit<WindowConfig, 'id' | 'zIndex'>) {
    const open = this.windowsSubject.value.find((w) => w.component === config.component);
    if (open) this.focus(open.id);
    else this.open(config);
  }

  /**
   * Opens a window unless one that `same` matches is open: that one comes to the front.
   * @param config The window to open.
   * @param same Tells an open window that shows the same thing.
   */
  openOnceWhere(config: Omit<WindowConfig, 'id' | 'zIndex'>, same: (open: WindowConfig) => boolean) {
    const open = this.windowsSubject.value.find(same);
    if (open) this.focus(open.id);
    else this.open(config);
  }

  /** How many windows are open, minimized or not. */
  get count(): number {
    return this.windowsSubject.value.length;
  }

  /** Whether some window is in the dock. */
  get hasMinimized(): boolean {
    return this.windowsSubject.value.some((w) => w.isMinimized);
  }

  /** Whether some window is on screen. */
  get hasVisible(): boolean {
    return this.windowsSubject.value.some((w) => !w.isMinimized && !w.place);
  }

  /** Sends a window to the dock; the next one on top gets the focus. focus() brings it back. */
  minimize(id: string): void {
    this.windowsSubject.next(this.windowsSubject.value.map((w) => (w.id === id ? { ...w, isMinimized: true } : w)));
    if (this.activeWindowIdSubject.value === id) this.activateTop();
  }

  closeAll(): void {
    this.windowsSubject.value.forEach((w) => this.close(w.id));
  }

  /**
   * Closes all windows that are displaying a specific component.
   * @param component The component identifier to match for closing windows.
   * @returns void
   */
  closeByComponent(component: unknown) {
    this.windowsSubject.value.filter((w) => w.component === component).forEach((w) => this.close(w.id));
  }

  /**
   * Brings a specific window to the front by updating its z-index to the highest available value,
   * and back on screen when it is minimized.
   * @param id The ID of the window to focus.
   * @returns void
   */
  focus(id: string) {
    // Prevent unnecessary updates if already focused
    if (this.activeWindowIdSubject.value === id) return;

    // Find the window and give it the newest, highest z-index
    const updatedWindows = this.windowsSubject.value.map((win) =>
      win.id === id ? { ...win, isMinimized: false, zIndex: ++this.zIndexCounter } : win,
    );

    this.windowsSubject.next(updatedWindows);
    this.activeWindowIdSubject.next(id);
  }

  /**
   * Raises a floating panel (layer) to the front, giving it a new, high z-index.
   * @param layerId The unique identifier of the floating layer.
   * @returns void
   */
  raiseLayer(layerId: string) {
    if (this.activeWindowIdSubject.value === layerId) return;
    this.layerZ.set(layerId, ++this.zIndexCounter);
    this.activeWindowIdSubject.next(layerId);
  }

  /**
   * Retrieves the current z-index assigned to a specific floating layer.
   * @param layerId The unique identifier of the floating layer.
   * @returns The z-index number, or undefined if the layer has not been raised yet.
   */
  layerZIndex(layerId: string): number | undefined {
    return this.layerZ.get(layerId);
  }

  /**
   * Removes a floating panel from the stacking order tracking.
   * If the removed layer was active, the active ID is reset to null.
   * @param layerId The unique identifier of the floating layer to remove.
   * @returns void
   */
  removeLayer(layerId: string) {
    this.layerZ.delete(layerId);
    if (this.activeWindowIdSubject.value === layerId) this.activeWindowIdSubject.next(null);
  }

  /**
   * Closes a window by its ID.
   * If the closed window was active, it attempts to focus the next highest z-index window on screen,
   * or sets the active ID to null if there is none.
   * @param id The ID of the window to close.
   * @returns void
   */
  close(id: string) {
    const remainingWindows = this.windowsSubject.value.filter(
      (w) => w.id !== id,
    );
    this.windowsSubject.next(remainingWindows);

    if (this.activeWindowIdSubject.value === id || remainingWindows.length === 0) this.activateTop();
  }

  /** Gives the focus to the window on top (highest z-index) of those on screen, if any. */
  private activateTop(): void {
    const top = this.windowsSubject.value
      .filter((w) => !w.isMinimized && !w.place)
      .reduce<WindowConfig | null>((best, w) => (best && best.zIndex > w.zIndex ? best : w), null);
    this.activeWindowIdSubject.next(top?.id ?? null);
  }

  /** Brings a window of a kind to the front; false when none is open. */
  focusKind(kind: string): boolean {
    const open = this.windowsSubject.value.find((w) => w.kind === kind);
    if (open) this.focus(open.id);
    return !!open;
  }

  /** The open window with an id. */
  find(id: string): WindowConfig | undefined {
    return this.windowsSubject.value.find((w) => w.id === id);
  }

  /** Docks a window in the workspace; the next one of its kind opens there too. */
  dock(id: string, zone: DockZone): void {
    this.remember(id, zone);
    this.place(id, zone);
  }

  /** Takes a window out of the workspace, to float over it. */
  float(id: string, at?: WindowBounds): void {
    this.remember(id, null);
    if (at) this.setBounds(id, { ...this.find(id)?.bounds, ...at });
    this.place(id, undefined);
  }

  /** Moves a window without changing where the next of its kind opens, and brings it to the front. */
  place(id: string, place: WindowPlace | undefined): void {
    this.update(id, { place, isMinimized: false, isMaximized: false });
    this.unfocus([id]);
    this.focus(id);
  }

  /** Makes a floating window fill the editor, or puts it back. */
  maximize(id: string, isMaximized: boolean): void {
    this.update(id, { isMaximized });
  }

  /** Notes where a window floats, for when it floats again. */
  setBounds(id: string, bounds: WindowBounds): void {
    this.update(id, { bounds });
  }

  /** The focus leaves these windows, if one of them has it. */
  unfocus(ids: readonly string[]): void {
    const active = this.activeWindowIdSubject.value;
    if (active && ids.includes(active)) this.activeWindowIdSubject.next(null);
  }

  private remember(id: string, zone: DockZone | null): void {
    const kind = this.find(id)?.kind;
    if (kind) this.layout.setPlace(kind, zone);
  }

  private update(id: string, change: Partial<WindowConfig>): void {
    this.windowsSubject.next(this.windowsSubject.value.map((w) => (w.id === id ? { ...w, ...change } : w)));
  }
}
