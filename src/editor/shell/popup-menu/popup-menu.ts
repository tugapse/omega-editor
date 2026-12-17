import { ChangeDetectionStrategy, Component, computed, ElementRef, HostListener, inject, input, OnDestroy, OnInit, output } from '@angular/core';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { MenuNavigator } from './menu-navigator';
import { MenuStack } from './menu-stack';
import { MenuPlacement } from './menu-placement';

/**
 * A popup menu at a screen point (a context menu): kept on screen, with
 * submenus and the keyboard. Closes when an option is picked, on Escape, or
 * on a press anywhere outside it.
 */
@Component({
  selector: 'editor-popup-menu',
  imports: [MenuStack],
  template: `<editor-menu-stack [nav]="nav" [anchor]="anchor()" (picked)="pick($event)" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopupMenu implements OnInit, OnDestroy {
  /** Where it opens, in viewport pixels (a mouse event's clientX / clientY). */
  readonly x = input.required<number>();
  readonly y = input.required<number>();
  readonly items = input.required<MenuNode[]>();
  readonly closed = output<void>();

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly nav = new MenuNavigator();
  protected readonly anchor = computed(() => MenuPlacement.atPoint(this.x(), this.y()));

  ngOnInit(): void {
    this.nav.reset(this.items());
    // Before anyone else: the page under an open menu gets no keys.
    document.addEventListener('keydown', this.onKey, true);
  }

  ngOnDestroy(): void {
    this.nav.leave();
    document.removeEventListener('keydown', this.onKey, true);
  }

  protected pick(node: MenuNode): void {
    this.closed.emit();
    void MenuStack.run(node);
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    const result = this.nav.key(event);
    if (!result) return;
    event.preventDefault();
    event.stopPropagation();
    if (result.kind === 'pick') this.pick(result.node);
    else if (result.kind === 'close') this.closed.emit();
  };

  @HostListener('document:mousedown', ['$event'])
  onOutside(event: MouseEvent): void {
    if (!this.el.nativeElement.contains(event.target as Node)) this.closed.emit();
  }

  @HostListener('window:blur')
  onBlur(): void {
    this.closed.emit();
  }
}
