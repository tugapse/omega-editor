import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TerrainVegetationBehaviour } from 'omega-game-engine';
import { StarterTreesService } from '@editor/props/starters/starter-trees.service';
import { TerrainInspectorStateService } from '../../../terrain-inspector.state';
import { tr } from '../../../terrain-labels';
import { BrushChangeEvent } from '../../shared/terrain-brush-controls/terrain-brush-controls';
import { TerrainPlantKinds } from '../../shared/terrain-plant-kinds/terrain-plant-kinds';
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
  imports: [RangeFillDirective, InpectorTogglePanel, TerrainPlantBrush, TerrainPlantKinds, TerrainPropLibrary],
  templateUrl: './terrain-trees-section.html',
  styleUrl: './terrain-trees-section.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainTreesSection {
  protected readonly tr = tr;
  private readonly starters = inject(StarterTreesService);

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
   * with the starter trees, configured to only grow where painted (autoFill = false).
   */
  async toggleTrees(): Promise<void> {
    const entity = this.state.terrain.parent;
    if (!entity) return;
    const had = this.trees;
    if (had) entity.removeBehaviour(had);
    else {
      // New trees grow only where they are painted; Auto-fill grows them over the layers.
      const entries = await this.starters.entries();
      // Turned on twice meanwhile.
      if (this.trees) return;
      const t = new TerrainVegetationBehaviour(this.state.terrain.gl);
      t.autoFill = false;
      t.entries = entries ?? [];
      entity.addBehaviour(t);
    }
    this.state.notifySceneUpdated();
  }

  /**
   * Sets a specific configuration property for the tree behaviour (density, woods, open, seed or draw distance).
   * @param key The property key to update ('density', 'woods', 'open', 'seed' or 'drawDistance').
   * @param e The DOM event triggered by the input change.
   */
  setTrees(key: 'density' | 'woods' | 'open' | 'seed' | 'drawDistance', e: Event): void {
    const t = this.trees;
    if (t) t[key] = Number((e.target as HTMLInputElement).value);
  }

  /**
   * Turns one of the trees' drawing options on or off.
   * @param key The option.
   * @param e The checkbox's event.
   */
  setTreeOption(key: 'roundLight' | 'impostors', e: Event): void {
    const t = this.trees;
    if (!t) return;
    t[key] = (e.target as HTMLInputElement).checked;
    this.state.notifySceneEdited();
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