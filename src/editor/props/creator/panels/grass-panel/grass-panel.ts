import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppUrl } from 'src/app/app-url';
import { GRASS_STARTS, GrassKinds } from '@editor/props/generators/grass/grass-kinds';
import { GrassRecipe } from '@editor/props/prop-types';
import { KindPicker } from '../kind-picker/kind-picker';
import { tr } from '../../prop-creator.utils';
import { GrassBasics } from './grass-basics/grass-basics';

/** A grass the simple way: its kind, and the few settings that make most grasses. */
@Component({
  selector: 'editor-prop-grass-panel',
  imports: [KindPicker, GrassBasics],
  template: `
    <editor-prop-kind-picker [title]="tr('title.grass_kinds')" [hint]="tr('title.start_grass')" [kinds]="kinds" [current]="current()"
      [backLabel]="canGoBack() ? tr('button.previous_grass') : ''" [backHint]="tr('title.previous_grass')" (picked)="start($event)" (back)="back.emit()"></editor-prop-kind-picker>
    <editor-prop-grass-basics [recipe]="recipe()" (changed)="changed.emit($event)" (another)="another.emit()"></editor-prop-grass-basics>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrassPanel {
  protected readonly tr = tr;
  protected readonly kinds = GRASS_STARTS.map(({ id }) => ({ id, name: tr(`label.grass_kind_${id}`), picture: AppUrl.to(`assets/species/grass-${id}.webp`) }));
  readonly recipe = input.required<GrassRecipe>();
  /** There is a grass that the last kind took the place of. */
  readonly canGoBack = input(false);
  readonly changed = output<Partial<GrassRecipe>>();
  /** Another grass to start from. */
  readonly started = output<GrassRecipe>();
  readonly back = output<void>();
  /** Another tuft of the same settings. */
  readonly another = output<void>();
  protected readonly current = computed(() => GrassKinds.of(this.recipe())?.id ?? null);

  protected start(id: string): void {
    this.started.emit(structuredClone(GRASS_STARTS.find((s) => s.id === id)!.recipe));
  }
}
