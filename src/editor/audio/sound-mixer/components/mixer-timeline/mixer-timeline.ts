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
import { SoundPatternPreset, SynthNote, SynthPreset } from '@editor/audio/sound-mixer/synth.types';
import { scoped } from '../../../../../i18n/i18n';
import { SoundMixerStateService } from '../../sound-mixer-state.service';
import { SoundMixerPlaybackService } from '../../sound-mixer.service';

const tr = scoped('editor.sound_mixer');

/**
 * @typedef {object} SidebarDragPayload
 * @property {'preset' | 'pattern'} type - The type of payload being dragged.
 * @property {SynthPreset} preset - The preset data if type is 'preset'.
 * @property {SoundPatternPreset} pattern - The pattern data if type is 'pattern'.
 */
export type SidebarDragPayload =
  | { type: 'preset'; preset: SynthPreset }
  | { type: 'pattern'; pattern: SoundPatternPreset };

/**
 * @interface MarqueeBox
 * @description Defines the bounding box for marquee selection.
 */
interface MarqueeBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  additive: boolean;
}

/**
 * @interface MoveSession
 * @description State tracking for a note movement operation.
 */
interface MoveSession {
  startX: number;
  startY: number;
  baseNotes: Map<string, { startTime: number; trackIndex: number }>;
  moved: boolean;
}

/**
 * @interface ResizeSession
 * @description State tracking for a note resizing operation.
 */
interface ResizeSession {
  noteId: string;
  startX: number;
  baseDuration: number;
  resized: boolean;
}

/**
 * @component
 * @description Renders the main timeline view where notes are displayed, edited, and manipulated.
 * It handles user interactions like dragging, resizing, marquee selection, and external drag-and-drop from the sidebar.
 * @event editNote Emitted when a note is edited.
 * @event seek Emitted when the timeline seeks to a specific time.
 * @event externalDropHandled Emitted after an external drag-and-drop operation is completed.
 */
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

  /**
   * @input externalDrag Payload data from the sidebar for drag-and-drop operations.
   */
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

  /**
   * @computed Calculates the total required width of the timeline container.
   * @returns {number} The calculated width.
   */
  readonly timelineWidth = computed(() => {
    const maxTime = Math.max(12, this.state.totalDuration() + 4);
    return maxTime * this.state.pixelsPerSecond() + this.trackHeaderWidth + 160;
  });

  /**
   * @computed Calculates the total required height of the timeline container.
   * @returns {number} The calculated height.
   */
  readonly timelineHeight = computed(
    () => this.rulerHeight + this.state.tracks().length * this.trackHeight + 36,
  );

  /**
   * @computed Generates an array of tick marks representing time points on the ruler.
   * @returns {number[]} An array of time values (in seconds).
   */
  readonly rulerTicks = computed(() => {
    const maxSeconds = Math.max(
      16,
      Math.ceil((this.timelineWidth() - this.trackHeaderWidth) / this.state.pixelsPerSecond()),
    );
    return Array.from({ length: maxSeconds + 1 }, (_, i) => i);
  });

  /**
   * @computed Calculates the pixel width of the smallest grid step based on snap or beat duration.
   * @returns {number} The pixel width of the grid step.
   */
  readonly gridStepPx = computed(() => {
    const step = this.state.snapSeconds() || this.state.beatDuration() / 4;
    return Math.max(8, step * this.state.pixelsPerSecond());
  });

  /**
   * @computed Calculates the pixel width corresponding to one beat duration.
   * @returns {number} The pixel width of a beat.
   */
  readonly beatStepPx = computed(() => this.state.beatDuration() * this.state.pixelsPerSecond());

  /**
   * @computed Calculates the current horizontal position (in pixels) of the playhead.
   * @returns {number} The playhead's X coordinate.
   */
  readonly playheadX = computed(() => this.playback.playbackTime() * this.state.pixelsPerSecond());

  /**
   * @computed Determines the CSS style object for the current marquee selection box.
   * @returns {{left: number; top: number; width: number; height: number} | null} The style object or null if no marquee is active.
   */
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

  /**
   * Auto-scrolls horizontally to keep the playhead visible during playback.
   * @param {number} time The current time in seconds.
   */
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

  /**
   * Handles a click event on the ruler area to seek the playback position.
   * @param {MouseEvent} event The mouse event object.
   */
  onRulerClick(event: MouseEvent): void {
    const { x } = this.localPoint(event);
    const relativeX = x - this.trackHeaderWidth;
    if (relativeX < 0) return;
    const rawTime = relativeX / this.state.pixelsPerSecond();
    this.seek.emit(this.state.snapTime(rawTime));
  }

  // ---- Marquee Multi-Selection on Empty Timeline ----

  /**
   * Handles pointer down events on the canvas area to initiate marquee selection.
   * @param {PointerEvent} event The pointer event object.
   */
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

  /**
   * Handles pointer down on a note block to initiate selection, moving, or resizing.
   * @param {PointerEvent} event The pointer event object.
   * @param {SynthNote} note The note object clicked.
   */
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

  /**
   * Handles pointer down on a note block's edge to initiate resizing.
   * @param {PointerEvent} event The pointer event object.
   * @param {SynthNote} note The note object being resized.
   */
  onResizePointerDown(event: PointerEvent, note: SynthNote): void {
    if (event.button !== 0) return;
    event.stopPropagation();
    const { x } = this.localPoint(event);
    this.resizeSession = { noteId: note.id, startX: x, baseDuration: note.duration, resized: false };
  }

  /**
   * @hostlistener 'window:pointermove'
   * Handles global pointer movement for active move or resize sessions, or for updating the marquee.
   * @param {PointerEvent} event The pointer event object.
   */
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

  /**
   * @hostlistener 'window:pointerup'
   * Clears active session states upon pointer release.
   */
  @HostListener('window:pointerup')
  onWindowPointerUp(): void {
    this.moveSession = null;
    this.resizeSession = null;
    if (this.marquee()) this.marquee.set(null);
  }

  /**
   * Updates the state selection based on the current marquee box coordinates.
   * @param {MarqueeBox} m The current marquee box.
   */
  private updateMarqueeSelection(m: MarqueeBox): void {
    const pps = this.state.pixelsPerSecond();
    const t0 = (Math.min(m.x0, m.x1) - this.trackHeaderWidth) / pps;
    const t1 = (Math.max(m.x0, m.x1) - this.trackHeaderWidth) / pps;
    const r0 = Math.floor((Math.min(m.y0, m.y1) - this.rulerHeight) / this.trackHeight);
    const r1 = Math.floor((Math.max(m.y0, m.y1) - this.rulerHeight) / this.trackHeight);
    this.state.selectInRange(t0, t1, r0, r1, m.additive);
  }

  // ---- External Drag-and-Drop (Presets & Pattern Presets from Sidebar) ----

  /**
   * Handles the dragover event to show a preview of the dropped item.
   * @param {DragEvent} event The drag event object.
   */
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

  /**
   * Clears the drag preview when the mouse leaves the timeline area.
   */
  onDragLeave(): void {
    this.dragPreview.set(null);
  }

  /**
   * Handles the drop event to place the preset or pattern onto the timeline.
   * @param {DragEvent} event The drag event object.
   */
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

  /**
   * Renames a specific track by updating the state service.
   * @param {number} index The index of the track to rename.
   * @param {Event} e The change event from the input field.
   */
  onTrackNameChange(index: number, e: Event): void {
    this.state.renameTrack(index, (e.target as HTMLInputElement).value);
  }

  /**
   * Sets the volume for a specific track by updating the state service.
   * @param {number} index The index of the track whose volume is being set.
   * @param {Event} e The change event from the input field.
   */
  onTrackVolumeInput(index: number, e: Event): void {
    this.state.setTrackVolume(index, Number((e.target as HTMLInputElement).value));
  }

  /**
   * Converts screen coordinates (clientX, clientY) relative to the timeline element's scroll position.
   * @param {{ clientX: number; clientY: number }} event The raw client event.
   * @returns {{ x: number; y: number }} The coordinates relative to the timeline content area.
   */
  private localPoint(event: { clientX: number; clientY: number }): { x: number; y: number } {
    const el = this.timelineRef.nativeElement;
    const rect = el.getBoundingClientRect();
    return {
      x: event.clientX - rect.left + el.scrollLeft,
      y: event.clientY - rect.top + el.scrollTop,
    };
  }
}