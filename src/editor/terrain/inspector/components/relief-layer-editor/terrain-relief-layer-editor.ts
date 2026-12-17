import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { RELIEF_GROUPS, RELIEF_PRESETS, ReliefField, ReliefOptions } from '@editor/terrain/relief/terrain-generator';
import { LayerBlend, LayerShape, ShapeKind } from '@editor/terrain/relief/layers/layer-types';
import { ReliefRecipeState } from '../../relief-recipe/relief-recipe.state';
import { tr } from '../../terrain-inspector.utils';
import { TerrainReliefShapeEditor } from '../relief-shape-editor/terrain-relief-shape-editor';

/**
 * The selected layer of the recipe: name, blend, strength, its relief and
 * its shapes (the selected shape is edited below the list).
 * @component
 */
@Component({
  selector: 'editor-terrain-relief-layer-editor',
  imports: [RangeFillDirective, TerrainReliefShapeEditor],
  templateUrl: './terrain-relief-layer-editor.html',
  styleUrl: './terrain-relief-layer-editor.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainReliefLayerEditor {
  protected readonly tr = tr;
  protected readonly reliefGroups = RELIEF_GROUPS;
  protected readonly reliefPresets = RELIEF_PRESETS;
  protected readonly formatRelief = ReliefOptions.format;
  protected readonly blends: LayerBlend[] = ['replace', 'add', 'raise', 'carve'];
  protected readonly shapeKinds: ShapeKind[] = ['whole', 'band', 'blob', 'path', 'painted'];

  constructor(protected readonly recipe: ReliefRecipeState) {}

  protected get layer() {
    return this.recipe.selectedLayer!;
  }

  protected get preset(): string | null {
    return ReliefOptions.matchingPreset(this.layer.relief);
  }

  protected shapeLabel(s: LayerShape | ShapeKind): string {
    return tr(`recipe.shape_${typeof s === 'string' ? s : s.kind}`);
  }

  protected setName(e: Event): void {
    const name = (e.target as HTMLInputElement).value.trim();
    if (name) this.recipe.updateLayer({ name });
  }

  protected setBlend(e: Event): void {
    this.recipe.updateLayer({ blend: (e.target as HTMLSelectElement).value as LayerBlend });
  }

  protected setStrength(e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v)) this.recipe.updateLayer({ strength: v / 100 });
  }

  protected setRelief(f: ReliefField, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (!Number.isFinite(v)) return;
    this.recipe.updateLayer({ relief: { ...this.layer.relief, [f.key]: f.step >= 1 ? Math.round(v) : v } });
  }

  protected setSeed(e: Event): void {
    const v = Math.round(Number((e.target as HTMLInputElement).value));
    if (Number.isFinite(v)) this.recipe.updateLayer({ relief: { ...this.layer.relief, seed: v } });
  }

  protected randomSeed(): void {
    this.recipe.updateLayer({ relief: { ...this.layer.relief, seed: Math.floor(Math.random() * 100000) } });
  }

  protected applyPreset(id: string): void {
    this.recipe.updateLayer({ relief: ReliefOptions.withPreset(this.layer.relief, id) });
  }

  protected addShape(e: Event): void {
    const select = e.target as HTMLSelectElement;
    const kind = select.value as ShapeKind;
    select.value = '';
    if (kind) this.recipe.addShape(kind);
  }

  protected removeShape(e: Event, k: number): void {
    e.stopPropagation();
    this.recipe.removeShape(k);
  }
}
