import { AfterViewInit, ChangeDetectionStrategy, Component, computed, effect, ElementRef, inject, OnDestroy, signal, untracked, viewChild } from '@angular/core';
import { TrackSampler } from 'omega-game-engine';
import { scoped } from '../../../../i18n/i18n';
import { AnimationSession } from '../../animation-session.service';
import { ClipEdits, KeyRef } from '../../model/clip-edits';
import { TimelineGeometry } from '../../model/timeline-geometry';
import { PropertyPicker } from '../property-picker/property-picker';
import { TrackRow, TrackRows } from './track-row';

const tr = scoped('editor.animation.panel.animation_timeline');

/** The width of the names' column, as in the stylesheet. */
const NAMES = 260;
/** Pixels the mouse moves before a press on a key is a drag. */
const DRAG_FROM = 3;

/** The area dragged over the lanes to select keys, in pixels of the scrolled content. */
interface Marquee {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** The dope sheet: a ruler to go through time, and a lane of keys for each property. */
@Component({
  selector: 'editor-animation-timeline',
  imports: [PropertyPicker],
  templateUrl: './animation-timeline.html',
  styleUrl: './animation-timeline.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnimationTimeline implements AfterViewInit, OnDestroy {
  protected readonly tr = tr;
  protected readonly text = TrackRows.text;
  protected readonly session = inject(AnimationSession);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');

  protected readonly zoom = signal(200);
  private readonly width = signal(600);
  protected readonly marquee = signal<Marquee | null>(null);

  protected readonly rows = computed<TrackRow[]>(() => {
    const root = this.session.root(), clip = this.session.clip();
    return root && clip ? TrackRows.of(root, clip.tracks) : [];
  });
  /** The times with keys, to work on all of a pose at once. */
  protected readonly times = computed(() => {
    const clip = this.session.clip();
    return clip && clip.tracks.length > 1 ? ClipEdits.keyTimes(clip) : [];
  });
  /** Seconds the lanes cover: the clip, room after it, and the whole panel. */
  private readonly until = computed(() => Math.max((this.session.clip()?.duration ?? 1) * 1.2, TimelineGeometry.toTime(this.width() - NAMES, this.zoom())));
  protected readonly lane = computed(() => TimelineGeometry.toX(this.until(), this.zoom()));
  protected readonly marks = computed(() => TimelineGeometry.marks(this.until(), this.session.clip()?.fps ?? 60, this.zoom()));
  protected readonly cursor = computed(() => this.x(this.session.time()));

  private observer: ResizeObserver | null = null;
  private shownUri: string | null = null;

  constructor() {
    // Another clip is shown whole.
    effect(() => {
      const uri = this.session.uri();
      if (uri !== this.shownUri) untracked(() => this.fit());
      this.shownUri = uri;
    });
  }

  ngAfterViewInit(): void {
    const element = this.scroller().nativeElement;
    this.observer = new ResizeObserver(() => this.width.set(element.clientWidth));
    this.observer.observe(element);
    this.width.set(element.clientWidth || 600);
    this.fit();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  protected x(time: number): number {
    return TimelineGeometry.toX(time, this.zoom());
  }

  protected value(row: TrackRow): string {
    return TrackRows.text(TrackSampler.sample(row.track, this.session.time()));
  }

  protected selected(row: TrackRow, time: number): boolean {
    return ClipEdits.has(this.session.selection(), row.key, time);
  }

  /** Whether every key at a time is selected. */
  protected allSelected(time: number): boolean {
    const selection = this.session.selection();
    return !!selection.length && this.keysAt(time).every((r) => ClipEdits.has(selection, r.track, r.time));
  }

  protected fit(): void {
    this.zoom.set(TimelineGeometry.fit(this.session.clip()?.duration ?? 1, this.width() - NAMES));
  }

  /** Ctrl and the wheel: closer or farther, with what is under the pointer staying there. */
  protected onWheel(event: WheelEvent): void {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const element = this.scroller().nativeElement;
    const from = event.clientX - element.getBoundingClientRect().left - NAMES;
    const time = TimelineGeometry.toTime(from + element.scrollLeft, this.zoom());
    this.zoom.set(TimelineGeometry.zoom(this.zoom() * Math.exp(-event.deltaY * 0.0015)));
    requestAnimationFrame(() => (element.scrollLeft = this.x(time) - from));
  }

  // ---- Pointer

  protected scrub(event: PointerEvent): void {
    if (event.button) return;
    this.session.pause();
    const go = (e: PointerEvent) => this.session.seek(TimelineGeometry.toTime(this.at(e).x, this.zoom()));
    go(event);
    this.follow(event, go);
  }

  protected pressKey(event: PointerEvent, row: TrackRow, time: number): void {
    this.press(event, [{ track: row.key, time }], this.selected(row, time));
  }

  /** All the keys at a time, as one. */
  protected pressTime(event: PointerEvent, time: number): void {
    this.press(event, this.keysAt(time), this.allSelected(time));
  }

  private keysAt(time: number): KeyRef[] {
    return this.rows().map((row) => ({ track: row.key, time })).filter((r) => ClipEdits.keyAt(ClipEdits.track(this.session.clip()!, r.track), time));
  }

  /** Selects keys, and moves the selected ones while they are dragged. */
  private press(event: PointerEvent, refs: KeyRef[], isIn: boolean): void {
    if (event.button) return;
    event.stopPropagation();
    const selection = this.session.selection(), others = selection.filter((r) => !ClipEdits.has(refs, r.track, r.time));
    if (event.shiftKey || event.ctrlKey || event.metaKey) {
      this.session.selection.set(isIn ? others : [...others, ...refs]);
      if (isIn) return;
    } else if (!isIn) this.session.selection.set(refs);
    let moved = false;
    this.follow(
      event,
      (e) => {
        moved ||= Math.abs(e.clientX - event.clientX) >= DRAG_FROM;
        if (moved) this.session.dragSelected((e.clientX - event.clientX) / this.zoom());
      },
      () => {
        this.session.endDrag();
        // A click on one of many leaves only that one.
        if (!moved && isIn && !event.shiftKey && !event.ctrlKey && !event.metaKey) this.session.selection.set(refs);
      },
    );
  }

  /** Selects the keys in the area dragged over the lanes. */
  protected pressLanes(event: PointerEvent): void {
    if (event.button || !(event.target as Element).closest('.lane')) return;
    const start = this.at(event), kept = event.shiftKey || event.ctrlKey || event.metaKey ? this.session.selection() : [];
    this.session.selection.set(kept);
    this.follow(
      event,
      (e) => {
        const to = this.at(e);
        this.marquee.set({ x0: Math.min(start.x, to.x), x1: Math.max(start.x, to.x), y0: Math.min(start.y, to.y), y1: Math.max(start.y, to.y) });
        const inside = this.keysIn(this.marquee()!).filter((r) => !ClipEdits.has(kept, r.track, r.time));
        this.session.selection.set([...kept, ...inside]);
      },
      () => this.marquee.set(null),
    );
  }

  /** A double click on a lane puts a key there. */
  protected addAt(event: MouseEvent, row: TrackRow): void {
    if ((event.target as Element).closest('.key')) return;
    this.session.addKey(row.track, TimelineGeometry.toTime(this.at(event).x, this.zoom()));
  }

  private keysIn(area: Marquee): KeyRef[] {
    const top = this.scroller().nativeElement.getBoundingClientRect().top - this.scroller().nativeElement.scrollTop;
    const lanes = [...this.scroller().nativeElement.querySelectorAll('.row:not(.all)')].map((r) => r.getBoundingClientRect());
    return this.rows().flatMap((row, i) => {
      const box = lanes[i];
      if (!box || box.bottom - top < area.y0 || box.top - top > area.y1) return [];
      return row.track.keys.filter((k) => this.x(k.time) >= area.x0 && this.x(k.time) <= area.x1).map((k) => ({ track: row.key, time: k.time }));
    });
  }

  /** Where the pointer is in the scrolled lanes. */
  private at(event: MouseEvent): { x: number; y: number } {
    const element = this.scroller().nativeElement, box = element.getBoundingClientRect();
    return { x: event.clientX - box.left - NAMES + element.scrollLeft, y: event.clientY - box.top + element.scrollTop };
  }

  /** Follows a pointer until it is released, also outside the panel. */
  private follow(press: PointerEvent, move: (e: PointerEvent) => void, end: () => void = () => {}): void {
    const onMove = (e: PointerEvent) => e.pointerId === press.pointerId && move(e);
    const onEnd = (e: PointerEvent) => {
      if (e.pointerId !== press.pointerId) return;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      end();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
  }
}
