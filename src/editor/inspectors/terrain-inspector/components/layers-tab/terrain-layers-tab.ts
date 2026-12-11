import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GroundKind, makeLayer, MAX_TERRAIN_LAYERS, TerrainLayer } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { groundOptions, tr } from '../../terrain-inspector.utils';

/** Terrain material layers tab: layer stack, auto-placement rules, and global material blending. */
@Component({
  selector: 'editor-terrain-layers-tab',
  imports: [Icon],
  templateUrl: './terrain-layers-tab.html',
  styleUrl: './terrain-layers-tab.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainLayersTab {
  protected readonly tr = tr;
  protected readonly grounds = groundOptions();
  protected readonly maxLayers = MAX_TERRAIN_LAYERS;

  openLayer = -1;

  constructor(protected readonly state: TerrainInspectorStateService) {}

  get layers(): TerrainLayer[] { return this.state.layers; }
  get material() { return this.state.material; }

  layerChanged(textures = false): void {
    this.material.changed(textures);
  }

  setLayerNumber(
    l: TerrainLayer,
    key: 'tiling' | 'normalStrength' | 'heightBlend' | 'slopeBlend' | 'noise',
    e: Event,
  ): void {
    l[key] = Number((e.target as HTMLInputElement).value);
    this.layerChanged();
  }

  setRange(l: TerrainLayer, key: 'height' | 'slope', end: 0 | 1, e: Event): void {
    l[key][end] = Number((e.target as HTMLInputElement).value);
    this.layerChanged();
  }

  setGround(l: TerrainLayer, e: Event): void {
    l.ground = (e.target as HTMLSelectElement).value as GroundKind;
    this.layerChanged(true);
  }

  setName(l: TerrainLayer, e: Event): void {
    l.name = (e.target as HTMLInputElement).value;
  }

  toggleAuto(l: TerrainLayer): void {
    l.auto = !l.auto;
    this.layerChanged();
  }

  addLayer(): void {
    if (this.layers.length >= MAX_TERRAIN_LAYERS) return;
    this.layers.push(makeLayer(tr('layer.add_name', { length: this.layers.length + 1 }), 'sand', { auto: false }));
    this.openLayer = this.layers.length - 1;
    this.layerChanged(true);
  }

  removeLayer(i: number): void {
    if (this.layers.length <= 1) return;
    this.layers.splice(i, 1);
    this.state.layer = Math.min(this.state.layer, this.layers.length - 1);
    this.openLayer = -1;
    this.layerChanged(true);
  }

  moveLayer(i: number, by: -1 | 1): void {
    const j = i + by;
    if (j < 0 || j >= this.layers.length) return;
    [this.layers[i], this.layers[j]] = [this.layers[j], this.layers[i]];
    this.openLayer = j;
    this.layerChanged(true);
  }

  setMaterialNumber(key: 'heightBlend' | 'macroVariation', e: Event): void {
    this.material[key] = Number((e.target as HTMLInputElement).value);
    this.layerChanged();
  }

  toggleTriplanar(): void {
    this.material.triplanar = !this.material.triplanar;
    this.state.terrain.recompile();
  }
}
