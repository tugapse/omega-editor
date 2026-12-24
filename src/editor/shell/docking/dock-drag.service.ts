import { computed, inject, Injectable, signal } from '@angular/core';
import { WindowService } from '../window/window.service';
import { DockAreas, DockGuides } from './dock-guides';

/** Dragging a window, or a docked window's tab, over the workspace's guides. */
@Injectable({ providedIn: 'root' })
export class DockDragService {
  private readonly windows = inject(WindowService);

  /** Measures the workspace; set by it while it is on screen. */
  measure: (() => DockAreas) | null = null;

  private readonly areas = signal<DockAreas | null>(null);
  private readonly pointer = signal({ x: 0, y: 0 });
  /** The guides to show; none while nothing is dragged. */
  readonly guides = computed(() => {
    const areas = this.areas();
    return areas ? DockGuides.of(areas) : [];
  });
  /** The zone of the guide under the mouse. */
  readonly over = computed(() => DockGuides.zoneAt(this.guides(), this.pointer().x, this.pointer().y));
  /** What the window would take if it were dropped now. */
  readonly preview = computed(() => {
    const areas = this.areas();
    const zone = this.over();
    return areas && zone ? DockGuides.preview(areas, zone) : null;
  });

  move(x: number, y: number): void {
    if (!this.areas()) this.areas.set(this.measure?.() ?? null);
    this.pointer.set({ x, y });
  }

  /** Ends the drag; the window is docked when it was over a guide. */
  drop(id: string, x: number, y: number): boolean {
    this.move(x, y);
    const zone = this.over();
    this.cancel();
    if (zone) this.windows.dock(id, zone);
    return !!zone;
  }

  cancel(): void {
    this.areas.set(null);
  }
}
