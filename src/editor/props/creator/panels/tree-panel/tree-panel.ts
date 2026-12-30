import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TreeRecipe } from '@editor/props/prop-types';
import { SpeciesPanel } from './species-panel/species-panel';
import { TreeBasicsPanel } from './tree-basics/tree-basics-panel';

/** A tree the simple way: its species, and the few settings that make most trees. */
@Component({
  selector: 'editor-prop-tree-panel',
  imports: [SpeciesPanel, TreeBasicsPanel],
  template: `
    <editor-prop-species-panel [recipe]="recipe()" [canGoBack]="canGoBack()" (started)="started.emit($event)" (back)="back.emit()"></editor-prop-species-panel>
    <editor-prop-tree-basics [recipe]="recipe()" [leavesGiven]="leavesGiven()" (changed)="changed.emit($event)" (another)="another.emit()"></editor-prop-tree-basics>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreePanel {
  readonly recipe = input.required<TreeRecipe>();
  /** The leaves come from a project image, not from the recipe. */
  readonly leavesGiven = input(false);
  /** There is a tree that the last species took the place of. */
  readonly canGoBack = input(false);
  readonly changed = output<Partial<TreeRecipe>>();
  /** Another tree to start from. */
  readonly started = output<TreeRecipe>();
  readonly back = output<void>();
  /** Another tree of the same settings. */
  readonly another = output<void>();
}
