import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import {
  DropdownComponent,
  DropdownItem,
} from 'src/app/components/dropdown/dropdown';
/**
 * @description Component responsible for displaying and managing a selection from a predefined list of enum items.
 * It provides an interface for selecting a specific enum value via a dropdown mechanism.
 */
@Component({
  selector: 'editor-enum-inspector',
  imports: [DropdownComponent],
  templateUrl: './enum-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './enum-inspector.scss',
})
export class EnumInspector {
  /**
   * @description The human-readable label displayed for this inspector component.
   * @param label The label string.
   */
  @Input({ required: true }) label: string = '';
  /**
   * @description The array of available options for the dropdown.
   * @param items An array of DropdownItem objects.
   */
  @Input() items: DropdownItem[] = [];
  /**
   * @description Setter for the selected value. It finds the corresponding DropdownItem based on the provided numeric value.
   * @param value The numeric value of the selected item.
   */
  @Input() set selected(value:number){
    
    this._selected = this.items.find(e=> +e.value == value) || this.items[0];
  };
  
  _selected!: DropdownItem;
  /**
   * @description Event emitter that fires when the user selects a new item from the dropdown.
   * @event change Emits the selected DropdownItem.
   */
  @Output() change = new EventEmitter<DropdownItem>();

}