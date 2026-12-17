import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, input, OnDestroy, signal } from '@angular/core';
import { MenuNode } from '@editor/context-menu/context-menu.model';
import { MenuNavigator } from '../popup-menu/menu-navigator';
import { MenuAnchor } from '../popup-menu/menu-placement';
import { MenuStack, runMenuNode } from '../popup-menu/menu-stack';

/** A menu of the bar. */
export interface BarMenu {
  id: string;
  label: string;
  /** Its rows as things are now: asked for each time it opens. */
  items: () => MenuNode[];
}

/**
 * A menu bar, as desktop programs have: a press opens a menu, and with one
 * open the pointer or the arrows go from one to the next. Picking, Escape and
 * a press outside close it. F10 opens it from the keyboard.
 */
@Component({
  selector: 'editor-menu-bar',
  imports: [MenuStack],
  templateUrl: './menu-bar.html',
  styleUrl: './menu-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'menubar' },
})
export class MenuBar implements OnDestroy {
  readonly menus = input.required<BarMenu[]>();

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly nav = new MenuNavigator();
  /** The open menu: its place in the bar, and what its panel opens from. */
  protected readonly open = signal<{ index: number; anchor: MenuAnchor } | null>(null);
  /** The press that opened the menu is still held. */
  protected readonly held = signal(false);

  ngOnDestroy(): void {
    this.close();
  }

  /** Opens a menu in place of the open one. */
  show(index: number, fromKeyboard = false): void {
    const menu = this.menus()[index];
    const button = this.buttons()[index];
    if (!menu || !button) return;
    const { left, right, top, bottom } = button.getBoundingClientRect();
    this.nav.reset(menu.items(), fromKeyboard);
    if (!this.open()) document.addEventListener('keydown', this.onKey, true);
    this.open.set({ index, anchor: { left, right, top, bottom, side: 'below' } });
  }

  close(): void {
    this.nav.leave();
    this.held.set(false);
    this.open.set(null);
    document.removeEventListener('keydown', this.onKey, true);
  }

  // --- pointer ---

  protected press(index: number, event: MouseEvent): void {
    if (event.button !== 0) return;
    // The focus stays where it is: what the menu acts on keeps its shortcuts.
    event.preventDefault();
    if (this.open()?.index === index) return this.close();
    this.show(index);
    this.held.set(true);
  }

  /** With a menu open, the pointer alone changes to another. */
  protected hover(index: number): void {
    const open = this.open();
    if (open && open.index !== index) this.show(index);
  }

  /** Enter and Space on a button, and assistive technology. Real clicks were answered by the press. */
  protected activate(index: number, event: MouseEvent): void {
    if (event.detail === 0) this.show(index, true);
  }

  protected pick(node: MenuNode): void {
    this.close();
    void runMenuNode(node);
  }

  @HostListener('document:mouseup')
  onRelease(): void {
    this.held.set(false);
  }

  @HostListener('document:mousedown', ['$event'])
  onOutside(event: MouseEvent): void {
    if (this.open() && !this.el.nativeElement.contains(event.target as Node)) this.close();
  }

  @HostListener('window:blur')
  @HostListener('window:resize')
  onAway(): void {
    if (this.open()) this.close();
  }

  // --- keyboard ---

  @HostListener('document:keydown.f10', ['$event'])
  onMenuKey(event: Event): void {
    if (event.defaultPrevented || this.open() || !this.el.nativeElement.checkVisibility({ visibilityProperty: true })) return;
    event.preventDefault();
    this.show(0, true);
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    const open = this.open();
    if (!open) return;
    const result = event.key === 'F10' ? { kind: 'close' as const } : this.nav.key(event);
    if (!result) return;
    event.preventDefault();
    event.stopPropagation();
    const count = this.menus().length;
    if (result.kind === 'pick') this.pick(result.node);
    else if (result.kind === 'close') this.close();
    else if (result.kind === 'after') this.show((open.index + 1) % count, true);
    else if (result.kind === 'before') this.show((open.index + count - 1) % count, true);
  };

  private buttons(): HTMLElement[] {
    return [...this.el.nativeElement.querySelectorAll<HTMLElement>('button')];
  }
}
