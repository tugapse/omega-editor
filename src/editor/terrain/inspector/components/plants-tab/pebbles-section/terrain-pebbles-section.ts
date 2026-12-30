import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ChipToggleItem, ChipToggleList } from '@editor/inspectors/controls/chip-toggle-list/chip-toggle-list';
import { TerrainPebblesBehaviour, PebbleTiles } from 'omega-game-engine';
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
 * Stones / pebbles (TerrainPebblesBehaviour) configuration section inside the Plants tab.
 * This component manages the visual and behavioral configuration for pebble/stone terrain features
 * within the terrain inspector panel.
 */
@Component({
  selector: 'editor-terrain-pebbles-section',
  imports: [ColorFieldDirective, RangeFillDirective, InpectorTogglePanel, ChipToggleList, TerrainPlantBrush, TerrainPlantKinds, TerrainPropLibrary],
  templateUrl: './terrain-pebbles-section.html',
  styleUrl: './terrain-pebbles-section.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainPebblesSection {
  protected readonly tr = tr;
  protected readonly hex = HexColor.from;

  /**
   * @param state The service managing the overall terrain inspector state.
   */
  constructor(protected readonly state: TerrainInspectorStateService) {}

  /**
   * Gets the current TerrainPebblesBehaviour instance from the state.
   * @returns TerrainPebblesBehaviour | undefined The pebble behaviour object, or undefined if not active.
   */
  get pebbles(): TerrainPebblesBehaviour | undefined {
    return this.state.pebbles;
  }

  /**
   * Toggles the presence of the TerrainPebblesBehaviour on the terrain entity.
   * If it exists, it is removed; otherwise, a new one is created and added.
   */
  togglePebbles(): void {
    const entity = this.state.terrain.parent;
    if (!entity) return;
    const had = this.pebbles;
    if (had) entity.removeBehaviour(had);
    else {
      const p = new TerrainPebblesBehaviour(this.state.terrain.gl);
      p.layers = PebbleTiles.stonyLayers(this.state.terrain);
      if (!p.layers.length) p.layers = [0];
      entity.addBehaviour(p);
    }
    this.state.notifySceneUpdated();
  }

  /**
   * Sets a specific numerical property of the pebbles behaviour (e.g., density, radius).
   * @param key The property key to modify ('density', 'radius', 'clusters', 'maxSlope', 'variation', 'seed').
   * @param e The event object from the input element.
   */
  setPebbles(key: 'density' | 'radius' | 'clusters' | 'maxSlope' | 'variation' | 'seed', e: Event): void {
    const p = this.pebbles;
    const v = Number((e.target as HTMLInputElement).value);
    if (p && Number.isFinite(v)) p[key] = v;
  }

  /**
   * Sets the size parameters of the pebbles behaviour.
   * @param end Index (0 or 1) corresponding to the size to modify.
   * @param e The event object from the input element.
   */
  setPebbleSize(end: 0 | 1, e: Event): void {
    const p = this.pebbles;
    const v = Number((e.target as HTMLInputElement).value) / 100;
    if (!p || !Number.isFinite(v)) return;
    const size: [number, number] = [...p.size];
    size[end] = v;
    if (size[0] > size[1]) size[end === 0 ? 1 : 0] = v;
    p.size = size;
  }

  /**
   * Sets the color of the pebbles behaviour using a hex code from the input.
   * @param e The event object from the color input element.
   */
  setPebbleColor(e: Event): void {
    const p = this.pebbles;
    if (p) p.color = HexColor.toRgb((e.target as HTMLInputElement).value);
  }

  /**
   * Generates an array of ChipToggleItem objects representing the terrain layers.
   * @param p The TerrainPebblesBehaviour instance.
   * @returns ChipToggleItem[] An array of items for layer selection.
   */
  layerItems(p: TerrainPebblesBehaviour): ChipToggleItem[] {
    return this.state.layers.map((l, i) => ({
      label: l.name,
      active: p.layers.includes(i),
    }));
  }

  /**
   * Toggles the activation state of a specific terrain layer for pebbles.
   * @param i The index of the layer to toggle.
   */
  togglePebbleLayer(i: number): void {
    const p = this.pebbles;
    if (!p) return;
    p.layers = p.layers.includes(i) ? p.layers.filter((l) => l !== i) : [...p.layers, i].sort((a, b) => a - b);
  }

  /**
   * Updates the terrain brush state based on a change event from the brush controls.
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
    const b = this.state.pebbles;
    if (!b) return;
    b.entries = entries;
    this.state.notifySceneEdited();
  }
}