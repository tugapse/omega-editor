import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { RockRecipe } from '@editor/props/prop-types';
import { tr } from '../../prop-creator.utils';

type RockNumber = 'detail' | 'lumps' | 'chips' | 'squash' | 'stretch' | 'moss';
type RockColor = 'color' | 'darkColor' | 'mossColor';

/** The rock generator's shape and colours. */
@Component({
  selector: 'editor-prop-rock-panel',
  imports: [ColorFieldDirective, InpectorTogglePanel, RangeFillDirective],
  templateUrl: './rock-panel.html',
  styleUrl: '../panels.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RockPanel {
  protected readonly tr = tr;
  readonly recipe = input.required<RockRecipe>();
  readonly changed = output<Partial<RockRecipe>>();

  protected setNumber(key: RockNumber, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v)) this.changed.emit({ [key]: v });
  }

  /** The slider reads "how much is cut", the recipe stores what is kept. */
  protected setFlat(e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v)) this.changed.emit({ flatBottom: 1 - v });
  }

  protected setColor(key: RockColor, e: Event): void {
    this.changed.emit({ [key]: (e.target as HTMLInputElement).value });
  }

  protected setFaceted(e: Event): void {
    this.changed.emit({ faceted: (e.target as HTMLInputElement).checked });
  }

  protected percent(v: number): string {
    return `${Math.round(v * 100)}%`;
  }
}
