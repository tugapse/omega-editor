import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  inject,
  input,
  output,
  AfterViewInit,
  signal,
} from '@angular/core';

/**
 * @interface MenuAction
 * @description Defines the structure for an action item within the context menu.
 */
export interface MenuAction {
  /** Unique identifier for the action. */
  id: string;
  /** The text label displayed for the action. */
  label: string;
  /** Optional icon identifier to display next to the label. */
  icon?: string;
  /** Optional keyboard shortcut for this action (e.g., "Ctrl+S"). */
  shortcut?: string;
  /** If true, the action is marked as destructive or dangerous. */
  danger?: boolean;
  /** If true, the action is disabled and cannot be selected. */
  disabled?: boolean;
  /** If true, a visual separator line will be drawn above this item. */
  separator?: boolean;
  /** Items of a submenu that opens on hover; the item itself is not picked. */
  children?: MenuAction[];
}

/**
 * A context menu at (x, y) in its container. Kept inside the container's
 * bounds; closes on Escape or a click elsewhere.
 * @component
 * @description Renders a customizable context menu anchored at specific screen coordinates. It automatically handles boundary clipping and closes when the user clicks outside or presses Escape.
 */
@Component({
  selector: 'app-asset-context-menu',
  standalone: true,
  templateUrl: './asset-context-menu.html',
  styleUrls: ['./asset-context-menu.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetContextMenuComponent implements AfterViewInit {
  /**
   * @input x - The initial X coordinate where the menu should appear.
   */
  x = input.required<number>();
  /**
   * @input y - The initial Y coordinate where the menu should appear.
   */
  y = input.required<number>();
  /**
   * @input actions - An array of MenuAction objects defining the menu items.
   */
  actions = input.required<MenuAction[]>();

  /**
   * @output picked - Emitted when a user selects an action, carrying the action's ID.
   */
  picked = output<string>();
  /**
   * @output closed - Emitted when the context menu is dismissed (e.g., by clicking outside or pressing Escape).
   */
  closed = output<void>();

  private el = inject(ElementRef<HTMLElement>);
  /**
   * @property pos - A signal holding the calculated {left, top} position of the menu.
   */
  readonly pos = signal({ left: 0, top: 0 });
  /** True when submenus open to the left, because there is no room on the right. */
  readonly subLeft = signal(false);

  /**
   * @method ngAfterViewInit
   * @description Calculates and sets the initial position of the context menu, ensuring it stays within the bounds of its parent container.
   */
  ngAfterViewInit(): void {
    const menu = this.el.nativeElement.firstElementChild as HTMLElement;
    const box = (this.el.nativeElement.offsetParent as HTMLElement | null)?.getBoundingClientRect();
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    const maxX = (box?.width ?? window.innerWidth) - w - 4;
    const maxY = (box?.height ?? window.innerHeight) - h - 4;
    const left = Math.max(4, Math.min(this.x(), maxX));
    this.pos.set({ left, top: Math.max(4, Math.min(this.y(), maxY)) });
    this.subLeft.set(left + w * 2 > (box?.width ?? window.innerWidth));
  }

  /**
   * @method onOutside
   * @description Listens for mouse down events on the document. If the target is outside the component's element, it closes the menu.
   * @param event - The MouseEvent object.
   */
  @HostListener('document:mousedown', ['$event'])
  onOutside(event: MouseEvent): void {
    if (!this.el.nativeElement.contains(event.target as Node)) this.closed.emit();
  }

  /**
   * @method onEscape
   * @description Listens for the Escape key press on the document and closes the menu.
   */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closed.emit();
  }

  /**
   * @method pick
   * @description Handles the selection of a menu action. It prevents propagation, checks for disabled state, and emits the selected action's ID.
   * @param action - The MenuAction object that was picked.
   * @param event - The MouseEvent object associated with the pick action.
   */
  pick(action: MenuAction, event: MouseEvent): void {
    event.stopPropagation();
    if (action.disabled || action.children) return;
    this.picked.emit(action.id);
  }
}