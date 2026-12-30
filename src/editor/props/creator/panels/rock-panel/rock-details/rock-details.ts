import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { RockRecipe, STONE_KINDS, StoneKind } from '@editor/props/prop-types';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { tr } from '../../../prop-creator.utils';
import { RockSettings } from '../rock-settings';
import { RockSliders } from '../rock-sliders';

/** Everything else of a rock: its shape, what it is made of and what grows on it. */
@Component({
  selector: 'editor-prop-rock-details',
  imports: [InpectorTogglePanel, ColorFieldDirective, RockSliders],
  template: `
    <editor-inpector-toggle-panel [title]="tr('title.shape')">
      <editor-prop-rock-sliders [recipe]="recipe()" [settings]="shape" (changed)="changed.emit($event)" />
    </editor-inpector-toggle-panel>
    <editor-inpector-toggle-panel [title]="tr('title.rock_surface')">
      <label class="row" [title]="tr('title.stone_kind')">
        {{ tr('label.stone_kind') }}
        <select (change)="setStone($event)">
          @for (kind of stones; track kind) {
            <option [value]="kind" [selected]="kind === recipe().stone">{{ tr('label.stone_' + kind) }}</option>
          }
        </select>
      </label>
      <editor-prop-rock-sliders [recipe]="recipe()" [settings]="surface" (changed)="changed.emit($event)" />
      <label class="row">{{ tr('label.moss_colour') }} <input type="color" [value]="recipe().mossColor" (input)="colour('mossColor', $event)"></label>
      <label class="row">{{ tr('label.earth_colour') }} <input type="color" [value]="recipe().earthColor" (input)="colour('earthColor', $event)"></label>
    </editor-inpector-toggle-panel>
  `,
  styleUrl: '../../panels.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RockDetails {
  protected readonly tr = tr;
  protected readonly stones = STONE_KINDS;
  protected readonly shape = RockSettings.shape;
  protected readonly surface = RockSettings.surface;
  readonly recipe = input.required<RockRecipe>();
  readonly changed = output<Partial<RockRecipe>>();

  protected setStone(e: Event): void {
    this.changed.emit({ stone: (e.target as HTMLSelectElement).value as StoneKind });
  }

  protected colour(key: 'mossColor' | 'earthColor', e: Event): void {
    this.changed.emit({ [key]: (e.target as HTMLInputElement).value });
  }
}
