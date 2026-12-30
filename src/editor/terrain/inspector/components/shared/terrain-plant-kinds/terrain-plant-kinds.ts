import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { PlantChannel } from 'omega-game-engine';
import { ChipToggleItem, ChipToggleList } from '@editor/inspectors/controls/chip-toggle-list/chip-toggle-list';
import { BUILTIN_CHOICES } from '../../../prop-library/prop-library.utils';
import { TerrainPropCatalogService } from '../../../prop-library/terrain-prop-catalog.service';
import { TerrainInspectorStateService } from '../../../terrain-inspector.state';
import { tr } from '../../../terrain-labels';
import { PlantKind, PlantKinds } from './plant-kinds';

/** What the plant brush draws: any of the library, or one of them by itself. */
@Component({
  selector: 'editor-terrain-plant-kinds',
  imports: [ChipToggleList],
  template: `
    @if (items.length > 2) {
      <p class="hint">{{ tr('info.paint_which') }}</p>
      <editor-chip-toggle-list [items]="items" [listTitle]="tr('title.paint_which')" (toggleIndex)="pick($event)"></editor-chip-toggle-list>
    }
  `,
  styles: ':host { display: block; margin-top: 6px; } .hint { margin: 0; font-size: 11px; opacity: 0.7; }',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainPlantKinds {
  protected readonly tr = tr;
  protected readonly state = inject(TerrainInspectorStateService);
  private readonly catalog = inject(TerrainPropCatalogService);
  @Input({ required: true }) channel!: PlantChannel;

  /** "Any" first, then each. */
  protected get items(): ChipToggleItem[] {
    const kinds = PlantKinds.of(this.channel, this.state.plantsOf(this.channel)), mark = this.state.plantKindOf(this.channel);
    return [{ label: tr('label.paint_any'), active: !mark }, ...kinds.map((k) => ({ label: this.nameOf(k), active: !!mark && k.mark === mark }))];
  }

  protected pick(index: number): void {
    this.state.setPlantKind(this.channel, index - 1);
  }

  private nameOf({ name, asset }: PlantKind): string {
    if (name !== undefined || !asset) return name ?? '';
    const builtin = Object.values(BUILTIN_CHOICES).flat().find((c) => c.asset === asset);
    if (builtin?.labelKey) return tr(builtin.labelKey);
    return this.catalog.labelOf(asset)?.split('/').pop() ?? tr('label.prop_missing');
  }
}
