import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ProjectTemplate } from '../../api/models/omega-api.models';
import { scoped } from '../../../i18n/i18n';
import { TemplateCard } from './template-card';
import { TemplateGroups } from './template-groups';

const tr = scoped('app.home.template_picker');

/**
 * The templates a project can start from, as cards: starting points, then examples.
 * @component
 */
@Component({
  selector: 'app-template-picker',
  imports: [TemplateCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (group of groups(); track group.category) {
      @if (groups().length > 1) {
        <h4>{{ group.category === 'example' ? tr('title.examples') : tr('title.starting_points') }}</h4>
      }
      <div class="cards">
        @for (t of group.templates; track t.id) {
          <button type="button" [class.selected]="selected() === t.id" (click)="picked.emit(t.id)" (dblclick)="confirmed.emit(t.id)">
            <app-template-card [template]="t"></app-template-card>
          </button>
        }
      </div>
    }
  `,
  styleUrl: './template-picker.scss',
})
export class TemplatePicker {
  protected readonly tr = tr;

  readonly templates = input.required<readonly ProjectTemplate[]>();
  /** The id of the highlighted template, if any. */
  readonly selected = input<string | null>(null);
  /** A click on a template: its id. */
  readonly picked = output<string>();
  /** A double click on a template: its id. */
  readonly confirmed = output<string>();

  protected readonly groups = computed(() => TemplateGroups.of(this.templates()));
}
