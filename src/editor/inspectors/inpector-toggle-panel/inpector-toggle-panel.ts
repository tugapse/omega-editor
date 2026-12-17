import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { Icon } from 'src/app/components/icon/icon';

/**
 * @description Component responsible for toggling the visibility of an inspector panel.
 * @author AI Assistant
 * @date 2026-12-13
 */
@Component({
  selector: 'editor-inpector-toggle-panel',
  imports: [Icon, CommonModule],
  templateUrl: './inpector-toggle-panel.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './inpector-toggle-panel.scss',
})
export class InpectorTogglePanel {
  /**
   * @description The title displayed on the toggle panel.
   * @type {string}
   */
  @Input() title: string = 'NoName';
  /**
   * @description Indicates whether the panel is currently collapsed.
   * @type {boolean}
   */
  @Input() collapsed: boolean = false;
  /**
   * @description Determines if the panel is permitted to be collapsed.
   * @type {boolean}
   */
  @Input() isAbleToCollapse: boolean = true;
  /**
   * @description Indicates if this panel is a child element within a larger structure.
   * @type {boolean}
   */
  @Input() isChild: boolean = false;

  /**
   * @description If true, the panel alignment is set to the right.
   * @type {boolean}
   */
  @Input() rightAlign = false;

  /**
   * @description Event emitter fired when the panel's state is toggled.
   * @event {boolean} The new collapsed state.
   */
  @Output() toggle = new EventEmitter<boolean>();

  /**
   * @description Handles the click event to toggle the panel's collapsed state.
   * @returns {void}
   */
  onToggle() {
  this.collapsed = !this.collapsed;
  this.toggle.emit(this.collapsed);
  }
}