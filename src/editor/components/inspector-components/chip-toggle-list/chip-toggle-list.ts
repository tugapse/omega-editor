import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

/**
 * @interface ChipToggleItem
 * @description Defines the structure for an individual item within the chip toggle list.
 */
export interface ChipToggleItem {
  /** The visible label for the chip. */
  label: string;
  /** Indicates whether the chip is currently selected or active. */
  active: boolean;
  /** Optional. If true, the chip cannot be toggled. */
  disabled?: boolean;
  /** Optional. A tooltip title displayed when hovering over the chip. */
  title?: string;
}

/**
 * @component ChipToggleList
 * @description A reusable component that displays a list of toggleable chips, typically used for filtering layers, biomes, or tags within inspector panels.
 * @param items The array of ChipToggleItem objects to display.
 * @param listTitle The title displayed above the chip list.
 * @event toggleIndex Emitted when a chip is toggled, providing the index of the toggled item.
 */
@Component({
  selector: 'editor-chip-toggle-list',
  templateUrl: './chip-toggle-list.html',
  styleUrl: './chip-toggle-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipToggleList {
  /**
   * @input items
   * @description The list of items to render in the toggle list.
   */
  @Input() items: ChipToggleItem[] = [];
  /**
   * @input listTitle
   * @description The title to display for this list component.
   */
  @Input() listTitle = '';
  /**
   * @output toggleIndex
   * @description Emits the index of the item that was toggled.
   */
  @Output() toggleIndex = new EventEmitter<number>();
}