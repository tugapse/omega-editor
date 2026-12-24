import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { EditorHostService } from '@editor/core/editor-host.service';
import { EditorStateService } from '@editor/core/editor-state.service';
import { DockService } from '@editor/shell/docking/dock.service';
import { WindowService } from '@editor/shell/window/window.service';

/** Time between frames while a window over the scene has the attention (ms). */
const SLOW_FRAME_MS = 250;

/** What the viewport does in a frame. */
export type FrameWork = 'draw' | 'update' | 'nothing';

/**
 * Saves the work of drawing a scene that nobody looks at. Covered, it is not
 * drawn at all; behind a window in use it is drawn a few times a second, enough
 * to see what the window changes. A game that plays always goes on.
 */
@Injectable({ providedIn: 'root' })
export class ViewportPace {
  private readonly windows = inject(WindowService);
  private readonly dock = inject(DockService);
  private readonly state = inject(EditorStateService);
  private readonly host = inject(EditorHostService);
  private readonly open = toSignal(this.windows.windows$, { requireSync: true });
  private readonly active = toSignal(this.windows.activeWindowId$, { requireSync: true });
  private readonly floating = computed(() => this.open().filter((w) => !w.place && !w.isMinimized));

  /** Something takes all of the scene's place. */
  readonly covered = computed(
    () => this.state.centralView() !== 'canvas' || this.floating().some((w) => w.isMaximized) || this.dock.shownIn('center', true) !== null,
  );
  /** A window over the scene is in use. */
  readonly behindWindow = computed(() => this.floating().some((w) => w.id === this.active()));

  private lastFrame = -Infinity;
  private awake = false;

  constructor() {
    // A press anywhere else puts the window aside.
    document.addEventListener('pointerdown', this.onPress, true);
  }

  /** The next frame is drawn whatever happens (the canvas was cleared, or a picture of it is wanted). */
  wake(): void {
    this.awake = true;
  }

  /** A frame was drawn at a time (ms). */
  drawn(now: number): void {
    this.lastFrame = now;
    this.awake = false;
  }

  /** What to do in the frame at a time (ms). */
  next(now: number): FrameWork {
    if (this.awake) return 'draw';
    const playing = !!this.host.host?.playing;
    if (this.covered()) return playing ? 'update' : 'nothing';
    return playing || !this.behindWindow() || now - this.lastFrame >= SLOW_FRAME_MS ? 'draw' : 'nothing';
  }

  private readonly onPress = (event: Event): void => {
    if (event.target instanceof Element && event.target.closest('editor-window')) return;
    this.windows.unfocus(this.floating().map((w) => w.id));
  };
}
