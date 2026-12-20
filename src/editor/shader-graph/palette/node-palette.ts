import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, computed, input, output, signal, viewChild } from '@angular/core';
import { NodeRegistry, NODE_CATEGORIES } from '../nodes/node-registry';
import { NodeDef } from '../nodes/node-definition';
import { tr } from '../shader-graph.i18n';

/** A row of the palette: a category title or a node to add. */
type PaletteRow = { kind: 'category'; label: string } | { kind: 'node'; def: NodeDef; label: string };

/**
 * The list of nodes to add, opened where the canvas was clicked: type to
 * search, arrows and Enter to pick, Escape to close.
 */
@Component({
  selector: 'editor-node-palette',
  templateUrl: './node-palette.html',
  styleUrl: './node-palette.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.left.px]': 'x()', '[style.top.px]': 'y()', '(pointerdown)': '$event.stopPropagation()', '(wheel)': '$event.stopPropagation()' },
})
export class NodePalette implements AfterViewInit {
  protected readonly tr = tr;
  readonly x = input(0);
  readonly y = input(0);
  /** Kinds that cannot be added again (the output, when there is one). */
  readonly unavailable = input<ReadonlySet<string>>(new Set());
  readonly pick = output<string>();
  readonly close = output<void>();

  protected readonly query = signal('');
  protected readonly active = signal(0);
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');

  protected readonly rows = computed<PaletteRow[]>(() => {
    const q = this.query().trim().toLowerCase();
    const rows: PaletteRow[] = [];
    for (const category of NODE_CATEGORIES) {
      const nodes = NodeRegistry.inCategory(category)
        .filter((d) => !this.unavailable().has(d.type))
        .map((def) => ({ kind: 'node' as const, def, label: tr(def.labelKey) }))
        .filter((r) => !q || r.label.toLowerCase().includes(q) || r.def.type.includes(q));
      if (!nodes.length) continue;
      if (!q) rows.push({ kind: 'category', label: tr(`category.${category}`) });
      rows.push(...nodes);
    }
    return rows;
  });

  protected readonly nodes = computed(() => this.rows().filter((r): r is Extract<PaletteRow, { kind: 'node' }> => r.kind === 'node'));

  ngAfterViewInit(): void {
    this.search().nativeElement.focus();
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
