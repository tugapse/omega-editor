import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TerrainVegetationBehaviour } from 'omega-game-engine';
import { TerrainInspectorStateService } from '../../../terrain-inspector.state';
import { tr } from '../../../terrain-inspector.utils';
import { BrushChangeEvent } from '../../shared/terrain-brush-controls/terrain-brush-controls';
import { TerrainPlantBrush } from '../../shared/terrain-plant-brush/terrain-plant-brush';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';

/** Trees (TerrainVegetationBehaviour) configuration section inside the Plants tab. */
@Component({
  selector: 'editor-terrain-trees-section',
  imports: [RangeFillDirective, InpectorTogglePanel, TerrainPlantBrush],
  templateUrl: './terrain-trees-section.html',
  styleUrl: './terrain-trees-section.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainTreesSection {
  protected readonly tr = tr;

  constructor(protected readonly state: TerrainInspectorStateService) {}

  get trees(): TerrainVegetationBehaviour | undefined {
    return this.state.trees;
  }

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

  setTrees(key: 'density' | 'woods' | 'open' | 'seed', e: Event): void {
    const t = this.trees;
    if (t) t[key] = Number((e.target as HTMLInputElement).value);
  }

  onBrushChange(e: BrushChangeEvent): void {
    this.state.setBrushValue(e.key, e.value);
  }
}
