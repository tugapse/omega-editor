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

export interface MenuAction {
  id: string;
  label: string;
  icon?: string;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  /** Draws a line above the item. */
  separator?: boolean;
}

/**
 * A context menu at (x, y) in its container. Kept inside the container's
 * bounds; closes on Escape or a click elsewhere.
 */
@Component({
  selector: 'app-asset-context-menu',
  standalone: true,
  templateUrl: './asset-context-menu.html',
  styleUrls: ['./asset-context-menu.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetContextMenuComponent implements AfterViewInit {
  x = input.required<number>();
  y = input.required<number>();
  actions = input.required<MenuAction[]>();

  picked = output<string>();
  closed = output<void>();

  private el = inject(ElementRef<HTMLElement>);
  readonly pos = signal({ left: 0, top: 0 });

  ngAfterViewInit(): void {
    const menu = this.el.nativeElement.firstElementChild as HTMLElement;
    const box = (this.el.nativeElement.offsetParent as HTMLElement | null)?.getBoundingClientRect();
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    const maxX = (box?.width ?? window.innerWidth) - w - 4;
    const maxY = (box?.height ?? window.innerHeight) - h - 4;
    this.pos.set({ left: Math.max(4, Math.min(this.x(), maxX)), top: Math.max(4, Math.min(this.y(), maxY)) });
  }

  @HostListener('document:mousedown', ['$event'])
  onOutside(event: MouseEvent): void {
    if (!this.el.nativeElement.contains(event.target as Node)) this.closed.emit();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closed.emit();
  }

  pick(action: MenuAction, event: MouseEvent): void {
    event.stopPropagation();
    if (action.disabled) return;
    this.picked.emit(action.id);
  }
}
