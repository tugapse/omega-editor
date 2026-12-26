import { ChangeDetectionStrategy, Component, computed, effect, ElementRef, inject, input, untracked } from '@angular/core';
import { AnimationSession } from '../../../animation-session.service';
import { TimelineGeometry } from '../../../model/timeline-geometry';

/** How far the line may be from the clip before it is put right (ms). */
const DRIFT = 20;

/**
 * The line over the lanes at the cursor's time. While the clip plays it is an animation of the
 * browser's own, which runs apart from the page's thread: moved by the page in every frame, the
 * browser would go through all the keys each time.
 */
@Component({
  selector: 'editor-playhead-line',
  template: '',
  styleUrl: './playhead-line.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.recording]': 'session.recording()' },
})
export class PlayheadLine {
  protected readonly session = inject(AnimationSession);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Pixels a second. */
  readonly zoom = input.required<number>();

  private readonly duration = computed(() => (this.session.clip()?.duration ?? 0) * 1000);
  private readonly loop = computed(() => !!this.session.clip()?.loop);
  private run: Animation | null = null;

  constructor() {
    effect((onCleanup) => {
      const zoom = this.zoom(), duration = this.duration(), loop = this.loop();
      this.run = this.session.playing() && duration ? this.start(zoom, duration, loop) : null;
      onCleanup(() => this.run?.cancel());
      untracked(() => this.follow());
    });
    effect(() => {
      this.session.time();
      untracked(() => this.follow());
    });
  }

  private start(zoom: number, duration: number, loop: boolean): Animation {
    const at = (time: number) => ({ transform: PlayheadLine.place(time, zoom) });
    return this.element.animate([at(0), at(duration / 1000)], { duration, iterations: loop ? Infinity : 1, fill: 'both' });
  }

  /** Goes where the cursor is. What plays is left alone while it is close enough. */
  private follow(): void {
    const time = this.session.playhead.at, run = this.run;
    if (!run) {
      this.element.style.transform = PlayheadLine.place(time, this.zoom());
      return;
    }
    const duration = this.duration(), off = Math.abs((Number(run.currentTime) % duration) - time * 1000);
    // The end of a loop is next to its start.
    if (Math.min(off, duration - off) > DRIFT) run.currentTime = time * 1000;
  }

  private static place(time: number, zoom: number): string {
    return `translateX(${TimelineGeometry.toX(time, zoom)}px)`;
  }
}
