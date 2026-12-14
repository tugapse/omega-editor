import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, input, output } from '@angular/core';

/**
 * @interface HomeMenuItem
 * @description Defines the structure for an item displayed in the home menu.
 */
export interface HomeMenuItem {
  id: string;
  label: string;
  icon: string;
  danger?: boolean;
  /** A line above the item. */
  separated?: boolean;
  shortcut?: string;
}

/**
 * @component HomeMenu
 * @description A small menu displayed at a specific screen point (e.g., right-click or a "⋯" button).
 * It closes automatically when an item is picked, when the user clicks outside the menu, or when the Escape key is pressed.
 */
@Component({
  selector: 'app-home-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="menu" role="menu" [style.left.px]="left()" [style.top.px]="top()">
      @for (item of items(); track item.id) {
        @if (item.separated) {
          <div class="sep"></div>
        }
        <button type="button" role="menuitem" [class.danger]="item.danger" (click)="pick(item, $event)">
          <i class="fa-solid {{ item.icon }}"></i>
          <span>{{ item.label }}</span>
          @if (item.shortcut) {
            <kbd>{{ item.shortcut }}</kbd>
          }
        </button>
      }
    </div>
  `,
  styles: `
    .menu {
      position: fixed;
      z-index: 9000;
      min-width: 190px;
      padding: 4px 0;
      background: var(--editor-panel-background);
      color: var(--editor-panel-color);
      border: var(--editor-panel-border);
      box-shadow: var(--editor-modal-shadow, 0 6px 18px rgba(0, 0, 0, 0.45));
      font-size: 13px;
    }
    button {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 7px 14px;
      border: none;
      background: none;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    button:hover {
      background: var(--editor-icon-button-hover-background);
      color: var(--editor-icon-button-hover-color);
    }
    button.danger {
      color: #e06c6c;
    }
    i {
      width: 14px;
      text-align: center;
      opacity: 0.85;
    }
    span {
      flex: 1;
    }
    kbd {
      font: inherit;
      font-size: 11px;
      opacity: 0.55;
    }
    .sep {
      height: 1px;
      margin: 4px 0;
      background: var(--editor-panel-text-input-border, rgba(255, 255, 255, 0.1));
    }
  `,
})
export class HomeMenu {
  private host = inject(ElementRef<HTMLElement>);
  /**
   * @input items
   * @description The array of menu items to display.
   */
  readonly items = input.required<HomeMenuItem[]>();
  /**
   * @input x
   * @description The X coordinate where the menu should be positioned.
   */
  readonly x = input(0);
  /**
   * @input y
   * @description The Y coordinate where the menu should be positioned.
   */
  readonly y = input(0);
  /**
   * @output picked
   * @description Emitted when a menu item is selected, carrying the ID of the selected item.
   */
  readonly picked = output<string>();
  /**
   * @output closed
   * @description Emitted when the menu is dismissed (picked, clicked outside, or Esc pressed).
   */
  readonly closed = output<void>();

  /**
   * @method left
   * @description Calculates the safe left position for the menu, ensuring it stays within the viewport boundaries.
   * @returns {number} The calculated left position in pixels.
   */
  left(): number {
    return Math.max(4, Math.min(this.x(), window.innerWidth - 200));
  }

  /**
   * @method top
   * @description Calculates the safe top position for the menu, ensuring it stays within the viewport boundaries based on item count.
   * @returns {number} The calculated top position in pixels.
   */
  top(): number {
    const height = this.items().length * 32 + 12;
    return Math.max(4, Math.min(this.y(), window.innerHeight - height));
  }

  /**
   * @method pick
   * @description Handles the selection of a menu item. Stops propagation, emits the picked ID, and closes the menu.
   * @param {HomeMenuItem} item - The item that was clicked.
   * @param {MouseEvent} event - The mouse event object.
   */
  pick(item: HomeMenuItem, event: MouseEvent): void {
    event.stopPropagation();
    this.picked.emit(item.id);
    this.closed.emit();
  }

  /**
   * @hostlistener onOutside
   * @description Listens for mouse down events on the document. If the click target is outside the component's host element, the menu closes.
   * @param {MouseEvent} event - The mouse down event.
   */
  @HostListener('document:mousedown', ['$event'])
  onOutside(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) this.closed.emit();
  }

  /**
   * @hostlistener onEscape
   * @description Listens for the Escape key press on the document, closing the menu.
   */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closed.emit();
  }

  /**
   * @hostlistener onAway
   * @description Listens for window blur or resize events, closing the menu if the focus is lost or the window changes size significantly.
   */
  @HostListener('window:blur')
  @HostListener('window:resize')
  onAway(): void {
    this.closed.emit();
  }
}