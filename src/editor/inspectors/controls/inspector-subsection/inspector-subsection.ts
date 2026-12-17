import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

/**
 * Lightweight collapsible sub-section used inside inspector panels.
 * This component allows grouping related inspector properties under a collapsible header.
 */
@Component({
  selector: 'editor-inspector-subsection',
  templateUrl: './inspector-subsection.html',
  styleUrl: './inspector-subsection.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InspectorSubsection {
  /**
   * The title displayed for the subsection header.
   * @type {string}
   */
  @Input() title = '';
  /**
   * Determines if the subsection is currently collapsed.
   * @type {boolean}
   */
  @Input() folded = false;
  /**
   * Indicates if the subsection contains dirty properties.
   * @type {boolean}
   */
  @Input() dirty = false;
  /**
   * The title displayed when the subsection is dirty.
   * @type {string}
   */
  @Input() dirtyTitle = '';
  /**
   * Emits a change event when the subsection's folded state is toggled.
   * @event foldedChange
   */
  @Output() foldedChange = new EventEmitter<boolean>();

  /**
   * Toggles the folded state of the subsection by emitting a change event.
   * @returns {void}
   */
  toggle(): void {
    this.foldedChange.emit(!this.folded);
  }
}