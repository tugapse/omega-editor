import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextureChoice } from '@editor/scene/texture-refs';
import { GroundKind, makeLayer, MAX_TERRAIN_LAYERS, TerrainLayer } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { TextureSlot } from '../../../texture-slot/texture-slot';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { fromHex, groundOptions, hex, tr } from '../../terrain-inspector.utils';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';

/** Terrain material layers tab: layer stack, auto-placement rules, and global material blending. */
@Component({
  selector: 'editor-terrain-layers-tab',
  imports: [RangeFillDirective, Icon, TextureSlot],
  templateUrl: './terrain-layers-tab.html',
  styleUrl: './terrain-layers-tab.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainLayersTab {
  protected readonly tr = tr;
  protected readonly hex = hex;
  protected readonly grounds = groundOptions();
  protected readonly maxLayers = MAX_TERRAIN_LAYERS;

  openLayer = -1;
  /** Layers explicitly switched to Custom texture mode even before picking an image. */
  private readonly customLayers = new WeakSet<TerrainLayer>();

  constructor(protected readonly state: TerrainInspectorStateService) {}

  get layers(): TerrainLayer[] { return this.state.layers; }
  get material() { return this.state.material; }

  isCustomTexture(l: TerrainLayer): boolean {
    return this.customLayers.has(l) || !!l.albedoUri || !!l.normalUri;
  }

  textureSelectValue(l: TerrainLayer): string {
    return this.isCustomTexture(l) ? 'custom' : l.ground;
  }

  layerChanged(textures = false): void {
    this.material.changed(textures);
  }

  setLayerNumber(
    l: TerrainLayer,
    key: 'tiling' | 'normalStrength' | 'roughness' | 'heightBlend' | 'slopeBlend' | 'noise',
    e: Event,
  ): void {
    l[key] = Number((e.target as HTMLInputElement).value);
    this.layerChanged();
  }

  setLayerTint(l: TerrainLayer, e: Event): void {
    l.tint = fromHex((e.target as HTMLInputElement).value);
    this.layerChanged();
  }

  setRange(l: TerrainLayer, key: 'height' | 'slope', end: 0 | 1, e: Event): void {
    l[key][end] = Number((e.target as HTMLInputElement).value);
    this.layerChanged();
  }

  setGround(l: TerrainLayer, e: Event): void {
    const value = (e.target as HTMLSelectElement).value;
    if (value === 'custom') {
      this.customLayers.add(l);
      return;
    }
    this.customLayers.delete(l);
    delete l.albedoUri;
    delete l.normalUri;
    l.ground = value as GroundKind;
    this.layerChanged(true);
  }

  setLayerTexture(l: TerrainLayer, key: 'albedoUri' | 'normalUri', choice: TextureChoice | null): void {
    this.customLayers.add(l);
    if (choice?.uri) l[key] = choice.uri;
    else delete l[key];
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
