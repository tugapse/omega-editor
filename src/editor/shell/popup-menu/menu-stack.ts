import { ChangeDetectionStrategy, Component, input, output, viewChildren } from '@angular/core';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { MenuNavigator } from './menu-navigator';
import { MenuPanel } from './menu-panel';
import { MenuAnchor } from './menu-placement';

/** An open menu with its open submenus, each in a panel of its own so that long ones can scroll. */
@Component({
  selector: 'editor-menu-stack',
  imports: [MenuPanel],
  template: `
    @for (level of nav().levels(); track level.key; let i = $index) {
      <editor-menu-panel [nodes]="level.nodes" [level]="i" [nav]="nav()" [anchor]="anchorOf(i)" [dragPick]="dragPick()" (picked)="picked.emit($event)" />
    }
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 5000;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(mouseleave)': 'nav().leave()', '(contextmenu)': '$event.preventDefault()' },
})
export class MenuStack {
  readonly nav = input.required<MenuNavigator>();
  /** What the first panel opens from. */
  readonly anchor = input.required<MenuAnchor>();
  readonly dragPick = input(false);
  readonly picked = output<MenuNode>();

  private readonly panels = viewChildren(MenuPanel);

  protected anchorOf(level: number): () => MenuAnchor {
    if (!level) return () => this.anchor();
    return () => {
      const parent = this.panels().find((p) => p.level() === level - 1);
      const row = parent?.row(this.nav().openRow(level - 1) ?? 0)?.getBoundingClientRect();
      if (!parent || !row) return this.anchor();
      const panel = parent.element.getBoundingClientRect();
      return { left: panel.left, right: panel.right, top: row.top, bottom: row.bottom, side: 'beside' };
    };
  }

  /**
   * Runs what was picked. Whoever shows the menu closes it first.
   * @param node The row picked.
   */
  static async run(node: MenuNode): Promise<void> {
    try {
      await node.run?.();
    } catch (err) {
      console.error(`[menu] "${node.label}" failed.`, err);
    }
  }
}
