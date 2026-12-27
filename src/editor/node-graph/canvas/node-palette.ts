import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { Place, placeInside } from './geometry';
import { tr } from '../node-graph.i18n';

/** One node offered in the searchable palette. */
export interface PaletteEntry {
  type: string;
  category: string;
  categoryLabel: string;
  label: string;
  hint: string;
}

type PaletteRow = { kind: 'category'; label: string } | { kind: 'node'; entry: PaletteEntry };

/**
 * Searchable popup list of nodes to add, opened where the canvas was clicked:
 * type to filter, arrows and Enter to pick, Escape to close.
 */
@Component({
  selector: 'editor-ng-node-palette',
  templateUrl: './node-palette.html',
  styleUrl: './node-palette.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.left.px]': 'place().x',
    '[style.top.px]': 'place().y',
    '[style.max-height.px]': 'maxHeight()',
    '(pointerdown)': '$event.stopPropagation()',
    '(wheel)': '$event.stopPropagation()',
  },
})
export class SharedNodePalette implements AfterViewInit, OnDestroy {
  protected readonly tr = tr;
  readonly x = input(0);
  readonly y = input(0);
  readonly entries = input.required<readonly PaletteEntry[]>();
  readonly pick = output<string>();
  readonly close = output<void>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly area = signal<{ width: number; height: number } | null>(null);
  private readonly size = signal({ width: 220, height: 340 });
  private observer: ResizeObserver | null = null;

  protected readonly place = computed<Place>(() => {
    const area = this.area();
    return area ? placeInside({ x: this.x(), y: this.y() }, this.size(), area) : { x: this.x(), y: this.y() };
  });

  protected readonly maxHeight = computed(() => Math.max(120, Math.min(340, (this.area()?.height ?? 352) - 12)));

  protected readonly query = signal('');
  protected readonly active = signal(0);
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');

  protected readonly rows = computed<PaletteRow[]>(() => {
    const q = this.query().trim().toLowerCase();
    const filtered = this.entries().filter((e) => !q || e.label.toLowerCase().includes(q) || e.type.toLowerCase().includes(q) || e.categoryLabel.toLowerCase().includes(q));
    if (q) return filtered.map((entry) => ({ kind: 'node', entry }));
    const rows: PaletteRow[] = [];
    let lastCategory = '';
    for (const entry of filtered) {
      if (entry.category !== lastCategory) {
        lastCategory = entry.category;
        rows.push({ kind: 'category', label: entry.categoryLabel });
      }
      rows.push({ kind: 'node', entry });
    }
    return rows;
  });

  protected readonly nodes = computed(() => this.rows().filter((r): r is Extract<PaletteRow, { kind: 'node' }> => r.kind === 'node'));

  ngAfterViewInit(): void {
    const element = this.host.nativeElement;
    const parent = (element.offsetParent as HTMLElement | null) ?? element.parentElement;
    const measure = () => {
      if (parent) this.area.set({ width: parent.clientWidth, height: parent.clientHeight });
      this.size.set({ width: element.offsetWidth, height: element.offsetHeight });
    };
    measure();
    this.observer = new ResizeObserver(measure);
    this.observer.observe(element);
    if (parent) this.observer.observe(parent);
    this.search().nativeElement.focus({ preventScroll: true });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  protected onInput(value: string): void {
    this.query.set(value);
    this.active.set(0);
  }

  protected onKey(event: KeyboardEvent): void {
    event.stopPropagation();
    const count = this.nodes().length;
    if (event.key === 'ArrowDown') this.active.set(count ? (this.active() + 1) % count : 0);
    else if (event.key === 'ArrowUp') this.active.set(count ? (this.active() - 1 + count) % count : 0);
    else if (event.key === 'Enter') {
      const row = this.nodes()[this.active()];
      if (row) this.pick.emit(row.entry.type);
    } else if (event.key === 'Escape') this.close.emit();
    else return;
    event.preventDefault();
  }

  protected isActive(entry: PaletteEntry): boolean {
    return this.nodes()[this.active()]?.entry === entry;
  }
}
