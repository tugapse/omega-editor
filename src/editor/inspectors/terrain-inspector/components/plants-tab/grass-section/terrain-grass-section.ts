import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GRASS_PRESETS, GrassKind, TerrainGrassBehaviour } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { TerrainInspectorStateService } from '../../../terrain-inspector.state';
import { fromHex, hex, tr } from '../../../terrain-inspector.utils';
import { BrushChangeEvent } from '../../shared/terrain-brush-controls/terrain-brush-controls';
import { TerrainPlantBrush } from '../../shared/terrain-plant-brush/terrain-plant-brush';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';

/** Grass (TerrainGrassBehaviour) and grass kinds configuration section inside the Plants tab. */
@Component({
  selector: 'editor-terrain-grass-section',
  imports: [RangeFillDirective, InpectorTogglePanel, Icon, TerrainPlantBrush],
  templateUrl: './terrain-grass-section.html',
  styleUrl: './terrain-grass-section.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainGrassSection {
  protected readonly tr = tr;
  protected readonly hex = hex;
  protected readonly grassPresets = GRASS_PRESETS;

  openKind = -1;

  constructor(protected readonly state: TerrainInspectorStateService) {}

  get grass(): TerrainGrassBehaviour | undefined {
    return this.state.grass;
  }

  toggleGrass(): void {
    const entity = this.state.terrain.parent;
    if (!entity) return;
    const had = this.grass;
    if (had) {
      entity.removeBehaviour(had);
      this.openKind = -1;
    } else {
      const g = new TerrainGrassBehaviour(this.state.terrain.gl);
      g.kinds = [structuredClone(GRASS_PRESETS[0])];
      g.autoFill = false;
      entity.addBehaviour(g);
    }
    this.state.notifySceneUpdated();
  }

  setGrass(key: 'density' | 'radius' | 'patches', e: Event): void {
    const g = this.grass;
    if (g) g[key] = Number((e.target as HTMLInputElement).value);
  }

  addGrassKind(preset: GrassKind): void {
    const g = this.grass;
    if (!g) return;
    g.kinds = [...g.kinds, structuredClone(preset)];
    this.openKind = g.kinds.length - 1;
  }

  removeGrassKind(i: number): void {
    const g = this.grass;
    if (!g || g.kinds.length <= 1) return;
    g.kinds = g.kinds.filter((_, k) => k !== i);
    this.openKind = -1;
  }

  setKindNumber(i: number, key: 'height' | 'width' | 'weight' | 'tipAmount', e: Event): void {
    const g = this.grass;
    if (!g?.kinds[i]) return;
    g.kinds[i] = { ...g.kinds[i], [key]: Number((e.target as HTMLInputElement).value) };
    g.kinds = [...g.kinds];
  }

  setKindColor(i: number, key: 'color' | 'tipColor', e: Event): void {
    const g = this.grass;
    if (!g?.kinds[i]) return;
    g.kinds[i] = { ...g.kinds[i], [key]: fromHex((e.target as HTMLInputElement).value) };
    g.kinds = [...g.kinds];
  }

  setKindName(i: number, e: Event): void {
    const g = this.grass;
    if (g?.kinds[i]) g.kinds[i] = { ...g.kinds[i], name: (e.target as HTMLInputElement).value };
  }

  onBrushChange(e: BrushChangeEvent): void {
    this.state.setBrushValue(e.key, e.value);
  }
}
