import { ChangeDetectionStrategy, Component, inject, input, OnDestroy, OnInit, output, signal } from '@angular/core';
import { ProjectSoundWindow } from '@editor/audio/project-sound-window/project-sound-window';
import { ProjectSettingsWindow } from '@editor/project/project-settings-window/project-settings-window';
import { SettingsProject } from '@editor/project/settings-project.service';
import { ToastService } from '@editor/shell/toast/toast.service';
import { ProjectResponse } from '../../../../api/models/omega-api.models';
import { scoped } from '../../../../../i18n/i18n';

const tr = scoped('app.home.project_dialogs.project_settings_dialog');

/** A project's settings from the home page, without opening it: the pages of the editor's Settings window that need no scene. */
@Component({
  selector: 'app-project-settings-dialog',
  imports: [ProjectSettingsWindow, ProjectSoundWindow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-settings-dialog.html',
  styleUrls: ['../home-dialogs.scss', './project-settings-dialog.scss'],
  host: { '(document:keydown.escape)': 'close()' },
})
export class ProjectSettingsDialog implements OnInit, OnDestroy {
  protected readonly tr = tr;
  protected readonly toast = inject(ToastService);
  private readonly settingsProject = inject(SettingsProject);

  readonly project = input.required<ProjectResponse>();
  readonly closed = output<void>();

  protected readonly page = signal<'project' | 'sound'>('project');
  protected readonly pages = [
    { id: 'project', label: tr('tab.project'), icon: 'fa-sliders' },
    { id: 'sound', label: tr('tab.sound'), icon: 'fa-volume-high' },
  ] as const;

  ngOnInit(): void {
    this.settingsProject.show(this.project().id);
  }

  ngOnDestroy(): void {
    this.settingsProject.show(null);
  }

  protected close(): void {
    // What is being typed counts once its field is left.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    this.closed.emit();
  }
}
