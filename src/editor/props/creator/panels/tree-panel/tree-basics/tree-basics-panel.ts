import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { MAX_LEAVES, TreeBasics } from '@editor/props/generators/tree/tree-basics';
import { TreeRecipe } from '@editor/props/prop-types';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { tr } from '../../../prop-creator.utils';

type TreeColour = 'barkColor' | 'barkDark' | 'leafColor' | 'leafColor2';

/** The few settings that make most trees. */
@Component({
  selector: 'editor-prop-tree-basics',
  imports: [InpectorTogglePanel, ColorFieldDirective, RangeFillDirective],
  templateUrl: './tree-basics-panel.html',
  styleUrls: ['../../panels.scss', './tree-basics-panel.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeBasicsPanel {
  protected readonly tr = tr;
  protected readonly maxLeaves = MAX_LEAVES;
  readonly recipe = input.required<TreeRecipe>();
  readonly leavesGiven = input(false);
  readonly changed = output<Partial<TreeRecipe>>();
  readonly another = output<void>();

  protected readonly trunk = computed(() => TreeBasics.trunk(this.recipe()));
  protected readonly leaves = computed(() => TreeBasics.leaves(this.recipe()));
  protected readonly hasCrown = computed(() => TreeBasics.hasCrown(this.recipe()));

  protected setHeight(e: Event): void {
    const field = e.target as HTMLInputElement, metres = field.valueAsNumber;
    if (Number.isFinite(metres)) this.changed.emit({ height: Math.min(Math.max(metres, 0.3), 60) });
    else field.value = String(this.recipe().height);
  }

  protected setTrunk(e: Event): void {
    this.changed.emit(TreeBasics.withTrunk(this.recipe(), TreeBasicsPanel.number(e)));
  }

  protected setCrown(key: 'base' | 'width', e: Event): void {
    this.changed.emit({ crown: { ...this.recipe().crown, [key]: TreeBasicsPanel.number(e) } });
  }

  protected setLeaves(e: Event): void {
    this.changed.emit(TreeBasics.withLeaves(this.recipe(), TreeBasicsPanel.number(e)));
  }

  protected setColour(key: TreeColour, e: Event): void {
    this.changed.emit({ [key]: (e.target as HTMLInputElement).value });
  }

  private static number(e: Event): number {
    return Number((e.target as HTMLInputElement).value);
  }
}
