import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.searchable_menu');

/**
 * @interface MenuItem
 * @description Defines the structure for a single menu item.
 */
export interface MenuItem {
  /** Unique identifier for the menu item. */
  id: string;
  /** The type category of the menu item. */
  type: string;
  /** The internal path associated with the menu item. */
  path: string;
  /** The display name of the menu item. */
  name: string;
  /** A detailed description of the menu item. */
  description: string;
}

/**
 * @component SearchableMenuComponent
 * @description A component that displays a searchable list of menu items, allowing users to filter and select an item.
 * @event itemSelected Emitted when a user selects a menu item.
 * @event closeMenu Emitted when the menu is closed (either by selection or by clicking outside).
 */
@Component({
  selector: 'editor-searchable-menu',
  standalone: true,
  imports: [],
  templateUrl: './searchable-menu.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./searchable-menu.scss'],
})
export class SearchableMenuComponent {
  protected readonly tr = tr;

  /**
   * @input items
   * @description The array of MenuItem objects to be displayed in the menu.
   */
  @Input() items: MenuItem[] = [];
  /**
   * @input isOpen
   * @description Controls the visibility state of the menu.
   */
  @Input() isOpen = false;
  /**
   * @input menuX
   * @description The X coordinate where the menu should be positioned.
   */
  @Input() menuX = 0;
  /**
   * @input menuY
   * @description The Y coordinate where the menu should be positioned.
   */
  @Input() menuY = 0;

  /**
   * @output itemSelected
   * @description Emits the selected MenuItem when an item is clicked.
   */
  @Output() itemSelected = new EventEmitter<MenuItem>();
  /**
   * @output closeMenu
   * @description Emits an event to signal the closure of the menu.
   */
  @Output() closeMenu = new EventEmitter<void>();

  protected searchQuery = '';

  /**
   * @constructor
   * @param elementRef Reference to the host element for DOM interaction.
   */
  constructor(private elementRef: ElementRef) {}

  /**
   * @property filteredItems
   * @description Returns a filtered subset of the input items based on the current search query.
   * @returns An array of MenuItem objects matching the search criteria.
   */
  public get filteredItems(): MenuItem[] {
    if (!this.searchQuery) return this.items;
    const lowerQuery = this.searchQuery.toLowerCase();
    return this.items.filter(
      (b) =>
        b.name.toLowerCase().includes(lowerQuery) ||
        (b.description! || '').toLowerCase().includes(lowerQuery) ||
        b.type.toLowerCase().includes(lowerQuery),
    );
  }

  /**
   * @method onSearch
   * @description Handles the input event from the search field, updating the internal search query.
   * @param event The DOM event triggered by the input change.
   */
  onSearch(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
  }

  /**
   * @method onDocumentClick
   * @description Listens for clicks anywhere on the document. If the menu is open and the click occurs outside the component, it closes the menu.
   * @param event The MouseEvent object from the document.
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen) return;

    // Check if click was inside the component
    const clickedInside = this.elementRef.nativeElement.contains(event.target);
    if (!clickedInside) {
      this.closeMenu.emit();
    }
  }

  /**
   * @method selectItem
   * @description Handles the selection of a menu item. Emits the selection event, closes the menu, and clears the search query.
   * @param item The MenuItem object that was selected.
   * @param event The MouseEvent object from the selection action.
   */
  selectItem(item: MenuItem, event: MouseEvent): void {
    event.stopPropagation();
    this.itemSelected.emit(item);
    this.closeMenu.emit();
    this.searchQuery = '';
  }
}