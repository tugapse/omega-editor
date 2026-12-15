import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MenuNode } from '@editor/context-menu/context-menu.model';

/**
 * One level of a popup menu; a submenu opens on hover, beside its row.
 * @component
 */
@Component({
  selector: 'editor-popup-menu-list',
  templateUrl: './popup-menu-list.html',
  styleUrl: './popup-menu-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopupMenuList {
  /**
   * The list of menu items to display.
   * @input items - An array of MenuNode objects.
   */
  readonly items = input.required<MenuNode[]>();
  /**
   * Determines if submenus should open to the left (useful when the menu is near the right edge).
   * @input flip - Boolean indicating if the menu should flip.
   */
  readonly flip = input(false);
  /**
   * Emits the MenuNode that was picked by the user.
   * @output picked - Emits the selected MenuNode.
   */
  readonly picked = output<MenuNode>();

  /**
   * Handles the selection of a menu node.
   * @param node The MenuNode being picked.
   * @param event The mouse event associated with the pick action.
   * @returns void
   */
  pick(node: MenuNode, event: MouseEvent): void {
    event.stopPropagation();
    if (node.disabled || node.children) return;
    this.picked.emit(node);
  }
}