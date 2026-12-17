import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  ElementRef,
  Renderer2,
  OnDestroy,
  NgZone,
  ChangeDetectorRef,
  ChangeDetectionStrategy
} from '@angular/core';
import { NumberRange } from 'omega-game-engine';

/**
 * @description Component responsible for displaying and editing a numerical range inspector.
 * It supports input via a native slider, a text input box, and a custom drag-and-drop
 * mechanism on the label area to adjust the range value.
 */
@Component({
  selector: 'editor-number-range-inspector',
  standalone: true,
  imports: [],
  templateUrl: './number-range-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './number-range-inspector.scss',
})
export class NumberRangeInspector implements OnDestroy {
  /**
   * @description The descriptive label displayed next to the range inspector.
   * @type {string}
   */
  @Input() label: string = '';
  /**
   * @description The immutable range object that this inspector controls.
   * @type {NumberRange}
   */
  @Input() range!: NumberRange;
  /**
   * @description Emitted when the controlled range value is successfully changed.
   * @event NumberRange
   */
  @Output() rangeChange = new EventEmitter<NumberRange>();

  /**
   * @description Reference to the native HTML input element used for slider interaction.
   * @type {ElementRef<HTMLInputElement>}
   */
  @ViewChild('sliderInput') sliderInput!: ElementRef<HTMLInputElement>;

  private isDraggingLabel = false;
  private lastX = 0;
  private unlistenMouseMove: (() => void) | null = null;
  private unlistenMouseUp: (() => void) | null = null;
  private originalCursor: string = '';

  /**
   * @description Constructs the NumberRangeInspector.
   * @param {Renderer2} renderer - Angular Renderer2 service for DOM manipulation.
   * @param {NgZone} zone - Angular NgZone for running change detection within the zone.
   * @param {ChangeDetectorRef} cdr - Angular ChangeDetectorRef to manually trigger change detection.
   */
  constructor(
    private renderer: Renderer2,
    private zone: NgZone,
    private cdr: ChangeDetectorRef,
  ) {}

  // --- Label Drag Logic (Virtual Slide Feature) ---
  /**
   * @description Initiates the drag operation when the label area is clicked.
   * Sets up global mouse listeners for movement and release.
   * @param {MouseEvent} event - The mouse event initiating the drag.
   */
  startLabelDrag(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();

    this.isDraggingLabel = true;
    this.lastX = event.clientX;

    this.originalCursor = document.body.style.cursor;
    this.renderer.setStyle(document.body, 'cursor', 'ew-resize', 1);
    this.renderer.addClass(document.body, 'no-select');

    this.unlistenMouseMove = this.renderer.listen(
      'window',
      'mousemove',
      (e: MouseEvent) => this.handleLabelMove(e),
    );
    this.unlistenMouseUp = this.renderer.listen('window', 'mouseup', () =>
      this.stopLabelDrag(),
    );
  }

  /**
   * @description Handles the movement event during a label drag operation.
   * Calculates the new value based on horizontal movement and updates the range.
   * @param {MouseEvent} event - The current mouse movement event.
   */
  private handleLabelMove(event: MouseEvent): void {
    if (!this.isDraggingLabel || !this.range) return;

    this.zone.run(() => {
      const deltaX = event.clientX - this.lastX;
      if (deltaX === 0) return;

      const pixelsForFullRange = 200;
      const rangeSpan = this.range.max - this.range.min;
      const offset = (deltaX / pixelsForFullRange) * rangeSpan;

      let newValue = this.range.value + offset;
      newValue = this.clampAndRound(newValue);

      if (newValue !== this.range.value) {
        this.lastX = event.clientX;
        this.updateValue(newValue);
      }
    });
  }

  /**
   * @description Stops the drag operation, cleans up global listeners, and restores cursor styles.
   */
  private stopLabelDrag(): void {
    if (!this.isDraggingLabel) return;

    this.zone.run(() => {
      this.isDraggingLabel = false;
      this.renderer.setStyle(document.body, 'cursor', this.originalCursor);
      this.renderer.removeClass(document.body, 'no-select');
      this.destroyListeners();
    });
  }

  // --- Native Element Input Hooks ---
  /**
   * @description Handles the 'change' event from the native slider input.
   * @param {Event} event - The change event from the input element.
   */
  onSliderChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.updateValue(parseFloat(input.value));
  }

  /**
   * @description Handles the 'input' event from the native text input element.
   * @param {Event} event - The input event from the input element.
   */
  onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.updateValue(parseFloat(input.value));
  }

  // --- Core State Updates ---
  /**
   * @description Updates the internal range value if the new value is valid and different from the current value.
   * Emits the change event and synchronizes the slider UI element.
   * @param {number} value - The new numerical value to set.
   */
  private updateValue(value: number): void {
    if (!isNaN(value) && this.range && this.range.value !== value) {
      this.range.value = value;
      this.rangeChange.emit(this.range);

      // Make sure the slider UI snaps cleanly if updated via label or input box
      if (this.sliderInput?.nativeElement) {
        this.sliderInput.nativeElement.value = value.toString();
      }

      this.cdr.detectChanges();
    }
  }

  /**
   * @description Clamps the input value between min/max and rounds it according to the range step.
   * @param {number} val - The raw value to clamp and round.
   * @returns {number} The processed, clamped, and rounded value.
   */
  private clampAndRound(val: number): number {
    if (this.range.step > 0) {
      val = Math.round(val / this.range.step) * this.range.step;
    }
    return Math.max(this.range.min, Math.min(this.range.max, val));
  }

  /**
   * @description Clears any active global mouse listeners set up during label dragging.
   */
  private destroyListeners(): void {
    if (this.unlistenMouseMove) this.unlistenMouseMove();
    if (this.unlistenMouseUp) this.unlistenMouseUp();
    this.unlistenMouseMove = null;
    this.unlistenMouseUp = null;
  }

  /**
   * @description Lifecycle hook called when the component is destroyed. Ensures all global listeners are cleaned up.
   */
  ngOnDestroy(): void {
    this.stopLabelDrag();
  }
}