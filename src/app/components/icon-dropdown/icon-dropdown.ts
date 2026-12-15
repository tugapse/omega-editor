import { ChangeDetectionStrategy, Component, ElementRef, HostListener, input, output, signal } from '@angular/core';
import { Icon } from '../icon/icon';
import { DropdownItem } from '../dropdown/dropdown';

/**
 * An icon button that opens a list to pick one item from (the picked one is checked).
 * This component handles the display, opening, positioning, and selection logic for an icon dropdown menu.
 */
@Component({
  selector: 'app-icon-dropdown',
  imports: [Icon],
  templateUrl: './icon-dropdown.html',
  styleUrl: './icon-dropdown.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconDropdown {
  /** The name of the icon to display on the button. */
  readonly iconName = input.required<string>();
  /** Optional label displayed alongside the icon. */
  readonly label = input('');
  /** Array of available items in the dropdown list. */
  readonly items = input<DropdownItem[]>([]);
  /** The currently selected item, if any. */
  readonly selectedItem = input<DropdownItem | null>(null);
  /** Emits the selected item when a user picks one from the list. */
  readonly itemSelected = output<DropdownItem>();

  /** Internal signal controlling the open/closed state of the dropdown. */
  protected readonly open = signal(false);
  /** Internal signal storing the calculated position for the dropdown menu. */
  protected readonly position = signal({ top: 0, right: 0 });

  /**
   * @param host The host element reference for positioning calculations.
   */
  constructor(private readonly host: ElementRef<HTMLElement>) {}

  /**
   * Toggles the dropdown's open state. If opening, it calculates the necessary position relative to the host element.
   */
  protected toggle(): void {
    if (this.open()) {
      this.open.set(false);
      return;
    }
    const rect = this.host.nativeElement.getBoundingClientRect();
    this.position.set({ top: rect.bottom + 2, right: Math.max(4, window.innerWidth - rect.right) });
    this.open.set(true);
  }

  /**
   * Handles the selection of an item from the dropdown.
   * @param item The DropdownItem that was picked by the user.
   */
  protected pick(item: DropdownItem): void {
    this.open.set(false);
    this.itemSelected.emit(item);
  }

  /**
   * Listens for mouse down events anywhere on the document. Closes the dropdown if the click occurs outside the component's host element.
   * @param event The MouseEvent object.
   */
  @HostListener('document:mousedown', ['$event'])
  protected onOutside(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.open.set(false);
  }

  /**
   * Listens for the Escape key press on the document. Closes the dropdown when Escape is pressed.
   */
  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.open.set(false);
  }
}