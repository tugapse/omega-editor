import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ProjectTemplate } from '../../api/models/omega-api.models';
import { scoped } from '../../../i18n/i18n';
import { TemplateCard } from './template-card';
import { TemplateGroups } from './template-groups';

const tr = scoped('app.home.template_picker');

/**
 * The templates a project can start from, as cards: the starting points (the empty
 * project), then a section of examples to start from a ready-made project.
 * @component
 */
@Component({
  selector: 'app-template-picker',
  imports: [TemplateCard, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (group of groups(); track group.category) {
      @if (group.category === 'example') {
        <section class="examples" [class.alone]="groups().length === 1">
          <h4>{{ tr('title.examples') }}</h4>
          <p class="hint">{{ tr('info.examples_hint') }}</p>
          <ng-container *ngTemplateOutlet="cards; context: { $implicit: group.templates }"></ng-container>
        </section>
      } @else {
        @if (group.templates.length > 1) {
          <h4>{{ tr('title.starting_points') }}</h4>
        }
        <ng-container *ngTemplateOutlet="cards; context: { $implicit: group.templates }"></ng-container>
      }
    }
    <ng-template #cards let-templates>
      <div class="cards">
        @for (t of templates; track t.id) {
          <button type="button" [class.selected]="selected() === t.id" (click)="picked.emit(t.id)" (dblclick)="confirmed.emit(t.id)">
            <app-template-card [template]="t"></app-template-card>
          </button>
        }
      </div>
    </ng-template>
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
