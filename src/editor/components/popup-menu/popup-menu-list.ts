import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MenuNode } from '@editor/context-menu/context-menu.model';

/** One level of a popup menu; a submenu opens on hover, beside its row. */
@Component({
  selector: 'editor-popup-menu-list',
  templateUrl: './popup-menu-list.html',
  styleUrl: './popup-menu-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopupMenuList {
  readonly items = input.required<MenuNode[]>();
  /** Submenus open to the left (the menu is near the right edge). */
  readonly flip = input(false);
  readonly picked = output<MenuNode>();

  pick(node: MenuNode, event: MouseEvent): void {
    event.stopPropagation();
    if (node.disabled || node.children) return;
    this.picked.emit(node);
  }
}
