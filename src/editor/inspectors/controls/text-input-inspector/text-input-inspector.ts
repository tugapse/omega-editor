import { Component, EventEmitter, Input, Output, output, ChangeDetectionStrategy } from '@angular/core';
import { DragEventData, DragHandleDirective } from '@editor/shared/directives/mouse-drag.directive';

/**
 * @description Component responsible for rendering and handling input for a text field within the inspector panel.
 * It supports both standard text input and numeric input, with optional drag-based value adjustment for numbers.
 */
@Component({
  selector: 'editor-text-input-inspector',
  imports: [DragHandleDirective],
  templateUrl: './text-input-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './text-input-inspector.scss'
})
export class TextInputInspector {
  /**
   * @description The descriptive label displayed alongside the input field.
   * @type {string}
   */
  @Input() label!: string;
  /**
   * @description The current value displayed or edited in the input field. Can be a string or a number.
   * @type {string | number}
   */
  @Input() value!: string | number;
  /**
   * @description Flag to determine if the input should be treated as a numeric value.
   * @type {boolean}
   */
  @Input() isNumber = false;
  /**
   * @description Scaling factor applied when adjusting the value via drag events.
   * @type {number}
   */
  @Input() dragScale = 1.0;
  /**
   * @description The number of decimal places to maintain when handling numeric input changes.
   * @type {number}
   */
  @Input() numberDecimals = 6;


  /**
   * @description Event emitter that fires whenever the input value changes.
   * @event {string | number}
   */
  @Output() change = new EventEmitter<string | number>();

  /**
   * @description Handles the change event from the underlying HTML input element.
   * Converts the input value to a number if isNumber is true, updates the component's value, and emits the change event.
   * @param {Event} $event The DOM event triggered by the input change.
   */
  onChange($event: Event) {

    const newValue = ($event.target as any).value;
    this.value = this.isNumber ? Number(newValue) : newValue;
    this.change.emit(this.value);
    
  }

  /**
   * @description Handles the drag event, typically used for adjusting numeric values by dragging.
   * Calculates the new value based on the delta X, applies the drag scale, and formats the result to the specified decimal places.
   * @param {DragEventData} $event The data object containing drag information (e.g., deltaX).
   */
  onDrag($event: DragEventData) {
    
    if (this.isNumber) {
      const newValue = ($event.deltaX * this.dragScale) + (+this.value || 0);
      this.value = Number(  newValue.toFixed(this.numberDecimals)) as number;
      this.change.emit(this.value);
    }
  }
}