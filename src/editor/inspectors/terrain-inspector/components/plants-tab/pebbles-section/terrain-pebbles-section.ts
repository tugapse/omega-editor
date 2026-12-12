import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ChipToggleItem, ChipToggleList } from '@editor/components/inspector-components/chip-toggle-list/chip-toggle-list';
import { stonyLayers, TerrainPebblesBehaviour } from 'omega-game-engine';
import { TerrainInspectorStateService } from '../../../terrain-inspector.state';
import { fromHex, hex, tr } from '../../../terrain-inspector.utils';
import { BrushChangeEvent } from '../../shared/terrain-brush-controls/terrain-brush-controls';
import { TerrainPlantBrush } from '../../shared/terrain-plant-brush/terrain-plant-brush';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';

/** Stones / pebbles (TerrainPebblesBehaviour) configuration section inside the Plants tab. */
@Component({
  selector: 'editor-terrain-pebbles-section',
  imports: [RangeFillDirective, InpectorTogglePanel, ChipToggleList, TerrainPlantBrush],
  templateUrl: './terrain-pebbles-section.html',
  styleUrl: './terrain-pebbles-section.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainPebblesSection {
  protected readonly tr = tr;
  protected readonly hex = hex;

  constructor(protected readonly state: TerrainInspectorStateService) {}

  get pebbles(): TerrainPebblesBehaviour | undefined {
    return this.state.pebbles;
  }

  togglePebbles(): void {
    const entity = this.state.terrain.parent;
    if (!entity) return;
    const had = this.pebbles;
    if (had) entity.removeBehaviour(had);
    else {
      const p = new TerrainPebblesBehaviour(this.state.terrain.gl);
      p.layers = stonyLayers(this.state.terrain);
      if (!p.layers.length) p.layers = [0];
      entity.addBehaviour(p);
    }
    this.state.notifySceneUpdated();
  }

  setPebbles(key: 'density' | 'radius' | 'clusters' | 'maxSlope' | 'variation' | 'seed', e: Event): void {
    const p = this.pebbles;
    const v = Number((e.target as HTMLInputElement).value);
    if (p && Number.isFinite(v)) p[key] = v;
  }

  setPebbleSize(end: 0 | 1, e: Event): void {
    const p = this.pebbles;
    const v = Number((e.target as HTMLInputElement).value) / 100;
    if (!p || !Number.isFinite(v)) return;
    const size: [number, number] = [...p.size];
    size[end] = v;
    if (size[0] > size[1]) size[end === 0 ? 1 : 0] = v;
    p.size = size;
  }

  setPebbleColor(e: Event): void {
    const p = this.pebbles;
    if (p) p.color = fromHex((e.target as HTMLInputElement).value);
  }

  layerItems(p: TerrainPebblesBehaviour): ChipToggleItem[] {
    return this.state.layers.map((l, i) => ({
      label: l.name,
      active: p.layers.includes(i),
    }));
  }

  togglePebbleLayer(i: number): void {
    const p = this.pebbles;
    if (!p) return;
    p.layers = p.layers.includes(i) ? p.layers.filter((l) => l !== i) : [...p.layers, i].sort((a, b) => a - b);
  }

  onBrushChange(e: BrushChangeEvent): void {
    this.state.setBrushValue(e.key, e.value);
  }
}
