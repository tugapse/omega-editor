import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { MenuNode } from '@editor/context-menu/context-menu.model';
import { PopupMenuList } from './popup-menu-list';

/** How wide a submenu is taken to be when deciding which side it opens on. */
const SUBMENU_ROOM = 220;
const EDGE = 4;

/**
 * A popup menu at a screen point (a context menu): kept on screen, with
 * submenus. Closes when an option is picked, on Escape, or on a press
 * anywhere outside it.
 */
@Component({
  selector: 'editor-popup-menu',
  imports: [PopupMenuList],
  template: `
    <editor-popup-menu-list
      class="root"
      [style.left.px]="pos().left"
      [style.top.px]="pos().top"
      [items]="items()"
      [flip]="flip()"
      (picked)="run($event)"
      (contextmenu)="$event.preventDefault()"
    />
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 5000;
    }
    .root {
      position: absolute;
      pointer-events: auto;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopupMenu implements AfterViewInit {
  /** Where it opens, in viewport pixels (a mouse event's clientX / clientY). */
  readonly x = input.required<number>();
  readonly y = input.required<number>();
  readonly items = input.required<MenuNode[]>();
  readonly closed = output<void>();

  private readonly el = inject(ElementRef<HTMLElement>);
  readonly pos = signal({ left: 0, top: 0 });
  readonly flip = signal(false);

  /**
   * Implements AfterViewInit to calculate the initial positioning of the menu
   * based on the provided viewport coordinates (x, y) and ensuring it stays
   * within the viewport boundaries.
   */
  ngAfterViewInit(): void {
    const menu = this.el.nativeElement.firstElementChild as HTMLElement;
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    const left = Math.max(EDGE, Math.min(this.x(), window.innerWidth - w - EDGE));
    const top = Math.max(EDGE, Math.min(this.y(), window.innerHeight - h - EDGE));
    this.pos.set({ left, top });
    this.flip.set(left + w + SUBMENU_ROOM > window.innerWidth);
  }

  /**
   * Executes the action associated with the selected menu node.
   * Emits the closed event immediately before execution.
   * @param node The MenuNode that was picked.
   */
  async run(node: MenuNode): Promise<void> {
    this.closed.emit();
    try {
      await node.run?.();
    } catch (err) {
      console.error(`[menu] "${node.label}" failed.`, err);
    }
  }

  /**
   * Closes the menu if the click target is outside the menu element.
   * @param event The mouse down event.
   */
  @HostListener('document:mousedown', ['$event'])
  onOutside(event: MouseEvent): void {
    if (!this.el.nativeElement.contains(event.target as Node)) this.closed.emit();
  }

  /**
   * Closes the menu when the Escape key is pressed.
   */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closed.emit();
  }

  /**
   * Closes the menu when the window loses focus.
   */
  @HostListener('window:blur')
  onBlur(): void {
    this.closed.emit();
  }
}