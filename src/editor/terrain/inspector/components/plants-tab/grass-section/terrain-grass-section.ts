import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GRASS_PRESETS, GrassKind, TerrainGrassBehaviour } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { TerrainInspectorStateService } from '../../../terrain-inspector.state';
import { tr } from '../../../terrain-labels';
import { BrushChangeEvent } from '../../shared/terrain-brush-controls/terrain-brush-controls';
import { TerrainPlantKinds } from '../../shared/terrain-plant-kinds/terrain-plant-kinds';
import { TerrainPlantBrush } from '../../shared/terrain-plant-brush/terrain-plant-brush';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { ChipToggleItem, ChipToggleList } from '@editor/inspectors/controls/chip-toggle-list/chip-toggle-list';
import { PropLibrary } from '../../../prop-library/prop-library.utils';
import { TerrainPropLibrary } from '../../../prop-library/terrain-prop-library';
import type { TerrainPropEntry } from 'omega-game-engine';
import { HexColor } from '../../../../../../shared/hex-color';

/**
 * Grass (TerrainGrassBehaviour) and grass kinds configuration section inside the Plants tab.
 * @component
 */
@Component({
  selector: 'editor-terrain-grass-section',
  imports: [ChipToggleList, ColorFieldDirective, RangeFillDirective, InpectorTogglePanel, Icon, TerrainPlantBrush, TerrainPlantKinds, TerrainPropLibrary],
  templateUrl: './terrain-grass-section.html',
  styleUrl: './terrain-grass-section.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainGrassSection {
  protected readonly tr = tr;
  protected readonly hex = HexColor.from;
  protected readonly grassPresets = GRASS_PRESETS;

  /**
   * @private
   * @type {number}
   * Tracks the index of the currently open grass kind configuration.
   */
  openKind = -1;

  /**
   * @param {TerrainInspectorStateService} state - The service managing the inspector state.
   */
  constructor(protected readonly state: TerrainInspectorStateService) {}

  /**
   * Gets the current grass behaviour applied to the terrain.
   * @returns {TerrainGrassBehaviour | undefined} The grass behaviour object, or undefined if none is applied.
   */
  get grass(): TerrainGrassBehaviour | undefined {
    return this.state.grass;
  }

  /**
   * Toggles the grass behaviour on the terrain entity. If grass exists, it is removed; otherwise, a new one is added.
   * @returns {void}
   */
  toggleGrass(): void {
    const entity = this.state.terrain.parent;
    if (!entity) return;
    const had = this.grass;
    if (had) {
      entity.removeBehaviour(had);
      this.openKind = -1;
    } else {
      const g = new TerrainGrassBehaviour(this.state.terrain.gl);
      g.autoFill = false;
      entity.addBehaviour(g);
    }
    this.state.notifySceneUpdated();
  }

  /**
   * Sets a specific property of the grass behaviour (density, radius, patches or short grass) based on the input event.
   * @param {'density' | 'radius' | 'patches' | 'carpet'} key - The property key to set.
   * @param {Event} e - The DOM event from the input element.
   * @returns {void}
   */
  setGrass(key: 'density' | 'radius' | 'patches' | 'carpet', e: Event): void {
    const g = this.grass;
    if (g) g[key] = Number((e.target as HTMLInputElement).value);
  }

  /**
   * Adds a new grass kind preset to the existing grass behaviour.
   * @param {GrassKind} preset - The grass kind preset to add.
   * @returns {void}
   */
  addGrassKind(preset: GrassKind): void {
    const g = this.grass;
    if (!g) return;
    g.kinds = [...g.kinds, structuredClone(preset)];
    this.openKind = g.kinds.length - 1;
  }

  /**
   * Removes a grass kind at a specified index.
   * @param {number} i - The index of the grass kind to remove.
   * @returns {void}
   */
  removeGrassKind(i: number): void {
    const g = this.grass;
    if (!g || g.kinds.length <= 1) return;
    g.kinds = g.kinds.filter((_, k) => k !== i);
    this.openKind = -1;
  }

  /**
   * Sets numerical properties (height, width, weight, tipAmount) for a specific grass kind.
   * @param {number} i - The index of the grass kind to modify.
   * @param {'height' | 'width' | 'weight' | 'tipAmount'} key - The property key.
   * @param {Event} e - The DOM event from the input element.
   * @returns {void}
   */
  setKindNumber(i: number, key: 'height' | 'width' | 'weight' | 'tipAmount', e: Event): void {
    const g = this.grass;
    if (!g?.kinds[i]) return;
    g.kinds[i] = { ...g.kinds[i], [key]: Number((e.target as HTMLInputElement).value) };
    g.kinds = [...g.kinds];
  }

  /**
   * Sets color properties (color or tipColor) for a specific grass kind using a hex value.
   * @param {number} i - The index of the grass kind to modify.
   * @param {'color' | 'tipColor'} key - The property key.
   * @param {Event} e - The DOM event from the input element.
   * @returns {void}
   */
  setKindColor(i: number, key: 'color' | 'tipColor', e: Event): void {
    const g = this.grass;
    if (!g?.kinds[i]) return;
    g.kinds[i] = { ...g.kinds[i], [key]: HexColor.toRgb((e.target as HTMLInputElement).value) };
    g.kinds = [...g.kinds];
  }

  /**
   * Sets the name property for a specific grass kind.
   * @param {number} i - The index of the grass kind to modify.
   * @param {Event} e - The DOM event from the input element.
   * @returns {void}
   */
  setKindName(i: number, e: Event): void {
    const g = this.grass;
    if (g?.kinds[i]) g.kinds[i] = { ...g.kinds[i], name: (e.target as HTMLInputElement).value };
  }

  /** The layer chips of a grass kind; none picked, it grows on the grass's own. */
  protected layerItems(kind: GrassKind): ChipToggleItem[] {
    return this.layerNames.map((label, i) => ({ label, active: !!kind.layers?.includes(i) }));
  }

  /** Puts a layer in a grass kind's own, or takes it out. */
  toggleKindLayer(i: number, layer: number): void {
    const g = this.grass;
    if (!g?.kinds[i]) return;
    const layers = PropLibrary.toggleLayer(g.kinds[i].layers ?? [], layer);
    g.kinds = g.kinds.map((k, n) => (n === i ? { ...k, layers: layers.length ? layers : undefined } : k));
  }

  /**
   * Updates the brush control values based on a change event from the terrain brush.
   * @param {BrushChangeEvent} e - The event containing the brush change details.
   * @returns {void}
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
    const b = this.state.grass;
    if (!b) return;
    b.entries = entries;
    this.state.notifySceneEdited();
  }
}