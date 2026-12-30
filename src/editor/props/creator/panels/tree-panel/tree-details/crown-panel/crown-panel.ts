import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { TREE_CROWN_SHAPES, TreeCrown, TreeCrownShape } from '@editor/props/prop-types';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { tr } from '../../../../prop-creator.utils';

type CrownNumber = 'base' | 'width' | 'unevenness';

/** The space a tree's crown fills: its shape, where it starts and how wide it is. */
@Component({
  selector: 'editor-prop-crown-panel',
  imports: [InpectorTogglePanel, RangeFillDirective],
  templateUrl: './crown-panel.html',
  styleUrl: '../../../panels.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrownPanel {
  protected readonly tr = tr;
  protected readonly shapes = TREE_CROWN_SHAPES;
  protected readonly sliders: readonly { key: CrownNumber; min: number; max: number }[] = [
    { key: 'base', min: 0, max: 0.9 }, { key: 'width', min: 0.05, max: 1 }, { key: 'unevenness', min: 0, max: 1 },
  ];
  readonly crown = input.required<TreeCrown>();
  readonly changed = output<TreeCrown>();

  protected shapeName(id: TreeCrownShape): string {
    return tr(`label.crown_shape_${id}`);
  }

  protected setShape(e: Event): void {
    this.changed.emit({ ...this.crown(), shape: (e.target as HTMLSelectElement).value as TreeCrownShape });
  }

  protected setNumber(key: CrownNumber, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v)) this.changed.emit({ ...this.crown(), [key]: v });
  }
}
