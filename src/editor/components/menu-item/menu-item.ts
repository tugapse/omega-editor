import { Component, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * @interface MenuItem
 * @description Defines the structure for a menu item, which can optionally contain sub-items.
 */
export interface MenuItem {
  id: string;
  label: string;
  items?: MenuItem[];
}

/**
 * @component MenuItemComponent
 * @description A component responsible for rendering a single menu item, handling hover states,
 * and emitting an event when a selection is made.
 * @param item The required MenuItem object to display.
 * @param isRoot A boolean indicating if this item is a top-level root item.
 */
@Component({
  selector: 'app-menu-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu-item.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./menu-item.scss'],
})
export class MenuItemComponent {
  /**
   * @input item
   * @description The menu item data structure.
   */
  item = input.required<MenuItem>();
  /**
   * @input isRoot
   * @description Flag to determine if the item is a root element in the menu structure.
   */
  isRoot = input<boolean>(false);
  /**
   * @output onItemClick
   * @description Emits the selected MenuItem when the user clicks on it.
   */
  onItemClick = output<MenuItem>();

  /**
   * @signal isOpen
   * @description Controls the visibility state of the menu item (e.g., for dropdowns).
   */
  isOpen = signal<boolean>(false);
  private leaveTimeout: any = null;
  private readonly _debounceTime = 250;

  /**
   * @method onMouseEnter
   * @description Sets the menu item's open state to true when the mouse enters the component area.
   */
  onMouseEnter() {
    if (this.leaveTimeout) {
      clearTimeout(this.leaveTimeout);
      this.leaveTimeout = null;
    }
    this.isOpen.set(true);
  }

  /**
   * @method onMouseLeave
   * @description Sets a debounced timeout to close the menu item when the mouse leaves the component area.
   */
  onMouseLeave() {
    this.leaveTimeout = setTimeout(() => {
      this.isOpen.set(false);
    }, this._debounceTime);
  }

  /**
   * @method onItemClickHandler
   * @description Handles the click event on a menu item. Prevents navigation if the clicked item is the parent
   * of the current item, otherwise emits the click event.
   * @param clickedItem The MenuItem that was clicked.
   */
  onItemClickHandler(clickedItem: MenuItem) {
    const currentItem = this.item();

    if (
      currentItem.items &&
      currentItem.items.length > 0 &&
      clickedItem.id === currentItem.id
    ) {
      return;
    }

    this.onItemClick.emit(clickedItem); // Cleanly close menu tree on final selection
  }
}