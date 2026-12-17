import { AfterViewInit, ChangeDetectionStrategy, Component, effect, ElementRef, inject, input, output, signal } from '@angular/core';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { MenuNavigator } from './menu-navigator';
import { MenuAnchor, MenuPosition, MenuPlacement } from './menu-placement';

const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform);

/** One panel of an open menu: the menu itself, or one submenu. */
@Component({
  selector: 'editor-menu-panel',
  templateUrl: './menu-panel.html',
  styleUrl: './menu-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'menu',
    '[style.left.px]': 'place()?.left',
    '[style.top.px]': 'place()?.top',
    '[style.max-height.px]': 'place()?.maxHeight',
    '[style.visibility]': "place() ? null : 'hidden'",
  },
})
export class MenuPanel implements AfterViewInit {
  readonly nodes = input.required<MenuNode[]>();
  readonly level = input.required<number>();
  readonly nav = input.required<MenuNavigator>();
  /** Read once, when the panel appears. */
  readonly anchor = input.required<() => MenuAnchor>();
  /** The menu was opened by a press still held: letting go on a row picks it. */
  readonly dragPick = input(false);
  readonly picked = output<MenuNode>();

  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly place = signal<MenuPosition | null>(null);

  constructor() {
    // The keyboard may light a row a long menu has scrolled away.
    effect(() => {
      const index = this.nodes().findIndex((_, i) => this.nav().isLit(this.level(), i));
      if (index >= 0) this.row(index)?.scrollIntoView({ block: 'nearest' });
    });
  }

  ngAfterViewInit(): void {
    const size = { width: this.element.offsetWidth, height: this.element.offsetHeight };
    this.place.set(MenuPlacement.place(this.anchor()(), size, { width: window.innerWidth, height: window.innerHeight }));
  }

  /** The element of a row, for placing its submenu. */
  row(index: number): HTMLElement | null {
    return this.element.querySelector(`[data-row="${index}"]`);
  }

  protected shortcut(text: string): string {
    return IS_MAC ? text.replace(/Ctrl\+/g, '⌘').replace(/Shift\+/g, '⇧') : text;
  }

  protected choose(node: MenuNode, index: number): void {
    if (node.disabled) return;
    if (node.children) this.nav().show(this.level(), index);
    else this.picked.emit(node);
  }

  protected release(node: MenuNode, event: MouseEvent): void {
    if (this.dragPick() && event.button === 0 && !node.children) this.choose(node, 0);
  }
}
