import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { ChipToggleItem, ChipToggleList } from '@editor/components/inspector-components/chip-toggle-list/chip-toggle-list';
import { ErosionRules, TerrainErosionBehaviour } from 'omega-game-engine';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { tr } from '../../terrain-inspector.utils';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';

/** Hydraulic and thermal erosion rules section inside the Sculpt tab. */
@Component({
  selector: 'editor-terrain-erosion-section',
  imports: [RangeFillDirective, ChipToggleList],
  templateUrl: './terrain-erosion-section.html',
  styleUrl: './terrain-erosion-section.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainErosionSection {
  protected readonly tr = tr;
  eroding = false;

  constructor(
    protected readonly state: TerrainInspectorStateService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  get erosion(): TerrainErosionBehaviour | undefined {
    return this.state.erosion;
  }

  toggleErosion(): void {
    const entity = this.state.terrain.parent;
    if (!entity) return;
    const had = this.erosion;
    if (had) entity.removeBehaviour(had);
    else entity.addBehaviour(new TerrainErosionBehaviour(this.state.terrain.gl));
    this.state.notifySceneUpdated();
  }

  setErosion(key: 'drops' | 'strength' | 'thermal' | 'talus' | 'fade' | 'seed', e: Event): void {
    const er = this.erosion;
    const v = Number((e.target as HTMLInputElement).value);
    if (er && Number.isFinite(v)) er.rules = { ...er.rules, [key]: v };
  }

  /** One end of a band (slope or heights), keeping it in order. */
  setErosionBand(key: 'slope' | 'heights', end: 0 | 1, e: Event): void {
    const er = this.erosion;
    const v = Number((e.target as HTMLInputElement).value);
    if (!er || !Number.isFinite(v)) return;
    const pair: [number, number] = [...er.rules[key]];
    pair[end] = v;
    if (pair[0] > pair[1]) pair[end === 0 ? 1 : 0] = v;
    er.rules = { ...er.rules, [key]: pair };
  }

  /** The height band's ends as shown: "any" past ±5000 m. */
  erosionHeightLabel(v: number): string {
    return Math.abs(v) >= 5000 ? 'any' : `${Math.round(v)} m`;
  }

  layerItems(er: TerrainErosionBehaviour): ChipToggleItem[] {
    return this.state.layers.map((l, i) => ({
      label: l.name,
      active: er.rules.layers.includes(i),
    }));
  }

  biomeItems(er: TerrainErosionBehaviour): ChipToggleItem[] {
    return this.state.terrainBiomes.map((b, k) => ({
      label: b.name,
      active: er.rules.biomes.includes(k),
    }));
  }

  toggleErosionList(key: 'layers' | 'biomes', i: number): void {
    const er = this.erosion;
    if (!er) return;
    const list: number[] = er.rules[key];
    er.rules = {
      ...er.rules,
      [key]: list.includes(i) ? list.filter((v) => v !== i) : [...list, i].sort((a, b) => a - b),
    } as ErosionRules;
  }

  toggleErosionFlag(key: 'afterGenerate' | 'onGrow'): void {
    const er = this.erosion;
    if (er) er[key] = !er[key];
  }

  /** Erodes the whole terrain by the rules now (one undo step). Runs after the button shows busy state. */
  erodeNow(): void {
    const er = this.erosion;
    if (!er || this.eroding) return;
    this.eroding = true;
    this.cdr.detectChanges();
    setTimeout(() => {
      try {
        er.apply();
      } finally {
        this.eroding = false;
        this.state.notifyHistoryChanged();
        this.cdr.detectChanges();
      }
    }, 30);
  }
}
