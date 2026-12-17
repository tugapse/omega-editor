import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';
import { MAX_VARIANTS } from '@editor/scene/props/bake/bake';
import { ModelGenerator } from '@editor/scene/props/generators/model';
import { ModelSources } from '@editor/scene/props/models/model-source';
import { ModelRecipe } from '@editor/scene/props/prop-types';
import { ModelFile } from '../../prop-files.service';
import { tr } from '../../prop-creator.utils';
import { ModelAtlas } from '@editor/scene/props/models/model-atlas';

/** One model of the list, with what the panel says about it. */
interface ModelRow {
  ref: string;
  status: 'loading' | 'error' | 'ready';
  error?: string;
  triangles: number;
  missingImages: string[];
  clamped: boolean;
}

/** The model generator: the model files (one per variant) and how far levels are simplified. */
@Component({
  selector: 'editor-prop-model-panel',
  imports: [InpectorTogglePanel, RangeFillDirective],
  templateUrl: './model-panel.html',
  styleUrls: ['../panels.scss', './model-panel.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModelPanel {
  protected readonly tr = tr;
  protected readonly maxModels = MAX_VARIANTS;
  readonly recipe = input.required<ModelRecipe>();
  readonly files = input<ModelFile[]>([]);
  readonly sources = input<ModelSources>(new Map());
  readonly errors = input<ReadonlyMap<string, string>>(new Map());
  readonly loading = input<ReadonlySet<string>>(new Set());
  readonly changed = output<Partial<ModelRecipe>>();

  protected readonly rows = computed<ModelRow[]>(() => {
    const recipe = this.recipe();
    const models = ModelGenerator.models(recipe, this.sources());
    const layout = ModelAtlas.layout(models);
    return recipe.models.map((ref, i) => {
      const source = this.sources().get(ref);
      const error = this.errors().get(ref);
      return {
        ref,
        status: source ? 'ready' : error ? 'error' : 'loading',
        error,
        triangles: source ? source.parts.reduce((n, p) => n + p.mesh.indices.length / 3, 0) : 0,
        missingImages: source?.missingImages ?? [],
        clamped: source ? ModelAtlas.clampsUvs(layout, models[i]) : false,
      };
    });
  });

  /** Models already in the list are not offered again. */
  protected readonly available = computed(() => this.files().filter((f) => !this.recipe().models.includes(f.ref)));

  protected pathOf(ref: string): string {
    return this.files().find((f) => f.ref === ref)?.path ?? tr('label.missing_model');
  }

  protected add(e: Event): void {
    const select = e.target as HTMLSelectElement;
    const ref = select.value;
    select.value = '';
    if (ref && this.recipe().models.length < MAX_VARIANTS) this.changed.emit({ models: [...this.recipe().models, ref] });
  }

  protected remove(index: number): void {
    this.changed.emit({ models: this.recipe().models.filter((_, i) => i !== index) });
  }

  protected setReduction(e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v)) this.changed.emit({ reduction: v });
  }

  protected setDoubleSided(e: Event): void {
    this.changed.emit({ doubleSided: (e.target as HTMLInputElement).checked });
  }
}
