import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  EventEmitter,
  HostListener,
  inject,
  Input,
  Output,
  signal,
  ViewChild,
} from '@angular/core';
import { SoundPatternPreset, SynthNote, SynthPreset } from '@editor/models/synth.types';
import { scoped } from '../../../../../i18n/i18n';
import { SoundMixerStateService } from '../../sound-mixer-state.service';
import { SoundMixerPlaybackService } from '../../sound-mixer.service';

const tr = scoped('editor.sound_mixer');

export type SidebarDragPayload =
  | { type: 'preset'; preset: SynthPreset }
  | { type: 'pattern'; pattern: SoundPatternPreset };

interface MarqueeBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  additive: boolean;
}

interface MoveSession {
  startX: number;
  startY: number;
  baseNotes: Map<string, { startTime: number; trackIndex: number }>;
  moved: boolean;
}

interface ResizeSession {
  noteId: string;
  startX: number;
  baseDuration: number;
  resized: boolean;
}

@Component({
  selector: 'app-mixer-timeline',
  standalone: true,
  templateUrl: './mixer-timeline.html',
  styleUrl: './mixer-timeline.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MixerTimelineComponent {
  protected readonly tr = tr;
  protected readonly Math = Math;
  protected readonly state = inject(SoundMixerStateService);
  protected readonly playback = inject(SoundMixerPlaybackService);

  @ViewChild('timelineContainer') timelineRef!: ElementRef<HTMLDivElement>;

  @Input() externalDrag: SidebarDragPayload | null = null;

  @Output() editNote = new EventEmitter<SynthNote>();
  @Output() seek = new EventEmitter<number>();
  @Output() externalDropHandled = new EventEmitter<void>();

  readonly trackHeight = 68;
  readonly rulerHeight = 30;
  readonly trackHeaderWidth = 148;

  readonly dragPreview = signal<{ left: number; top: number; width: number; height: number } | null>(null);
  readonly marquee = signal<MarqueeBox | null>(null);

  private moveSession: MoveSession | null = null;
  private resizeSession: ResizeSession | null = null;

  readonly timelineWidth = computed(() => {
    const maxTime = Math.max(12, this.state.totalDuration() + 4);
    return maxTime * this.state.pixelsPerSecond() + this.trackHeaderWidth + 160;
  });

  readonly timelineHeight = computed(
    () => this.rulerHeight + this.state.tracks().length * this.trackHeight + 36,
  );

  readonly rulerTicks = computed(() => {
    const maxSeconds = Math.max(
      16,
      Math.ceil((this.timelineWidth() - this.trackHeaderWidth) / this.state.pixelsPerSecond()),
    );
    return Array.from({ length: maxSeconds + 1 }, (_, i) => i);
  });

  readonly gridStepPx = computed(() => {
    const step = this.state.snapSeconds() || this.state.beatDuration() / 4;
    return Math.max(8, step * this.state.pixelsPerSecond());
  });

  readonly beatStepPx = computed(() => this.state.beatDuration() * this.state.pixelsPerSecond());

  readonly playheadX = computed(() => this.playback.playbackTime() * this.state.pixelsPerSecond());

  readonly marqueeStyle = computed(() => {
    const m = this.marquee();
    if (!m) return null;
    return {
      left: Math.min(m.x0, m.x1),
      top: Math.min(m.y0, m.y1),
      width: Math.abs(m.x1 - m.x0),
      height: Math.abs(m.y1 - m.y0),
    };
  });

  /** Auto-scrolls horizontally to keep the playhead visible during playback. */
  ensurePlayheadVisible(time: number): void {
    if (!this.timelineRef) return;
    const container = this.timelineRef.nativeElement;
    const playheadAbsoluteX = time * this.state.pixelsPerSecond() + this.trackHeaderWidth;
    if (playheadAbsoluteX > container.scrollLeft + container.clientWidth - 90) {
      container.scrollLeft = playheadAbsoluteX - container.clientWidth + 140;
    } else if (time === 0) {
      container.scrollLeft = 0;
    }
  }

  // ---- Ruler Seek ----

  onRulerClick(event: MouseEvent): void {
    const { x } = this.localPoint(event);
    const relativeX = x - this.trackHeaderWidth;
    if (relativeX < 0) return;
    const rawTime = relativeX / this.state.pixelsPerSecond();
    this.seek.emit(this.state.snapTime(rawTime));
  }

  // ---- Marquee Multi-Selection on Empty Timeline ----

  onCanvasPointerDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest('.note-block, .track-header, .timeline-ruler, .add-track-row')) return;

    const { x, y } = this.localPoint(event);
    if (x < this.trackHeaderWidth || y < this.rulerHeight) return;

    const additive = event.shiftKey || event.ctrlKey || event.metaKey;
    if (!additive) this.state.clearSelection();
    this.marquee.set({ x0: x, y0: y, x1: x, y1: y, additive });
  }

  // ---- Note Selection, Multi-Move & Resize ----

  onNotePointerDown(event: PointerEvent, note: SynthNote): void {
    if (event.button !== 0) return;
    event.stopPropagation();

    const modifier = event.shiftKey || event.ctrlKey || event.metaKey;
    if (modifier) {
      this.state.toggleSelect(note.id);
    } else if (!this.state.isSelected(note.id)) {
      this.state.selectSingle(note.id);
    }

    const baseNotes = new Map<string, { startTime: number; trackIndex: number }>();
    for (const selected of this.state.selectedNotes()) {
      baseNotes.set(selected.id, { startTime: selected.startTime, trackIndex: selected.trackIndex });
    }
    if (!baseNotes.size) return;

    const { x, y } = this.localPoint(event);
    this.moveSession = { startX: x, startY: y, baseNotes, moved: false };
  }

  onResizePointerDown(event: PointerEvent, note: SynthNote): void {
    if (event.button !== 0) return;
    event.stopPropagation();
    const { x } = this.localPoint(event);
    this.resizeSession = { noteId: note.id, startX: x, baseDuration: note.duration, resized: false };
  }

  @HostListener('window:pointermove', ['$event'])
  onWindowPointerMove(event: PointerEvent): void {
    if (this.resizeSession) {
      const { x } = this.localPoint(event);
      const deltaTime = (x - this.resizeSession.startX) / this.state.pixelsPerSecond();
      if (!this.resizeSession.resized && Math.abs(x - this.resizeSession.startX) > 3) {
        this.state.pushHistory();
        this.resizeSession.resized = true;
      }
      if (this.resizeSession.resized) {
        this.state.resizeNoteDuration(this.resizeSession.noteId, this.resizeSession.baseDuration + deltaTime);
      }
      return;
    }

    if (this.moveSession) {
      const { x, y } = this.localPoint(event);
      const dx = x - this.moveSession.startX;
      const dy = y - this.moveSession.startY;
      if (!this.moveSession.moved && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
        this.state.pushHistory();
        this.moveSession.moved = true;
      }
      if (this.moveSession.moved) {
        const deltaTime = dx / this.state.pixelsPerSecond();
        const deltaTrack = Math.round(dy / this.trackHeight);
        this.state.moveNotes(this.moveSession.baseNotes, deltaTime, deltaTrack);
      }
      return;
    }

    const m = this.marquee();
    if (m) {
      const { x, y } = this.localPoint(event);
      const next: MarqueeBox = { ...m, x1: x, y1: y };
      this.marquee.set(next);
      this.updateMarqueeSelection(next);
    }
  }

  @HostListener('window:pointerup')
  onWindowPointerUp(): void {
    this.moveSession = null;
    this.resizeSession = null;
    if (this.marquee()) this.marquee.set(null);
  }

  private updateMarqueeSelection(m: MarqueeBox): void {
    const pps = this.state.pixelsPerSecond();
    const t0 = (Math.min(m.x0, m.x1) - this.trackHeaderWidth) / pps;
    const t1 = (Math.max(m.x0, m.x1) - this.trackHeaderWidth) / pps;
    const r0 = Math.floor((Math.min(m.y0, m.y1) - this.rulerHeight) / this.trackHeight);
    const r1 = Math.floor((Math.max(m.y0, m.y1) - this.rulerHeight) / this.trackHeight);
    this.state.selectInRange(t0, t1, r0, r1, m.additive);
  }

  // ---- External Drag-and-Drop (Presets & Pattern Presets from Sidebar) ----

  onDragOver(event: DragEvent): void {
    if (!this.externalDrag) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';

    const { x, y } = this.localPoint(event);
    const snappedTime = this.state.snapTime((x - this.trackHeaderWidth) / this.state.pixelsPerSecond());
    const trackIndex = Math.max(
      0,
      Math.min(this.state.tracks().length - 1, Math.floor((y - this.rulerHeight) / this.trackHeight)),
    );

    if (this.externalDrag.type === 'preset') {
      const duration = this.externalDrag.preset.duration || 0.5;
      this.dragPreview.set({
        left: snappedTime * this.state.pixelsPerSecond() + this.trackHeaderWidth,
        top: trackIndex * this.trackHeight + this.rulerHeight,
        width: duration * this.state.pixelsPerSecond(),
        height: this.trackHeight,
      });
    } else {
      const pattern = this.externalDrag.pattern;
      const trackSpan = pattern.notes.length
        ? Math.max(...pattern.notes.map((n) => n.trackOffset)) + 1
        : 1;
      this.dragPreview.set({
        left: snappedTime * this.state.pixelsPerSecond() + this.trackHeaderWidth,
        top: trackIndex * this.trackHeight + this.rulerHeight,
        width: pattern.duration * this.state.pixelsPerSecond(),
        height: trackSpan * this.trackHeight,
      });
    }
  }

  onDragLeave(): void {
    this.dragPreview.set(null);
  }

  onDrop(event: DragEvent): void {
    if (!this.externalDrag) return;
    event.preventDefault();
    this.dragPreview.set(null);

    const { x, y } = this.localPoint(event);
    const snappedTime = this.state.snapTime((x - this.trackHeaderWidth) / this.state.pixelsPerSecond());
    const trackIndex = Math.max(
      0,
      Math.min(this.state.tracks().length - 1, Math.floor((y - this.rulerHeight) / this.trackHeight)),
    );

    if (this.externalDrag.type === 'preset') {
      this.state.addNoteFromPreset(this.externalDrag.preset, snappedTime, trackIndex);
    } else {
      this.state.placePattern(this.externalDrag.pattern, snappedTime, trackIndex);
    }
    this.externalDropHandled.emit();
  }

  // ---- Track Controls ----

  onTrackNameChange(index: number, e: Event): void {
    this.state.renameTrack(index, (e.target as HTMLInputElement).value);
  }

  onTrackVolumeInput(index: number, e: Event): void {
    this.state.setTrackVolume(index, Number((e.target as HTMLInputElement).value));
  }

  private localPoint(event: { clientX: number; clientY: number }): { x: number; y: number } {
    const el = this.timelineRef.nativeElement;
    const rect = el.getBoundingClientRect();
    return {
      x: event.clientX - rect.left + el.scrollLeft,
      y: event.clientY - rect.top + el.scrollTop,
    };
  }
}
