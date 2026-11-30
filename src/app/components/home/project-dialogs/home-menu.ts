import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, input, output } from '@angular/core';

export interface HomeMenuItem {
  id: string;
  label: string;
  icon: string;
  danger?: boolean;
  /** A line above the item. */
  separated?: boolean;
  shortcut?: string;
}

/** A small menu at a screen point (right-click or a "⋯" button); closes on a pick, outside click or Esc. */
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
  readonly items = input.required<HomeMenuItem[]>();
  readonly x = input(0);
  readonly y = input(0);
  readonly picked = output<string>();
  readonly closed = output<void>();

  /** Kept on screen. */
  left(): number {
    return Math.max(4, Math.min(this.x(), window.innerWidth - 200));
  }

  top(): number {
    const height = this.items().length * 32 + 12;
    return Math.max(4, Math.min(this.y(), window.innerHeight - height));
  }

  pick(item: HomeMenuItem, event: MouseEvent): void {
    event.stopPropagation();
    this.picked.emit(item.id);
    this.closed.emit();
  }

  @HostListener('document:mousedown', ['$event'])
  onOutside(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) this.closed.emit();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closed.emit();
  }

  @HostListener('window:blur')
  @HostListener('window:resize')
  onAway(): void {
    this.closed.emit();
  }
}
