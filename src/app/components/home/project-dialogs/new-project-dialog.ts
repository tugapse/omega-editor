import { AfterViewInit, ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, OnInit, output, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectResponse } from '../../../api/models/omega-api.models';
import { errorMessage } from '@editor/components/asset-explorer/assets-explorer.service';
import { HomeService } from '../home.service';
import { projectNameError } from '../home-utils';
import { TemplateCard } from '../template-card';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('app.home.project_dialogs.new_project_dialog');

/** New project: name, optional description, template; Enter creates, Esc closes. */
@Component({
  selector: 'app-new-project-dialog',
  imports: [FormsModule, TemplateCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './new-project-dialog.html',
  styleUrl: './home-dialogs.scss',
})
export class NewProjectDialog implements OnInit, AfterViewInit {
  protected readonly tr = tr;

  /** The template picked before the dialog opened (empty-state cards). */
  readonly initialTemplate = input<string | undefined>(undefined);
  readonly home = inject(HomeService);
  /** The new project, and whether to open it in the editor right away. */
  readonly created = output<{ project: ProjectResponse; openEditor: boolean }>();
  readonly closed = output<void>();

  @ViewChild('nameInput') nameInput?: ElementRef<HTMLInputElement>;

  readonly name = signal('');
  readonly description = signal('');
  readonly template = signal('empty');
  readonly openEditor = signal(true);
  readonly busy = signal(false);
  readonly apiError = signal<string | null>(null);
  readonly touched = signal(false);

  readonly nameError = computed(() => projectNameError(this.name(), this.home.projects()));

  constructor() {
    this.home.loadTemplates();
  }

  ngOnInit(): void {
    const t = this.initialTemplate();
    if (t) this.template.set(t);
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.nameInput?.nativeElement.focus());
  }

  async submit(): Promise<void> {
    this.touched.set(true);
    if (this.nameError() || this.busy()) return;
    this.busy.set(true);
    this.apiError.set(null);
    try {
      const project = await this.home.create(this.name(), this.template(), this.description());
      this.created.emit({ project, openEditor: this.openEditor() });
    } catch (err) {
      this.apiError.set(errorMessage(err, tr('error.project_creation_failed')));
    } finally {
      this.busy.set(false);
    }
  }

  close(): void {
    if (!this.busy()) this.closed.emit();
  }
}
