import { nodeDescription, nodeLabel } from '../nodes/node-description';
import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { Place, placeInside } from './palette-place';
import { NodeRegistry, NODE_CATEGORIES } from '../nodes/node-registry';
import { NodeDef } from '../nodes/node-definition';
import { tr } from '../shader-graph.i18n';

/** A row of the palette: a category title or a node to add. */
type PaletteRow = { kind: 'category'; label: string } | { kind: 'node'; def: NodeDef; label: string; hint: string };

/**
 * The list of nodes to add, opened where the canvas was clicked: type to
 * search, arrows and Enter to pick, Escape to close.
 */
@Component({
  selector: 'editor-node-palette',
  templateUrl: './node-palette.html',
  styleUrl: './node-palette.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.left.px]': 'place().x', '[style.top.px]': 'place().y', '[style.max-height.px]': 'maxHeight()', '(pointerdown)': '$event.stopPropagation()', '(wheel)': '$event.stopPropagation()' },
})
export class NodePalette implements AfterViewInit, OnDestroy {
  protected readonly tr = tr;
  readonly x = input(0);
  readonly y = input(0);
  /** Kinds that cannot be added again (the output, when there is one). */
  readonly unavailable = input<ReadonlySet<string>>(new Set());
  readonly pick = output<string>();
  readonly close = output<void>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  /** The area's size, measured: the palette stays whole inside it. */
  private readonly area = signal<{ width: number; height: number } | null>(null);
  private readonly size = signal({ width: 220, height: 340 });
  private observer: ResizeObserver | null = null;

  /** Where it is drawn: where it was opened, moved back inside the area. */
  protected readonly place = computed<Place>(() => {
    const area = this.area();
    return area ? placeInside({ x: this.x(), y: this.y() }, this.size(), area) : { x: this.x(), y: this.y() };
  });

  /** Never taller than the area. */
  protected readonly maxHeight = computed(() => Math.max(120, Math.min(340, (this.area()?.height ?? 352) - 12)));

  protected readonly query = signal('');
  protected readonly active = signal(0);
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');

  protected readonly rows = computed<PaletteRow[]>(() => {
    const q = this.query().trim().toLowerCase();
    const rows: PaletteRow[] = [];
    for (const category of NODE_CATEGORIES) {
      const nodes = NodeRegistry.inCategory(category)
        .filter((d) => !this.unavailable().has(d.type))
        .map((def) => ({ kind: 'node' as const, def, label: nodeLabel(def), hint: nodeDescription(def) }))
        .filter((r) => !q || r.label.toLowerCase().includes(q) || r.def.type.includes(q));
      if (!nodes.length) continue;
      if (!q) rows.push({ kind: 'category', label: tr(`category.${category}`) });
      rows.push(...nodes);
    }
    return rows;
  });

  protected readonly nodes = computed(() => this.rows().filter((r): r is Extract<PaletteRow, { kind: 'node' }> => r.kind === 'node'));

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
      if (row) this.pick.emit(row.def.type);
    } else if (event.key === 'Escape') this.close.emit();
    else return;
    event.preventDefault();
  }

  protected isActive(def: NodeDef): boolean {
    return this.nodes()[this.active()]?.def === def;
  }
}
