import { Component, Input, Output, EventEmitter, OnInit, HostListener, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('app.dropdown');

/**
 * @interface DropdownItem
 * @description Defines the structure for an item within the dropdown list.
 */
export interface DropdownItem {
  /** The unique key identifier for the item. */
  key: string;
  /** The value associated with the item, which can be a string or a number. */
  value: string|number;
}

/**
 * @component DropdownComponent
 * @description A reusable component that displays a selectable list of items, allowing the user to choose one.
 * It handles the open/close state and emits an event when an item is selected.
 */
@Component({
  selector: 'app-dropdown',
  templateUrl: "./dropdown.html",
  styleUrl: './dropdown.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: []
})
export class DropdownComponent implements OnInit, OnDestroy {
  /** Translation object scoped to 'app.dropdown'. */
  protected readonly tr = tr;

  /**
   * @input selectedItem
   * @description The item currently selected in the dropdown.
   */
  @Input() selectedItem: DropdownItem | null = null;
  /**
   * @input items
   * @description An array of available items to be displayed in the dropdown.
   */
  @Input() items: DropdownItem[] = [];
  /**
   * @output itemSelected
   * @description Emitted when a user selects an item from the dropdown.
   */
  @Output() itemSelected = new EventEmitter<DropdownItem>();

  /** Controls the visibility state of the dropdown. */
  public isOpen: boolean = false;

  /** Listener function bound to the document's mouseup event. */
  private mouseListener: (() => void) | null = null;

  /**
   * @constructor
   * Initializes the component.
   */
  constructor() { }

  /**
   * @method ngOnInit
   * @description Lifecycle hook executed after component initialization. Sets up the global mouseup listener to close the dropdown when clicking outside.
   */
  ngOnInit(): void {
    this.mouseListener = () => {
      if (this.isOpen) {
        this.isOpen = false;
      }
    };
    document.addEventListener('mouseup', this.mouseListener);
  }

  /**
   * @method ngOnDestroy
   * @description Lifecycle hook executed before component destruction. Cleans up the global mouseup listener to prevent memory leaks.
   */
  ngOnDestroy(): void {
    if (this.mouseListener) {
      document.removeEventListener('mouseup', this.mouseListener);
    }
  }

  /**
   * @method toggleDropdown
   * @description Toggles the open/closed state of the dropdown component.
   */
  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
  }

  /**
   * @method selectItem
   * @description Handles the selection of an item. Updates the internal state, emits the selection event, and closes the dropdown.
   * @param item The DropdownItem that was selected by the user.
   */
  selectItem(item: DropdownItem): void {
    
    this.selectedItem = item;
    this.itemSelected.emit(item);
    this.isOpen = false;
  }
}