import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppUrl } from 'src/app/app-url';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { TREE_PRESETS, TreePreset } from '@editor/props/generators/tree/tree-presets';
import { TreeSpecies } from '@editor/props/generators/tree/tree-species';
import { TreeRecipe } from '@editor/props/prop-types';
import { tr } from '../../../prop-creator.utils';

/** The species a tree can start from, with a picture each (made by `scripts/species-images.mjs`). */
@Component({
  selector: 'editor-prop-species-panel',
  imports: [InpectorTogglePanel],
  templateUrl: './species-panel.html',
  styleUrls: ['../../panels.scss', './species-panel.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpeciesPanel {
  protected readonly tr = tr;
  protected readonly species = TREE_PRESETS.map((preset) => ({ preset, name: `label.tree_preset_${preset.id}`, picture: AppUrl.to(`assets/species/${preset.id}.webp`) }));
  readonly recipe = input.required<TreeRecipe>();
  readonly canGoBack = input(false);
  readonly started = output<TreeRecipe>();
  readonly back = output<void>();
  protected readonly current = computed(() => TreeSpecies.of(this.recipe())?.id ?? null);

  protected start(preset: TreePreset): void {
    this.started.emit(structuredClone(preset.recipe));
  }
}
