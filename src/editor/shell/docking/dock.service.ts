import { computed, inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { EditorHostService } from '@editor/core/editor-host.service';
import { WindowConfig } from '../window/window.interface';
import { WindowService } from '../window/window.service';
import { DOCK_ZONES, DockZone } from './dock-zones';

/** The windows docked in the workspace: which are in each zone, and which one shows. */
@Injectable({ providedIn: 'root' })
export class DockService {
  private readonly windows = inject(WindowService);
  private readonly host = inject(EditorHostService);
  private readonly open = toSignal(this.windows.windows$, { requireSync: true });
  /** The window picked in each zone; none: the zone's own panel. */
  private readonly picked = signal<Partial<Record<DockZone, string>>>({});

  private readonly byZone = computed(() => {
    const zones = Object.fromEntries(DOCK_ZONES.map((z) => [z, [] as WindowConfig[]])) as Record<DockZone, WindowConfig[]>;
    for (const w of this.open()) if (w.place && w.place !== 'popout') zones[w.place].push(w);
    return zones;
  });

  constructor() {
    // Asked for from anywhere (a menu, the Asset Explorer), a docked window comes to the front of its zone.
    this.windows.activeWindowId$.subscribe((id) => {
      const place = id ? this.windows.find(id)?.place : undefined;
      if (!id || !place || place === 'popout') return;
      this.picked.update((p) => ({ ...p, [place]: id }));
      if (this.host.host?.isFullScreen) this.host.host.toggleFullscreen();
    });
  }

  /** The windows docked in a zone, in the order they came. */
  windowsIn(zone: DockZone): readonly WindowConfig[] {
    return this.byZone()[zone];
  }

  /** The window a zone shows; null for its own panel. A zone without a panel always shows a window. */
  shownIn(zone: DockZone, hasPanel: boolean): string | null {
    const windows = this.windowsIn(zone);
    const picked = windows.find((w) => w.id === this.picked()[zone]);
    return picked?.id ?? (hasPanel ? null : windows[0]?.id ?? null);
  }

  /** Shows a docked window, or the zone's own panel (null). */
  select(zone: DockZone, id: string | null): void {
    if (id) {
      this.picked.update((p) => ({ ...p, [zone]: id }));
      this.windows.focus(id);
      return;
    }
    this.picked.update((p) => ({ ...p, [zone]: undefined }));
    this.windows.unfocus(this.windowsIn(zone).map((w) => w.id));
  }
}
