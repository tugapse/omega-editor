import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextureChoice } from '@editor/assets/texture-refs';
import { GroundKind, MAX_TERRAIN_LAYERS, TerrainLayer, TerrainLayers } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { TextureSlot } from '@editor/inspectors/texture-slot/texture-slot';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { tr, TerrainLabels } from '../../terrain-labels';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { HexColor } from '../../../../../shared/hex-color';

/**
 * Terrain material layers tab: layer stack, auto-placement rules, and global material blending.
 * @component
 */
@Component({
  selector: 'editor-terrain-layers-tab',
  imports: [ColorFieldDirective, RangeFillDirective, Icon, TextureSlot],
  templateUrl: './terrain-layers-tab.html',
  styleUrl: './terrain-layers-tab.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainLayersTab {
  protected readonly tr = tr;
  protected readonly hex = HexColor.from;
  protected readonly grounds = TerrainLabels.groundOptions();
  protected readonly maxLayers = MAX_TERRAIN_LAYERS;

  openLayer = -1;
  /** Layers explicitly switched to Custom texture mode even before picking an image. */
  private readonly customLayers = new WeakSet<TerrainLayer>();

  /**
   * @param state The service managing the terrain inspector state.
   */
  constructor(protected readonly state: TerrainInspectorStateService) {}

  /**
   * @returns The array of terrain layers managed by the state.
   */
  get layers(): TerrainLayer[] { return this.state.layers; }
  /**
   * @returns The global material configuration.
   */
  get material() { return this.state.material; }

  /**
   * Checks if a layer is in custom texture mode or has explicit texture URIs set.
   * @param l The terrain layer to check.
   * @returns True if the layer is custom or has texture URIs.
   */
  isCustomTexture(l: TerrainLayer): boolean {
    return this.customLayers.has(l) || !!l.albedoUri || !!l.normalUri;
  }

  /**
   * Determines the value to display for texture selection: 'custom' if custom, otherwise the ground kind.
   * @param l The terrain layer.
   * @returns The string representation of the texture choice.
   */
  textureSelectValue(l: TerrainLayer): string {
    return this.isCustomTexture(l) ? 'custom' : l.ground;
  }

  /**
   * Notifies the state service that the material properties have changed.
   * @param textures If true, indicates that texture-related properties were changed.
   */
  layerChanged(textures = false): void {
    this.material.changed(textures);
  }

  /**
   * Sets a specific numeric property on a terrain layer.
   * @param l The terrain layer to modify.
   * @param key The property key ('tiling', 'normalStrength', 'depth', 'roughness', 'heightBlend', 'slopeBlend', 'noise').
   * @param e The DOM event from the input element.
   */
  setLayerNumber(
    l: TerrainLayer,
    key: 'tiling' | 'normalStrength' | 'depth' | 'roughness' | 'heightBlend' | 'slopeBlend' | 'noise',
    e: Event,
  ): void {
    l[key] = Number((e.target as HTMLInputElement).value);
    this.layerChanged();
  }

  /**
   * Sets the tint color for a terrain layer.
   * @param l The terrain layer to modify.
   * @param e The DOM event from the input element.
   */
  setLayerTint(l: TerrainLayer, e: Event): void {
    l.tint = HexColor.toRgb((e.target as HTMLInputElement).value);
    this.layerChanged();
  }

  /**
   * Sets the range values (min/max) for height or slope blending on a layer.
   * @param l The terrain layer to modify.
   * @param key The blending dimension ('height' or 'slope').
   * @param end The index to set (0 for min, 1 for max).
   * @param e The DOM event from the input element.
   */
  setRange(l: TerrainLayer, key: 'height' | 'slope', end: 0 | 1, e: Event): void {
    l[key][end] = Number((e.target as HTMLInputElement).value);
    this.layerChanged();
  }

  /**
   * Sets the ground type for a layer, handling the transition to custom textures.
   * @param l The terrain layer to modify.
   * @param e The DOM event from the select element.
   */
  setGround(l: TerrainLayer, e: Event): void {
    const value = (e.target as HTMLSelectElement).value;
    if (value === 'custom') {
      this.customLayers.add(l);
      return;
    }
    this.customLayers.delete(l);
    delete l.albedoUri;
    delete l.normalUri;
    TerrainLabels.changeGround(l, value as GroundKind);
    this.layerChanged(true);
  }

  /**
   * Sets or clears a texture URI (albedo or normal) for a layer, marking it as custom.
   * @param l The terrain layer to modify.
   * @param key The texture property key ('albedoUri' or 'normalUri').
   * @param choice The texture choice object, which may be null.
   */
  setLayerTexture(l: TerrainLayer, key: 'albedoUri' | 'normalUri', choice: TextureChoice | null): void {
    this.customLayers.add(l);
    if (choice?.uri) l[key] = choice.uri;
    else delete l[key];
    this.layerChanged(true);
  }

  /**
   * Sets the display name of a terrain layer.
   * @param l The terrain layer to modify.
   * @param e The DOM event from the input element.
   */
  setName(l: TerrainLayer, e: Event): void {
    l.name = (e.target as HTMLInputElement).value;
  }

  /**
   * Toggles the automatic placement setting for a layer.
   * @param l The terrain layer to modify.
   */
  toggleAuto(l: TerrainLayer): void {
    l.auto = !l.auto;
    this.layerChanged();
  }

  /**
   * Adds a new terrain layer to the stack, provided the maximum layer limit has not been reached.
   */
  addLayer(): void {
    if (this.layers.length >= MAX_TERRAIN_LAYERS) return;
    this.layers.push(TerrainLayers.make(tr('layer.add_name', { length: this.layers.length + 1 }), 'sand', { auto: false }));
    this.openLayer = this.layers.length - 1;
    this.layerChanged(true);
  }

  /**
   * Removes a terrain layer from the stack, ensuring at least one layer remains.
   * @param i The index of the layer to remove.
   */
  removeLayer(i: number): void {
    if (this.layers.length <= 1) return;
    this.layers.splice(i, 1);
    this.state.layer = Math.min(this.state.layer, this.layers.length - 1);
    this.openLayer = -1;
    this.layerChanged(true);
  }

  /**
   * Moves a layer up or down in the stack.
   * @param i The current index of the layer.
   * @param by The direction of movement (-1 for up, 1 for down).
   */
  moveLayer(i: number, by: -1 | 1): void {
    const j = i + by;
    if (j < 0 || j >= this.layers.length) return;
    [this.layers[i], this.layers[j]] = [this.layers[j], this.layers[i]];
    this.openLayer = j;
    this.layerChanged(true);
  }

  /**
   * Sets a global material property related to blending or variation.
   * @param key The material property key ('heightBlend' or 'macroVariation').
   * @param e The DOM event from the input element.
   */
  setMaterialNumber(key: 'heightBlend' | 'macroVariation', e: Event): void {
    this.material[key] = Number((e.target as HTMLInputElement).value);
    this.layerChanged();
  }

  /**
   * Toggles the triplanar mapping setting for the terrain material and triggers a recompile.
   */
  toggleTriplanar(): void {
    this.material.triplanar = !this.material.triplanar;
    this.state.terrain.recompile();
  }

  /** Turns the depth of every layer's relief on or off. */
  toggleParallax(): void {
    this.material.parallax = !this.material.parallax;
    this.layerChanged();
  }
}
