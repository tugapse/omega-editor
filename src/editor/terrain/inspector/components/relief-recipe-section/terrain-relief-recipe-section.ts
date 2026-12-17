import {
  ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild,
} from '@angular/core';
import { firstValueFrom, Subscription } from 'rxjs';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { Heightmaps } from 'omega-game-engine';
import { LayerComposition } from '@editor/terrain/relief/layers/layer-composition';
import { LayerBlend } from '@editor/terrain/relief/layers/layer-types';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { ReliefRecipeState } from '../../relief-recipe/relief-recipe.state';
import { tr } from '../../terrain-labels';
import { TerrainReliefLayerEditor } from '../relief-layer-editor/terrain-relief-layer-editor';
import { ReliefPreviewRenderer } from '@editor/terrain/relief/relief-preview-renderer';

/**
 * Relief layers: the recipe's file (new, example, open, save), its preview,
 * the stack of layers and Apply. The selected layer is edited below it.
 * @component
 */
@Component({
  selector: 'editor-terrain-relief-recipe-section',
  imports: [TerrainReliefLayerEditor],
  templateUrl: './terrain-relief-recipe-section.html',
  styleUrl: './terrain-relief-recipe-section.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainReliefRecipeSection implements OnInit, OnDestroy {
  protected readonly tr = tr;
  /** The open Save as field's name, or null when it is closed. */
  protected saveAsName: string | null = null;
  protected previewRange = '';

  private previewEl?: HTMLCanvasElement;
  private frame = 0;
  private drawnAt = 0;
  private sub?: Subscription;

  @ViewChild('preview') set previewCanvas(ref: ElementRef<HTMLCanvasElement> | undefined) {
    this.previewEl = ref?.nativeElement;
    if (this.previewEl) this.schedulePreview();
  }

  constructor(
    protected readonly state: TerrainInspectorStateService,
    protected readonly recipe: ReliefRecipeState,
    private readonly cdr: ChangeDetectorRef,
    private readonly confirmation: ConfirmationService,
  ) {}

  ngOnInit(): void {
    this.recipe.attach();
    this.sub = this.recipe.changed$.subscribe(() => this.schedulePreview());
  }

  ngOnDestroy(): void {
    this.recipe.detach();
    this.sub?.unsubscribe();
    clearTimeout(this.frame);
  }

  protected blendLabel(b: LayerBlend): string {
    return tr(`recipe.blend_${b}`);
  }

  protected toggleVisible(index: number, e: Event): void {
    e.stopPropagation();
    this.recipe.updateLayer({ visible: !this.recipe.recipe.layers[index].visible }, index);
  }

  protected act(e: Event, f: () => void): void {
    e.stopPropagation();
    f();
  }

  protected async openMenu(): Promise<void> {
    await this.recipe.listFiles();
  }

  protected async openFile(e: Event): Promise<void> {
    const select = e.target as HTMLSelectElement;
    const file = this.recipe.available?.find((f) => f.id === select.value);
    select.value = '';
    if (!file || !(await this.discardOk())) return;
    await this.recipe.open(file);
  }

  protected async startNew(valley: boolean): Promise<void> {
    if (!(await this.discardOk())) return;
    if (valley) this.recipe.useValley();
    else this.recipe.newRecipe();
  }

  /** Asks before unsaved edits of the recipe are lost. */
  private async discardOk(): Promise<boolean> {
    if (!this.recipe.dirty || !this.recipe.recipe.layers.length) return true;
    const answer = await firstValueFrom(this.confirmation.confirm({
      title: tr('title.discard_recipe'),
      message: tr('question.discard_recipe_changes'),
      confirmText: tr('button.discard'),
      cancelText: tr('button.cancel'),
    }), { defaultValue: false });
    return !!answer;
  }

  protected startSaveAs(): void {
    this.saveAsName = this.recipe.fileName ?? tr('recipe.default_name');
  }

  protected async confirmSaveAs(input: HTMLInputElement): Promise<void> {
    const name = input.value.trim();
    this.saveAsName = null;
    if (name) await this.recipe.save(name);
  }

  protected cancel(): void {
    this.state.cancelJob();
  }

  /** Redraws the preview soon, at most a few times a second (drags change the recipe every frame). */
  private schedulePreview(): void {
    if (this.frame) return;
    const wait = Math.max(0, this.drawnAt + 150 - performance.now());
    this.frame = window.setTimeout(() => requestAnimationFrame(() => {
      this.frame = 0;
      this.drawnAt = performance.now();
      this.drawPreview();
    }), wait);
  }

  private drawPreview(): void {
    const grid = this.state.terrain?.grid;
    if (!this.previewEl || !grid?.count) return;
    const ctx = this.previewEl.getContext('2d');
    if (!ctx) return;
    if (!this.recipe.recipe.layers.length) {
      ctx.clearRect(0, 0, this.previewEl.width, this.previewEl.height);
      this.previewRange = '';
    } else {
      const area = Heightmaps.areaOf(grid);
      const layers = new LayerComposition(this.recipe.recipe, area, this.recipe.arrays);
      const p = ReliefPreviewRenderer.heights((x, z) => layers.heightAt(x, z), area, this.previewEl.width);
      ctx.putImageData(new ImageData(p.rgba as Uint8ClampedArray<ArrayBuffer>, p.size, p.size), 0, 0);
      this.previewRange = tr('preview.range', { p: p.min.toFixed(0), p1: p.max.toFixed(0) });
    }
    this.cdr.detectChanges();
  }
}
