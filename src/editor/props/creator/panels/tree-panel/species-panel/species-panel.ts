import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppUrl } from 'src/app/app-url';
import { TREE_PRESETS } from '@editor/props/generators/tree/tree-presets';
import { TreeSpecies } from '@editor/props/generators/tree/tree-species';
import { TreeRecipe } from '@editor/props/prop-types';
import { KindPicker } from '../../kind-picker/kind-picker';
import { tr } from '../../../prop-creator.utils';

/** The species a tree can start from. */
@Component({
  selector: 'editor-prop-species-panel',
  imports: [KindPicker],
  template: `
    <editor-prop-kind-picker [title]="tr('title.species')" [hint]="tr('title.start_species')" [kinds]="species" [current]="current()"
      [backLabel]="canGoBack() ? tr('button.previous_tree') : ''" [backHint]="tr('title.previous_tree')" (picked)="start($event)" (back)="back.emit()"></editor-prop-kind-picker>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpeciesPanel {
  protected readonly tr = tr;
  protected readonly species = TREE_PRESETS.map(({ id }) => ({ id, name: tr(`label.tree_preset_${id}`), picture: AppUrl.to(`assets/species/${id}.webp`) }));
  readonly recipe = input.required<TreeRecipe>();
  readonly canGoBack = input(false);
  readonly started = output<TreeRecipe>();
  readonly back = output<void>();
  protected readonly current = computed(() => TreeSpecies.of(this.recipe())?.id ?? null);

  protected start(id: string): void {
    this.started.emit(structuredClone(TREE_PRESETS.find((p) => p.id === id)!.recipe));
  }
}
