import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { ProjectDimension } from 'src/runtime/project-settings';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('app.home.dimension_picker');

/** The two kinds of game a project can make, as cards: 2D or 3D. */
@Component({
  selector: 'app-dimension-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cards" role="radiogroup" [attr.aria-label]="tr('label.kind_of_game')">
      @for (d of dimensions; track d.id) {
        <button type="button" role="radio" [attr.aria-checked]="selected() === d.id" [class.selected]="selected() === d.id" (click)="picked.emit(d.id)">
          <i class="fa-solid" [class]="d.icon"></i>
          <span class="text">
            <strong>{{ d.title() }}</strong>
            <small>{{ d.hint() }}</small>
          </span>
        </button>
      }
    </div>
  `,
  styleUrl: './dimension-picker.scss',
})
export class DimensionPicker {
  protected readonly tr = tr;

  readonly selected = input<ProjectDimension>('3d');
  readonly picked = output<ProjectDimension>();

  protected readonly dimensions: { id: ProjectDimension; icon: string; title: () => string; hint: () => string }[] = [
    { id: '2d', icon: 'fa-shapes', title: () => tr('title.two_d'), hint: () => tr('info.two_d') },
    { id: '3d', icon: 'fa-cube', title: () => tr('title.three_d'), hint: () => tr('info.three_d') },
  ];
}
