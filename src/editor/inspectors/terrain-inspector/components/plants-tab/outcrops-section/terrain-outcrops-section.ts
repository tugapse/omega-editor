import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ChipToggleItem, ChipToggleList } from '@editor/components/inspector-components/chip-toggle-list/chip-toggle-list';
import { TerrainOutcropsBehaviour } from 'omega-game-engine';
import { TerrainInspectorStateService } from '../../../terrain-inspector.state';
import { fromHex, hex, tr } from '../../../terrain-inspector.utils';
import { BrushChangeEvent } from '../../shared/terrain-brush-controls/terrain-brush-controls';
import { TerrainPlantBrush } from '../../shared/terrain-plant-brush/terrain-plant-brush';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';

/** Rock outcrops (TerrainOutcropsBehaviour) configuration section inside the Plants tab. */
@Component({
  selector: 'editor-terrain-outcrops-section',
  imports: [RangeFillDirective, InpectorTogglePanel, ChipToggleList, TerrainPlantBrush],
  templateUrl: './terrain-outcrops-section.html',
  styleUrl: './terrain-outcrops-section.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainOutcropsSection {
  protected readonly tr = tr;
  protected readonly hex = hex;

  constructor(protected readonly state: TerrainInspectorStateService) {}

  get outcrops(): TerrainOutcropsBehaviour | undefined {
    return this.state.outcrops;
  }

  toggleOutcrops(): void {
    const entity = this.state.terrain.parent;
    if (!entity) return;
    const had = this.outcrops;
    if (had) entity.removeBehaviour(had);
    else entity.addBehaviour(new TerrainOutcropsBehaviour(this.state.terrain.gl));
    this.state.notifySceneUpdated();
  }

  setOutcrops(key: 'density' | 'cell' | 'clusters' | 'sink' | 'seed' | 'radius', e: Event): void {
    const o = this.outcrops;
    const v = Number((e.target as HTMLInputElement).value);
    if (o && Number.isFinite(v)) o[key] = v;
  }

  /** One end of a pair (size or slope), keeping the pair in order. */
  setOutcropPair(key: 'size' | 'slope', end: 0 | 1, e: Event): void {
    const o = this.outcrops;
    const v = Number((e.target as HTMLInputElement).value);
    if (!o || !Number.isFinite(v)) return;
    const pair: [number, number] = [...o[key]];
    pair[end] = v;
    if (pair[0] > pair[1]) pair[end === 0 ? 1 : 0] = v;
    o[key] = pair;
  }

  layerItems(o: TerrainOutcropsBehaviour): ChipToggleItem[] {
    return this.state.layers.map((l, i) => ({
      label: l.name,
      active: o.layers.includes(i),
    }));
  }

  toggleOutcropLayer(i: number): void {
    const o = this.outcrops;
    if (!o) return;
    o.layers = o.layers.includes(i) ? o.layers.filter((l) => l !== i) : [...o.layers, i].sort((a, b) => a - b);
  }

  toggleOutcropTextures(): void {
    const o = this.outcrops;
    if (o) o.terrainTextures = !o.terrainTextures;
  }

  setOutcropColor(e: Event): void {
    const o = this.outcrops;
    if (o) o.color = fromHex((e.target as HTMLInputElement).value);
  }

  onBrushChange(e: BrushChangeEvent): void {
    this.state.setBrushValue(e.key, e.value);
  }
}
