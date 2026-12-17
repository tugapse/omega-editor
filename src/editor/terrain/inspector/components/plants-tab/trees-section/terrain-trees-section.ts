import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TerrainVegetationBehaviour } from 'omega-game-engine';
import { TerrainInspectorStateService } from '../../../terrain-inspector.state';
import { tr } from '../../../terrain-inspector.utils';
import { BrushChangeEvent } from '../../shared/terrain-brush-controls/terrain-brush-controls';
import { TerrainPlantBrush } from '../../shared/terrain-plant-brush/terrain-plant-brush';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { TerrainPropLibrary } from '../../../prop-library/terrain-prop-library';
import type { TerrainPropEntry } from 'omega-game-engine';

/**
 * Trees (TerrainVegetationBehaviour) configuration section inside the Plants tab.
 * This component manages the toggling and configuration of tree vegetation behaviour
 * within the terrain inspector panel.
 */
@Component({
  selector: 'editor-terrain-trees-section',
  imports: [RangeFillDirective, InpectorTogglePanel, TerrainPlantBrush, TerrainPropLibrary],
  templateUrl: './terrain-trees-section.html',
  styleUrl: './terrain-trees-section.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainTreesSection {
  protected readonly tr = tr;

  /**
   * @param state The service managing the overall terrain inspector state.
   */
  constructor(protected readonly state: TerrainInspectorStateService) {}

  /**
   * Gets the current TerrainVegetationBehaviour instance for trees, if one is active.
   * @returns {TerrainVegetationBehaviour | undefined} The tree behaviour instance or undefined.
   */
  get trees(): TerrainVegetationBehaviour | undefined {
    return this.state.trees;
  }

  /**
   * Toggles the presence of the TerrainVegetationBehaviour on the terrain entity.
   * If trees are present, they are removed; otherwise, a new behaviour is added,
   * configured to only grow where painted (autoFill = false).
   */
  toggleTrees(): void {
    const entity = this.state.terrain.parent;
    if (!entity) return;
    const had = this.trees;
    if (had) entity.removeBehaviour(had);
    else {
      // New trees grow only where they are painted; Auto-fill grows them over the layers.
      const t = new TerrainVegetationBehaviour(this.state.terrain.gl);
      t.autoFill = false;
      entity.addBehaviour(t);
    }
    this.state.notifySceneUpdated();
  }

  /**
   * Sets a specific configuration property for the tree behaviour (density, woods, open, or seed).
   * @param key The property key to update ('density', 'woods', 'open', or 'seed').
   * @param e The DOM event triggered by the input change.
   */
  setTrees(key: 'density' | 'woods' | 'open' | 'seed', e: Event): void {
    const t = this.trees;
    if (t) t[key] = Number((e.target as HTMLInputElement).value);
  }

  /**
   * Handles changes from the terrain brush control, updating the state with the new brush value.
   * @param e The event containing the brush key and value.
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
    const b = this.state.trees;
    if (!b) return;
    b.entries = entries;
    this.state.notifySceneEdited();
  }
}