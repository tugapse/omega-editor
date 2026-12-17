import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { Toggle } from "src/app/components/toggle/toggle";

/**
 * @description Component responsible for displaying and managing a boolean input field within an inspector panel.
 * It utilizes a Toggle component internally to represent the boolean state.
 */
@Component({
  selector: 'app-boolean-inspector',
  imports: [Toggle],
  templateUrl: './boolean-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './boolean-inspector.scss'
})
export class BooleanInspector {
  /**
   * @description The current boolean state of the inspector control.
   * @type {boolean}
   */
  @Input() active: boolean = false;
  /**
   * @description The descriptive label displayed alongside the boolean control.
   * @type {string}
   */
  @Input() label: string = "";
  /**
   * @description Event emitter fired when the boolean state changes.
   * @event {boolean}
   */
  @Output() change: EventEmitter<boolean> = new EventEmitter();
}