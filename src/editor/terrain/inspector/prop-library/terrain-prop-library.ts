import { ChangeDetectionStrategy, Component, computed, EventEmitter, inject, Input, Output, signal } from '@angular/core';
import type { TerrainPropEntry } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { ChipToggleItem, ChipToggleList } from '@editor/inspectors/controls/chip-toggle-list/chip-toggle-list';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { PropCategory } from '@editor/props/prop-types';
import { StarterTrees } from '@editor/props/starters/starter-trees';
import { StarterTreesService } from '@editor/props/starters/starter-trees.service';
import { tr } from '../terrain-labels';
import { MAX_ENTRIES, PropChoice, PropLibrary } from './prop-library.utils';
import { TerrainPropCatalogService } from './terrain-prop-catalog.service';

/**
 * A terrain behaviour's library of terrain details: which props of a
 * category it scatters (or its built-in looks), and for each where it grows
 * (layers, heights, slope), how common it is and its size range. An empty
 * library keeps the behaviour's own look. Emits the whole changed list.
 */
@Component({
  selector: 'editor-terrain-prop-library',
  imports: [ChipToggleList, Icon, RangeFillDirective],
  templateUrl: './terrain-prop-library.html',
  styleUrl: './terrain-prop-library.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainPropLibrary {
  protected readonly tr = tr;
  protected readonly max = MAX_ENTRIES;
  private readonly catalog = inject(TerrainPropCatalogService);
  private readonly starters = inject(StarterTreesService);
  private readonly category$ = signal<PropCategory>('tree');
  protected readonly props = computed(() => this.catalog.of(this.category$())());

  /** The behaviour's category (which props it offers). */
  @Input({ required: true }) set category(value: PropCategory) { this.category$.set(value); }
  get category(): PropCategory { return this.category$(); }
  /** The library. */
  @Input() entries: TerrainPropEntry[] = [];
  /** The terrain's layer names, for the layer chips. */
  @Input() layers: string[] = [];
  /** Emits the changed library. */
  @Output() entriesChange = new EventEmitter<TerrainPropEntry[]>();

  /** The entry shown open, or -1. */
  protected open = -1;

  /**
   * The choices of an entry's prop list.
   * @param entry The entry.
   */
  protected choices(entry: TerrainPropEntry): PropChoice[] {
    return PropLibrary.choices(this.category, this.props(), entry.asset, tr('label.prop_missing'));
  }

  /** The label of a choice. */
  protected label(c: PropChoice): string {
    return c.labelKey ? tr(c.labelKey) : (c.label ?? c.asset);
  }

  /** The layer chips of an entry. */
  protected layerItems(entry: TerrainPropEntry): ChipToggleItem[] {
    return this.layers.map((name, i) => ({ label: name, active: entry.layers.includes(i) }));
  }

  /** Its trees are the engine's simple ones: realistic ones can take their place. */
  protected get simpleTrees(): boolean {
    return this.category === 'tree' && !this.entries.some((e) => !e.asset.startsWith('builtin:'));
  }

  /** Puts the starter trees in the place of the simple ones. */
  protected async useStarters(): Promise<void> {
    const starters = await this.starters.entries();
    if (starters) this.emit(StarterTrees.into(this.entries, starters, MAX_ENTRIES));
  }

  protected add(): void {
    if (this.entries.length >= MAX_ENTRIES) return;
    // No tree of the project to add yet.
    if (this.category === 'tree' && !this.props().length) return void this.useStarters();
    this.open = this.entries.length;
    this.emit([...this.entries, PropLibrary.newEntry(this.category, this.props()[0]?.asset)]);
  }

  protected remove(index: number): void {
    this.open = -1;
    this.emit(PropLibrary.remove(this.entries, index));
  }

  protected set(index: number, change: Partial<TerrainPropEntry>): void {
    this.emit(PropLibrary.update(this.entries, index, change));
  }

  protected setAsset(index: number, e: Event): void {
    this.set(index, { asset: (e.target as HTMLSelectElement).value });
  }

  protected setNumber(index: number, key: 'weight' | 'slope', e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v)) this.set(index, { [key]: v });
  }

  protected setSize(index: number, end: 0 | 1, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v)) this.set(index, { size: PropLibrary.setSizeEnd(this.entries[index].size, end, v) });
  }

  protected toggleSlope(index: number): void {
    this.set(index, { slope: this.entries[index].slope === undefined ? 35 : undefined });
  }

  protected toggleHeights(index: number): void {
    this.set(index, { heights: this.entries[index].heights ? undefined : [-1000, 1000] });
  }

  protected setHeight(index: number, end: 0 | 1, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value), h = this.entries[index].heights;
    if (!h || !Number.isFinite(v)) return;
    this.set(index, { heights: PropLibrary.setSizeEnd(h, end, v) });
  }

  protected toggleLayer(index: number, layer: number): void {
    this.set(index, { layers: PropLibrary.toggleLayer(this.entries[index].layers, layer) });
  }

  private emit(next: TerrainPropEntry[]): void {
    this.entriesChange.emit(next);
  }
}
