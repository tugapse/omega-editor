import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { RockRecipe } from '@editor/props/prop-types';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { tr } from '../../../prop-creator.utils';
import { RockSettings } from '../rock-settings';
import { RockSliders } from '../rock-sliders';

/** The few settings that make most rocks. */
@Component({
  selector: 'editor-prop-rock-basics',
  imports: [InpectorTogglePanel, ColorFieldDirective, RockSliders],
  template: `
    <editor-inpector-toggle-panel [title]="tr('title.rock')">
      <editor-prop-rock-sliders [recipe]="recipe()" [settings]="sizes()" (changed)="changed.emit($event)" />
      <editor-prop-rock-sliders [recipe]="recipe()" [settings]="look" (changed)="changed.emit($event)" />
      <div class="row" [title]="tr('title.rock_colours')">
        {{ tr('label.rock_colours') }}
        <span class="inline">
          <input type="color" [value]="recipe().color" (input)="colour('color', $event)" [title]="tr('label.stone_colour')" [attr.aria-label]="tr('label.stone_colour')">
          <input type="color" [value]="recipe().darkColor" (input)="colour('darkColor', $event)" [title]="tr('label.crack_colour')" [attr.aria-label]="tr('label.crack_colour')">
        </span>
      </div>
      <button class="another" (click)="another.emit()" [title]="tr('title.another_rock')"><i class="fa-solid fa-dice"></i> {{ tr('button.another_rock') }}</button>
    </editor-inpector-toggle-panel>
  `,
  styleUrls: ['../../panels.scss', './rock-basics.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RockBasics {
  protected readonly tr = tr;
  protected readonly look = RockSettings.look;
  readonly recipe = input.required<RockRecipe>();
  /** Small stones, many together. */
  readonly small = input(false);
  readonly changed = output<Partial<RockRecipe>>();
  readonly another = output<void>();
  protected readonly sizes = computed(() => RockSettings.size(this.small()));

  protected colour(key: 'color' | 'darkColor', e: Event): void {
    this.changed.emit({ [key]: (e.target as HTMLInputElement).value });
  }
}
