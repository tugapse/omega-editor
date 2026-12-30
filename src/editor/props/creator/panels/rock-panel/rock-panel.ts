import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppUrl } from 'src/app/app-url';
import { RockKinds } from '@editor/props/generators/rock/rock-kinds';
import { PropCategory, RockRecipe } from '@editor/props/prop-types';
import { KindPicker } from '../kind-picker/kind-picker';
import { tr } from '../../prop-creator.utils';
import { RockBasics } from './rock-basics/rock-basics';

/** A rock or small stones the simple way: the kind, and the few settings that make most of them. */
@Component({
  selector: 'editor-prop-rock-panel',
  imports: [KindPicker, RockBasics],
  template: `
    <editor-prop-kind-picker [title]="tr('title.rock_kinds')" [hint]="tr('title.start_rock')" [kinds]="kinds()" [current]="current()"
      [backLabel]="canGoBack() ? tr('button.previous_rock') : ''" [backHint]="tr('title.previous_rock')" (picked)="start($event)" (back)="back.emit()"></editor-prop-kind-picker>
    <editor-prop-rock-basics [recipe]="recipe()" [small]="category() === 'stone'" (changed)="changed.emit($event)" (another)="another.emit()"></editor-prop-rock-basics>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RockPanel {
  protected readonly tr = tr;
  readonly recipe = input.required<RockRecipe>();
  readonly category = input.required<PropCategory>();
  /** There is a rock that the last kind took the place of. */
  readonly canGoBack = input(false);
  readonly changed = output<Partial<RockRecipe>>();
  /** Another rock to start from. */
  readonly started = output<RockRecipe>();
  readonly back = output<void>();
  /** Another shape of the same settings. */
  readonly another = output<void>();
  protected readonly kinds = computed(() => RockKinds.for(this.category()).map(({ id }) => ({ id, name: tr(`label.rock_kind_${id}`), picture: AppUrl.to(`assets/species/rock-${id}.webp`) })));
  protected readonly current = computed(() => RockKinds.of(this.recipe())?.id ?? null);

  protected start(id: string): void {
    this.started.emit(structuredClone(RockKinds.for(this.category()).find((s) => s.id === id)!.recipe));
  }
}
