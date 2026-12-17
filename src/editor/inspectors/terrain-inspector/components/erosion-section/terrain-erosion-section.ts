import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ChipToggleItem, ChipToggleList } from '@editor/components/inspector-components/chip-toggle-list/chip-toggle-list';
import { ErosionRules, TerrainErosionBehaviour } from 'omega-game-engine';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { tr } from '../../terrain-inspector.utils';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';
import { ErosionJob } from '@editor/scene/terrain-jobs/erosion-job';

/**
 * Hydraulic and thermal erosion rules section inside the Sculpt tab.
 * @component
 */
@Component({
  selector: 'editor-terrain-erosion-section',
  imports: [RangeFillDirective, ChipToggleList],
  templateUrl: './terrain-erosion-section.html',
  styleUrl: './terrain-erosion-section.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainErosionSection {
  protected readonly tr = tr;

  /**
   * @param state The service holding the current terrain inspection state.
   */
  constructor(protected readonly state: TerrainInspectorStateService) {}

  /**
   * @returns True while "Erode now" runs.
   */
  get eroding(): boolean {
    return this.state.job?.kind === 'erode';
  }

  /**
   * Gets the current terrain erosion behaviour object.
   * @returns {TerrainErosionBehaviour | undefined} The erosion behaviour, or undefined if not active.
   */
  get erosion(): TerrainErosionBehaviour | undefined {
    return this.state.erosion;
  }

  /**
   * Toggles the application of terrain erosion behaviour on the terrain entity.
   * If erosion is active, it is removed; otherwise, a new behaviour is added.
   */
  toggleErosion(): void {
    const entity = this.state.terrain.parent;
    if (!entity) return;
    const had = this.erosion;
    if (had) entity.removeBehaviour(had);
    else entity.addBehaviour(new TerrainErosionBehaviour(this.state.terrain.gl));
    this.state.notifySceneUpdated();
  }

  /**
   * Sets a specific erosion parameter value.
   * @param key The parameter key ('drops', 'strength', 'thermal', 'talus', 'fade', 'seed').
   * @param e The DOM event from the input element.
   */
  setErosion(key: 'drops' | 'strength' | 'thermal' | 'talus' | 'fade' | 'seed', e: Event): void {
    const er = this.erosion;
    const v = Number((e.target as HTMLInputElement).value);
    if (er && Number.isFinite(v)) er.rules = { ...er.rules, [key]: v };
  }

  /**
   * Sets the value for one end (0 or 1) of an erosion band (slope or heights).
   * If one end is set, the other end is also set to the same value.
   * @param key The band type ('slope' or 'heights').
   * @param end The index of the end to set (0 or 1).
   * @param e The DOM event from the input element.
   */
  setErosionBand(key: 'slope' | 'heights', end: 0 | 1, e: Event): void {
    const er = this.erosion;
    const v = Number((e.target as HTMLInputElement).value);
    if (!er || !Number.isFinite(v)) return;
    const pair: [number, number] = [...er.rules[key]];
    pair[end] = v;
    if (pair[0] > pair[1]) pair[end === 0 ? 1 : 0] = v;
    er.rules = { ...er.rules, [key]: pair };
  }

  /**
   * Converts a height value into a user-friendly label, indicating 'any' if the absolute value is 5000m or greater.
   * @param v The height value in meters.
   * @returns {string} The formatted label.
   */
  erosionHeightLabel(v: number): string {
    return Math.abs(v) >= 5000 ? 'any' : `${Math.round(v)} m`;
  }

  /**
   * Generates a list of ChipToggleItem for terrain layers based on the current erosion rules.
   * @param er The active TerrainErosionBehaviour.
   * @returns {ChipToggleItem[]} An array of items representing layers.
   */
  layerItems(er: TerrainErosionBehaviour): ChipToggleItem[] {
    return this.state.layers.map((l, i) => ({
      label: l.name,
      active: er.rules.layers.includes(i),
    }));
  }

  /**
   * Generates a list of ChipToggleItem for terrain biomes based on the current erosion rules.
   * @param er The active TerrainErosionBehaviour.
   * @returns {ChipToggleItem[]} An array of items representing biomes.
   */
  biomeItems(er: TerrainErosionBehaviour): ChipToggleItem[] {
    return this.state.terrainBiomes.map((b, k) => ({
      label: b.name,
      active: er.rules.biomes.includes(k),
    }));
  }

  /**
   * Toggles the inclusion of a specific layer or biome index in the erosion rules.
   * @param key The type of list being toggled ('layers' or 'biomes').
   * @param i The index of the layer or biome to toggle.
   */
  toggleErosionList(key: 'layers' | 'biomes', i: number): void {
    const er = this.erosion;
    if (!er) return;
    const list: number[] = er.rules[key];
    er.rules = {
      ...er.rules,
      [key]: list.includes(i) ? list.filter((v) => v !== i) : [...list, i].sort((a, b) => a - b),
    } as ErosionRules;
  }

  /**
   * Toggles a specific boolean flag within the erosion behaviour (e.g., 'afterGenerate' or 'onGrow').
   * @param key The flag key to toggle.
   */
  toggleErosionFlag(key: 'afterGenerate' | 'onGrow'): void {
    const er = this.erosion;
    if (er) er[key] = !er[key];
  }

  /**
   * Erodes every chunk by the current rules, a slice a frame, in one undo
   * step. With the generator's mask on, only where it is painted. Cancelled,
   * it is undone.
   */
  async erodeNow(): Promise<void> {
    const er = this.erosion;
    if (!er || this.state.busy) return;
    const terrain = this.state.terrain;
    const rules = structuredClone(er.rules);
    const mask = this.state.activeMask();
    terrain.beginStroke('heights');
    for (const c of terrain.grid.all()) terrain.history.save(c);
    let ok = false;
    try {
      ok = await this.state.runJob('erode', new ErosionJob(terrain, rules, mask).steps());
    } finally {
      terrain.endStroke();
      if (!ok) terrain.undo();
    }
    this.state.notifyHistoryChanged();
    this.state.notifySceneEdited();
  }

  /** Stops "Erode now" (what it did so far is undone). */
  cancel(): void {
    this.state.cancelJob();
  }
}