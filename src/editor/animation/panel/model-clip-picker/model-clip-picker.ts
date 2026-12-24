import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { scoped } from '../../../../i18n/i18n';
import { AnimationSession } from '../../animation-session.service';

const tr = scoped('editor.animation.panel.model_clip_picker');

/** Makes a copy of one of the model's clips, to change it: the model's own stays as it is. */
@Component({
  selector: 'editor-model-clip-picker',
  template: `
    @if (session.modelClips().length) {
      <select [disabled]="session.busy()" [title]="tr('title.copy_clip')" [attr.aria-label]="tr('title.copy_clip')" (change)="copy($event)">
        <option value="">{{ tr('option.copy_clip') }}</option>
        @for (c of session.modelClips(); track $index) {
          <option [value]="$index">{{ c.name }}</option>
        }
      </select>
    }
  `,
  styles: `
    @use '../../../shared/styles/inspector-controls' as controls;
    select { @include controls.select-field; max-width: 180px; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModelClipPicker {
  protected readonly tr = tr;
  protected readonly session = inject(AnimationSession);

  protected copy(event: Event): void {
    const select = event.target as HTMLSelectElement, clip = select.value ? this.session.modelClips()[Number(select.value)] : undefined;
    select.value = '';
    if (clip) void this.session.create(clip);
  }
}
