import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { scoped } from '../../../../../i18n/i18n';
import { BuildForm } from './build-form';

const tr = scoped('app.home.project_dialogs.build_dialog.build_options');

/** The build dialog's fields. */
@Component({
  selector: 'app-build-options',
  imports: [FormsModule, ColorFieldDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './build-options.html',
  styleUrls: ['../home-dialogs.scss', './build-dialog.scss'],
})
export class BuildOptions {
  protected readonly tr = tr;

  readonly form = input.required<BuildForm>();
  /** Narrows the list of files. */
  readonly filter = signal('');
  readonly files = computed(() => {
    const text = this.filter().trim().toLowerCase();
    return this.form().files.filter((f) => f.path.toLowerCase().includes(text));
  });
}
