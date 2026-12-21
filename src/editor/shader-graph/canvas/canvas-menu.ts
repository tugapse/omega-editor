import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, computed, inject, input, output, signal } from '@angular/core';
import { Place, placeInside } from '../palette/palette-place';

/** A line of the menu. */
export interface MenuItem {
  id: string;
  label: string;
  icon: string;
  /** The keys that do the same, shown on the right. */
  keys?: string;
}

/**
 * The canvas's right-click menu: opened where it was clicked, always whole
 * inside the canvas; Escape or a press elsewhere closes it.
 */
@Component({
  selector: 'editor-canvas-menu',
  template: `
    @for (item of items(); track item.id) {
      <button type="button" role="menuitem" (click)="pick.emit(item.id)">
        <i class="fa-solid" [class]="item.icon"></i>
        <span class="label">{{ item.label }}</span>
        @if (item.keys) {
          <span class="keys">{{ item.keys }}</span>
        }
      </button>
    }
  `,
  styleUrl: './canvas-menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'menu',
    '[style.left.px]': 'place().x',
    '[style.top.px]': 'place().y',
    '(pointerdown)': '$event.stopPropagation()',
    '(contextmenu)': '$event.preventDefault(); $event.stopPropagation()',
    '(keydown.escape)': 'close.emit()',
  },
})
export class CanvasMenu implements AfterViewInit, OnDestroy {
  readonly x = input(0);
  readonly y = input(0);
  readonly items = input.required<readonly MenuItem[]>();
  readonly pick = output<string>();
  readonly close = output<void>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly area = signal<{ width: number; height: number } | null>(null);
  private readonly size = signal({ width: 200, height: 0 });
  private observer: ResizeObserver | null = null;

  protected readonly place = computed<Place>(() => {
    const area = this.area();
    return area ? placeInside({ x: this.x(), y: this.y() }, this.size(), area) : { x: this.x(), y: this.y() };
  });

  ngAfterViewInit(): void {
    const element = this.host.nativeElement;
    const parent = element.offsetParent as HTMLElement | null ?? element.parentElement;
    const measure = () => {
      if (parent) this.area.set({ width: parent.clientWidth, height: parent.clientHeight });
      this.size.set({ width: element.offsetWidth, height: element.offsetHeight });
    };
    measure();
    this.observer = new ResizeObserver(measure);
    this.observer.observe(element);
    if (parent) this.observer.observe(parent);
    element.querySelector('button')?.focus({ preventScroll: true });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
