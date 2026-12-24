import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectResponse } from '../../../api/models/omega-api.models';
import { HomeService } from '../home.service';
import { ProjectSort, ProjectList } from '../project-list';
import { HomeMenu, HomeMenuItem } from '../project-dialogs/home-menu';
import { ProjectThumb } from '../project-thumb';
import { TemplatePicker } from '../template-picker';
import { scoped } from '../../../../i18n/i18n';
import { ProjectNames } from '../project-names';
import { ProjectCard } from '../project-card';
import { AssetFormat } from '@editor/assets/explorer/asset-format';

const tr = scoped('app.home.projects_page');

/**
 * The projects hub: continue strip, search, sort, grid or list of projects, empty state.
 * @component
 */
@Component({
  selector: 'app-projects-page',
  imports: [FormsModule, HomeMenu, ProjectThumb, TemplatePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './projects-page.html',
  styleUrl: './projects-page.scss',
})
export class ProjectsPage {
  /** Translation instance for this component. */
  protected readonly tr = tr;

  /** Injected service for home-related operations. */
  readonly home = inject(HomeService);

  /** Signal holding the currently active menu state (project and screen coordinates). */
  readonly menu = signal<{ project: ProjectResponse; x: number; y: number } | null>(null);
  /** Signal tracking the ID of the project currently being renamed. */
  readonly renaming = signal<string | null>(null);
  /** Signal holding the text input for renaming. */
  readonly renameText = signal('');
  /** Computed signal that checks for renaming errors based on the current text and project ID. */
  readonly renameError = computed(() => {
    const id = this.renaming();
    return id ? ProjectNames.projectError(this.renameText(), this.home.projects(), id) : null;
  });

  /** Defines the available sorting options for the project list. */
  readonly sorts: { id: ProjectSort; label: string }[] = [
    { id: 'recent', label: tr('sort.last_opened') },
    { id: 'name', label: tr('sort.name') },
    { id: 'created', label: tr('sort.created') },
  ];

  /**
   * Generates the menu items available for a specific project.
   * @param project The project to generate menu items for.
   * @returns An array of HomeMenuItem objects.
   */
  menuItems(project: ProjectResponse): HomeMenuItem[] {
    return [
      { id: 'editor', label: tr('menu.open_in_editor'), icon: 'fa-cube' },
      { id: 'page', label: tr('menu.project_page'), icon: 'fa-folder-open' },
      { id: 'code', label: tr('menu.code_editor'), icon: 'fa-code' },
      { id: 'rename', label: tr('menu.rename'), icon: 'fa-pen', separated: true, shortcut: 'F2' },
      { id: 'duplicate', label: tr('menu.duplicate'), icon: 'fa-clone' },
      { id: 'settings', label: tr('menu.settings'), icon: 'fa-sliders' },
      { id: 'build', label: tr('menu.build'), icon: 'fa-rocket' },
      { id: 'export', label: tr('menu.export'), icon: 'fa-file-zipper' },
      ProjectList.isArchived(project)
        ? { id: 'unarchive', label: tr('menu.unarchive'), icon: 'fa-box-open' }
        : { id: 'archive', label: tr('menu.archive'), icon: 'fa-box-archive' },
      { id: 'delete', label: tr('menu.delete'), icon: 'fa-trash', danger: true, separated: true, shortcut: 'Del' },
    ];
  }

  /** Utility function to format file sizes. */
  readonly formatBytes = AssetFormat.bytes;
  /** Utility function to determine if a project is archived. */
  readonly isArchived = ProjectList.isArchived;
  /** Utility function to calculate the time difference. */
  readonly lastActivity = ProjectList.lastActivity;
  /** Utility function to calculate relative time. */
  readonly relativeTime = ProjectCard.relativeTime;

  /**
   * Gets the display name for the scene file, or a default message if none exists.
   * @param fileName The file name of the scene.
   * @returns The display name or the default string.
   */
  sceneName(fileName: string | null | undefined): string {
    return fileName ? ProjectNames.sceneDisplay(fileName) : tr('scene.last_scene');
  }

  /**
   * Generates a summary string for the given project.
   * @param project The project to summarize.
   * @returns The summary string.
   */
  summary(project: ProjectResponse): string {
    return ProjectList.summary(project, AssetFormat.bytes);
  }

  /**
   * Initializes the component by loading templates.
   */
  constructor() {
    this.home.loadTemplates();
  }

  /**
   * Determines the activity status string for a project.
   * @param project The project to check activity for.
   * @returns A localized string describing the last activity.
   */
  activity(project: ProjectResponse): string {
    if (project.lastOpenedAt && project.lastOpenedAt >= project.updatedAt) return tr('activity.opened', { project: ProjectCard.relativeTime(project.lastOpenedAt) });
    return tr('activity.modified', { project: ProjectCard.relativeTime(project.updatedAt) });
  }

  /**
   * Opens the specified project in the project page view.
   * @param project The project to open.
   */
  open(project: ProjectResponse): void {
    if (this.renaming()) return;
    this.home.openProjectPage(project);
  }

  /**
   * Opens the context menu for a project at the given coordinates.
   * @param project The project associated with the menu.
   * @param event The mouse event object.
   */
  openMenu(project: ProjectResponse, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.menu.set({ project, x: event.clientX, y: event.clientY });
  }

  /**
   * Executes an action based on the menu item ID selected.
   * @param id The ID of the action to perform.
   */
  onMenuPick(id: string): void {
    const project = this.menu()?.project;
    if (!project) return;
    this.act(id, project);
  }

  /**
   * Executes a specific action on a project based on the provided ID.
   * @param id The action identifier.
   * @param project The project instance.
   */
  act(id: string, project: ProjectResponse): void {
    switch (id) {
      case 'editor':
        this.home.openInEditor(project);
        break;
      case 'page':
        this.home.openProjectPage(project);
        break;
      case 'code':
        this.home.openCodeEditor(project);
        break;
      case 'rename':
        this.startRename(project);
        break;
      case 'duplicate':
        this.home.duplicate(project);
        break;
      case 'settings':
        this.home.dialog.set({ kind: 'settings', project });
        break;
      case 'build':
        this.home.dialog.set({ kind: 'build', project });
        break;
      case 'export':
        this.home.exportZip(project);
        break;
      case 'archive':
        this.home.setArchived(project, true);
        break;
      case 'unarchive':
        this.home.setArchived(project, false);
        break;
      case 'delete':
        this.home.dialog.set({ kind: 'delete', project });
        break;
    }
  }

  /**
   * Handles keyboard events for a project card, enabling actions like Enter, F2, Delete, or context menu.
   * @param project The project associated with the card.
   * @param event The keyboard event object.
   */
  onCardKey(project: ProjectResponse, event: KeyboardEvent): void {
    if (this.renaming()) return;
    if (event.key === 'Enter') this.home.openProjectPage(project);
    else if (event.key === 'F2') {
      event.preventDefault();
      this.startRename(project);
    } else if (event.key === 'Delete') this.home.dialog.set({ kind: 'delete', project });
    else if (event.key === 'ContextMenu') {
      const r = (event.target as HTMLElement).getBoundingClientRect();
      this.menu.set({ project, x: r.left + 20, y: r.top + 20 });
    }
  }

  /**
   * Initiates the renaming process for a project.
   * @param project The project to rename.
   */
  startRename(project: ProjectResponse): void {
    this.renameText.set(project.name);
    this.renaming.set(project.id);
    setTimeout(() => {
      const input = document.querySelector<HTMLInputElement>(`[data-rename="${project.id}"]`);
      input?.focus();
      input?.select();
    });
  }

  /**
   * Commits the renaming operation for a project if validation passes.
   * @param project The project being renamed.
   * @returns A promise that resolves when the update operation is complete.
   */
  async commitRename(project: ProjectResponse): Promise<void> {
    if (this.renaming() !== project.id) return;
    const name = this.renameText().trim();
    if (name === project.name) {
      this.renaming.set(null);
      return;
    }
    if (this.renameError()) {
      this.home.notify(this.renameError()!, 'error');
      return;
    }
    this.renaming.set(null);
    if (await this.home.update(project, { name })) this.home.notify(tr('rename.success', { name: name }));
  }

  /**
   * Cancels the current renaming operation.
   */
  cancelRename(): void {
    this.renaming.set(null);
  }

  /** Signal indicating if a file is currently being dragged over the drop zone. */
  readonly dropping = signal(false);
  /** Internal counter tracking the depth of drag events. */
  private dragDepth = 0;

  /**
   * Handles the file selection event when importing a zip file via input.
   * @param event The event object from the file input.
   */
  onImportPicked(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) this.home.importZip(file);
  }

  /**
   * Handles the drag enter event, setting the dropping state.
   * @param event The drag event.
   */
  onDragEnter(event: DragEvent): void {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    this.dragDepth++;
    this.dropping.set(true);
  }

  /**
   * Handles the drag over event, ensuring the drop effect is set to copy.
   * @param event The drag event.
   */
  onDragOver(event: DragEvent): void {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }

  /**
   * Handles the drag leave event, decrementing the drag depth and updating the dropping state if necessary.
   */
  onDragLeave(): void {
    if (--this.dragDepth <= 0) {
      this.dragDepth = 0;
      this.dropping.set(false);
    }
  }

  /**
   * Handles the drop event, importing the dropped zip file.
   * @param event The drag event containing the dropped files.
   */
  onDrop(event: DragEvent): void {
    if (!event.dataTransfer?.files.length) return;
    event.preventDefault();
    this.dragDepth = 0;
    this.dropping.set(false);
    this.home.importZip(event.dataTransfer.files[0]);
  }

  /**
   * Opens the dialog to create a new project, optionally specifying a template.
   * @param template Optional template identifier.
   */
  newProject(template?: string): void {
    this.home.dialog.set({ kind: 'new', template });
  }
}