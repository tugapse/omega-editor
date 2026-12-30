import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ChipToggleItem, ChipToggleList } from '@editor/inspectors/controls/chip-toggle-list/chip-toggle-list';
import { TerrainOutcropsBehaviour } from 'omega-game-engine';
import { TerrainInspectorStateService } from '../../../terrain-inspector.state';
import { tr } from '../../../terrain-labels';
import { BrushChangeEvent } from '../../shared/terrain-brush-controls/terrain-brush-controls';
import { TerrainPlantKinds } from '../../shared/terrain-plant-kinds/terrain-plant-kinds';
import { TerrainPlantBrush } from '../../shared/terrain-plant-brush/terrain-plant-brush';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { TerrainPropLibrary } from '../../../prop-library/terrain-prop-library';
import type { TerrainPropEntry } from 'omega-game-engine';
import { HexColor } from '../../../../../../shared/hex-color';

/**
 * Rock outcrops (TerrainOutcropsBehaviour) configuration section inside the Plants tab.
 * This component manages the visual and behavioral settings for rock outcrops on the terrain.
 */
@Component({
  selector: 'editor-terrain-outcrops-section',
  imports: [ColorFieldDirective, RangeFillDirective, InpectorTogglePanel, ChipToggleList, TerrainPlantBrush, TerrainPlantKinds, TerrainPropLibrary],
  templateUrl: './terrain-outcrops-section.html',
  styleUrl: './terrain-outcrops-section.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainOutcropsSection {
  protected readonly tr = tr;
  protected readonly hex = HexColor.from;

  /**
   * @param state The service managing the overall terrain inspector state.
   */
  constructor(protected readonly state: TerrainInspectorStateService) {}

  /**
   * Gets the current TerrainOutcropsBehaviour instance for the terrain.
   * @returns The TerrainOutcropsBehaviour or undefined if not set.
   */
  get outcrops(): TerrainOutcropsBehaviour | undefined {
    return this.state.outcrops;
  }

  /**
   * Toggles the presence of the TerrainOutcropsBehaviour on the terrain entity.
   * If it exists, it is removed; otherwise, a new one is added.
   */
  toggleOutcrops(): void {
    const entity = this.state.terrain.parent;
    if (!entity) return;
    const had = this.outcrops;
    if (had) entity.removeBehaviour(had);
    else entity.addBehaviour(new TerrainOutcropsBehaviour(this.state.terrain.gl));
    this.state.notifySceneUpdated();
  }

  /**
   * Sets a specific numerical property of the outcrops behaviour.
   * @param key The property key to set ('density', 'cell', 'clusters', 'sink', 'seed', 'radius').
   * @param e The event object from the input element.
   */
  setOutcrops(key: 'density' | 'cell' | 'clusters' | 'sink' | 'seed' | 'radius', e: Event): void {
    const o = this.outcrops;
    const v = Number((e.target as HTMLInputElement).value);
    if (o && Number.isFinite(v)) o[key] = v;
  }

  /**
   * Sets one end of a pair property (size or slope), ensuring the pair remains ordered.
   * @param key The property key ('size' or 'slope').
   * @param end The index of the end to set (0 or 1).
   * @param e The event object from the input element.
   */
  setOutcropPair(key: 'size' | 'slope', end: 0 | 1, e: Event): void {
    const o = this.outcrops;
    const v = Number((e.target as HTMLInputElement).value);
    if (!o || !Number.isFinite(v)) return;
    const pair: [number, number] = [...o[key]];
    pair[end] = v;
    if (pair[0] > pair[1]) pair[end === 0 ? 1 : 0] = v;
    o[key] = pair;
  }

  /**
   * Generates a list of ChipToggleItem objects representing terrain layers.
   * @param o The TerrainOutcropsBehaviour instance.
   * @returns An array of ChipToggleItem objects.
   */
  layerItems(o: TerrainOutcropsBehaviour): ChipToggleItem[] {
    return this.state.layers.map((l, i) => ({
      label: l.name,
      active: o.layers.includes(i),
    }));
  }

  /**
   * Toggles the active state of a specific outcrop layer.
   * @param i The index of the layer to toggle.
   */
  toggleOutcropLayer(i: number): void {
    const o = this.outcrops;
    if (!o) return;
    o.layers = o.layers.includes(i) ? o.layers.filter((l) => l !== i) : [...o.layers, i].sort((a, b) => a - b);
  }

  /**
   * Toggles the visibility of terrain textures for outcrops.
   */
  toggleOutcropTextures(): void {
    const o = this.outcrops;
    if (o) o.terrainTextures = !o.terrainTextures;
  }

  /**
   * Sets the color of the outcrops using a hexadecimal value from the input.
   * @param e The event object from the color input element.
   */
  setOutcropColor(e: Event): void {
    const o = this.outcrops;
    if (o) o.color = HexColor.toRgb((e.target as HTMLInputElement).value);
  }

  /**
   * Updates the terrain brush state based on a brush change event.
   * @param e The BrushChangeEvent containing the key and value of the change.
   */
  onBrushChange(e: BrushChangeEvent): void {
    this.state.setBrushValue(e.key, e.value);
  }

  /** The terrain's layer names, for the library's layer chips. */
  get layerNames(): string[] {
    return this.state.layers.map((l) => l.name);
  }

  /**
   * Replaces the library of terrain details; the behaviour builds its chunks again.
   * @param entries The new library.
   */
  setEntries(entries: TerrainPropEntry[]): void {
    const b = this.state.outcrops;
    if (!b) return;
    b.entries = entries;
    this.state.notifySceneEdited();
  }
}