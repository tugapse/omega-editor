import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';

/**
 * @description A reusable toggle component that emits a change event when its state is toggled.
 * @component
 */
@Component({
  selector: 'app-toggle',
  imports: [],
  templateUrl: './toggle.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './toggle.scss'
})
export class Toggle {
  /**
   * @description Event emitter that fires a boolean value whenever the toggle state changes.
   * @event change
   */
  @Output() change = new EventEmitter<boolean>();
  /**
   * @description The current active state of the toggle. Defaults to false.
   * @input active
   */
  @Input() active = false;
}