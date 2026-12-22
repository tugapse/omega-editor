import { AfterViewInit, ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, OnInit, output, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectResponse } from '../../../api/models/omega-api.models';
import { HomeService } from '../home.service';
import { TemplatePicker } from '../template-picker';
import { DimensionPicker } from '../dimension-picker';
import { TemplateDimensions } from '../template-dimensions';
import type { ProjectDimension } from 'src/runtime/project-settings';
import { scoped } from '../../../../i18n/i18n';
import { ProjectNames } from '../project-names';
import { ErrorText } from 'src/shared/error-text';

const tr = scoped('app.home.project_dialogs.new_project_dialog');

/**
 * New project: name, optional description, template; Enter creates, Esc closes.
 * @component
 * @description A dialog component used to initiate the creation of a new project.
 * It allows the user to specify a project name, an optional description, and select a starting template.
 */
@Component({
  selector: 'app-new-project-dialog',
  imports: [FormsModule, TemplatePicker, DimensionPicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './new-project-dialog.html',
  styleUrl: './home-dialogs.scss',
})
export class NewProjectDialog implements OnInit, AfterViewInit {
  /** Translation scope for this component. */
  protected readonly tr = tr;

  /** The template picked before the dialog opened (empty-state cards). */
  readonly initialTemplate = input<string | undefined>(undefined);
  /** Injected service for handling home-related operations, such as project creation. */
  readonly home = inject(HomeService);
  /** Emits the newly created project data and whether the editor should open immediately. */
  readonly created = output<{ project: ProjectResponse; openEditor: boolean }>();
  /** Emits when the dialog is closed by the user. */
  readonly closed = output<void>();

  /** ViewChild reference to the name input element for focusing. */
  @ViewChild('nameInput') nameInput?: ElementRef<HTMLInputElement>;

  /** Signal holding the user-entered project name. */
  readonly name = signal('');
  /** Signal holding the user-entered project description. */
  readonly description = signal('');
  /** Signal holding the selected template name, defaults to 'empty'. */
  readonly template = signal('empty');
  /** The kind of game: it picks the templates shown and the project's settings. */
  readonly dimension = signal<ProjectDimension>('3d');
  /** The templates that suit the kind of game. */
  readonly templates = computed(() => TemplateDimensions.filter(this.home.templates(), this.dimension()));

  /** Signal indicating whether the editor should be opened upon creation. */
  readonly openEditor = signal(true);
  /** Signal holding any API error message encountered during submission. */
  readonly busy = signal(false);
  /** Signal holding the current API error message. */
  readonly apiError = signal<string | null>(null);
  /** Signal tracking if the form fields have been interacted with. */
  readonly touched = signal(false);

  /** Computed signal that checks for validation errors on the project name. */
  readonly nameError = computed(() => ProjectNames.projectError(this.name(), this.home.projects()));

  constructor() {
    this.home.loadTemplates();
  }

  /**
   * Lifecycle hook called after component initialization.
   * Sets the template signal if an initial template was provided via input.
   */
  ngOnInit(): void {
    const t = this.initialTemplate();
    if (t) {
      this.template.set(t);
      this.dimension.set(TemplateDimensions.suggested(this.home.templates().find((x) => x.id === t)));
    }
  }

  /** Changes the kind of game; a template that does not suit it gives way to the first one that does. */
  pickDimension(dimension: ProjectDimension): void {
    this.dimension.set(dimension);
    const list = this.templates();
    if (list.length && !list.some((t) => t.id === this.template())) this.template.set(list[0].id);
  }

  /**
   * Lifecycle hook called after the view has been initialized.
   * Focuses the name input field after a short delay to ensure DOM readiness.
   */
  ngAfterViewInit(): void {
    setTimeout(() => this.nameInput?.nativeElement.focus());
  }

  /**
   * Handles the submission of the new project form.
   * Validates inputs, calls the home service to create the project, and emits the result.
   * @returns {Promise<void>} A promise that resolves when the submission process is complete.
   */
  async submit(): Promise<void> {
    this.touched.set(true);
    if (this.nameError() || this.busy()) return;
    this.busy.set(true);
    this.apiError.set(null);
    try {
      const project = await this.home.create(this.name(), this.template(), this.description(), this.dimension());
      this.created.emit({ project, openEditor: this.openEditor() });
    } catch (err) {
      this.apiError.set(ErrorText.of(err, tr('error.project_creation_failed')));
    } finally {
      this.busy.set(false);
    }
  }

  /**
   * Closes the dialog, but only if the submission process is not currently busy.
   */
  close(): void {
    if (!this.busy()) this.closed.emit();
  }
}