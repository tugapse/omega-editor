import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { GrassRecipe } from '@editor/props/prop-types';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { tr } from '../../../prop-creator.utils';

type GrassDetail = 'segments' | 'spread' | 'lean' | 'droop' | 'heightVariation' | 'tipShade' | 'tipAmount';

/** The shape of a tuft and how its colours go up the blades. */
const SETTINGS: readonly { key: GrassDetail; name: string; min: number; max: number; step: number }[] = [
  { key: 'segments', name: 'segments', min: 1, max: 6, step: 1 },
  { key: 'spread', name: 'spread', min: 0, max: 1, step: 0.05 },
  { key: 'lean', name: 'lean', min: 0, max: 1.5, step: 0.05 },
  { key: 'droop', name: 'droop', min: 0, max: 1, step: 0.05 },
  { key: 'heightVariation', name: 'height_variation', min: 0, max: 1, step: 0.05 },
  { key: 'tipShade', name: 'foot_shade', min: 0, max: 1, step: 0.05 },
  { key: 'tipAmount', name: 'tip_amount', min: 0, max: 1, step: 0.05 },
];

/** The rest of a grass's settings. */
@Component({
  selector: 'editor-prop-grass-details',
  imports: [InpectorTogglePanel, RangeFillDirective],
  templateUrl: './grass-details.html',
  styleUrl: '../../panels.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrassDetails {
  protected readonly tr = tr;
  protected readonly settings = SETTINGS;
  readonly recipe = input.required<GrassRecipe>();
  readonly changed = output<Partial<GrassRecipe>>();

  protected set(key: GrassDetail, e: Event): void {
    this.changed.emit({ [key]: Number((e.target as HTMLInputElement).value) });
  }
}
