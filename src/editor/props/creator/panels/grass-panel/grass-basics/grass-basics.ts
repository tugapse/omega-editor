import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { GrassStems } from '@editor/props/generators/grass/grass-stems';
import { GRASS_HEADS, GrassHeadKind, GrassRecipe } from '@editor/props/prop-types';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { tr } from '../../../prop-creator.utils';

/** The few settings that make most grasses. */
@Component({
  selector: 'editor-prop-grass-basics',
  imports: [InpectorTogglePanel, ColorFieldDirective, RangeFillDirective],
  templateUrl: './grass-basics.html',
  styleUrls: ['../../panels.scss', './grass-basics.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrassBasics {
  protected readonly tr = tr;
  protected readonly headKinds = GRASS_HEADS;
  readonly recipe = input.required<GrassRecipe>();
  readonly changed = output<Partial<GrassRecipe>>();
  readonly another = output<void>();

  protected setNumber(key: 'height' | 'width' | 'blades' | 'blade' | 'dry', e: Event): void {
    this.changed.emit({ [key]: GrassBasics.number(e) });
  }

  protected setColour(key: 'color' | 'tipColor', e: Event): void {
    this.changed.emit({ [key]: (e.target as HTMLInputElement).value });
  }

  protected setHeads(e: Event): void {
    this.changed.emit({ heads: GrassStems.of((e.target as HTMLSelectElement).value as GrassHeadKind) });
  }

  protected setHead(key: 'count' | 'size', e: Event): void {
    this.changed.emit({ heads: { ...this.recipe().heads, [key]: GrassBasics.number(e) } });
  }

  protected setHeadColour(e: Event): void {
    this.changed.emit({ heads: { ...this.recipe().heads, color: (e.target as HTMLInputElement).value } });
  }

  private static number(e: Event): number {
    return Number((e.target as HTMLInputElement).value);
  }
}
