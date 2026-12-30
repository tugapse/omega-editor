import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RockRecipe } from '@editor/props/prop-types';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { tr } from '../../prop-creator.utils';
import { RockSetting, RockSettings } from './rock-settings';

/** Numbers of a rock's recipe, a slider each. */
@Component({
  selector: 'editor-prop-rock-sliders',
  imports: [RangeFillDirective],
  template: `
    @for (s of settings(); track s.key) {
      <label class="row" [title]="tr('title.rock_' + s.key)">
        {{ tr('label.rock_' + s.key) }}
        <input type="range" [min]="s.min" [max]="s.max" [step]="s.step" [value]="recipe()[s.key]" (input)="set(s, $event)">
        <span>{{ text(s, recipe()) }}</span>
      </label>
    }
  `,
  styleUrl: '../panels.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RockSliders {
  protected readonly tr = tr;
  protected readonly text = RockSettings.text;
  readonly recipe = input.required<RockRecipe>();
  readonly settings = input.required<readonly RockSetting[]>();
  readonly changed = output<Partial<RockRecipe>>();

  protected set({ key }: RockSetting, e: Event): void {
    this.changed.emit({ [key]: Number((e.target as HTMLInputElement).value) });
  }
}
