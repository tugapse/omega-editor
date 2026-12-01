import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectResponse } from '../../../api/models/omega-api.models';
import { HomeService } from '../home.service';
import { formatBytes } from '@editor/components/asset-explorer/asset-paths';
import { isArchived, lastActivity, projectNameError, ProjectSort, projectSummary, relativeTime, sceneDisplayName } from '../home-utils';
import { HomeMenu, HomeMenuItem } from '../project-dialogs/home-menu';
import { ProjectThumb } from '../project-thumb';
import { TemplateCard } from '../template-card';

/** The projects hub: continue strip, search, sort, grid or list of projects, empty state. */
@Component({
  selector: 'app-projects-page',
  imports: [FormsModule, HomeMenu, ProjectThumb, TemplateCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './projects-page.html',
  styleUrl: './projects-page.scss',
})
export class ProjectsPage {
  readonly home = inject(HomeService);

  readonly menu = signal<{ project: ProjectResponse; x: number; y: number } | null>(null);
  readonly renaming = signal<string | null>(null);
  readonly renameText = signal('');
  readonly renameError = computed(() => {
    const id = this.renaming();
    return id ? projectNameError(this.renameText(), this.home.projects(), id) : null;
  });

  readonly sorts: { id: ProjectSort; label: string }[] = [
    { id: 'recent', label: 'Last opened' },
    { id: 'name', label: 'Name' },
    { id: 'created', label: 'Created' },
  ];

  menuItems(project: ProjectResponse): HomeMenuItem[] {
    return [
      { id: 'editor', label: 'Open in editor', icon: 'fa-cube' },
      { id: 'page', label: 'Project page', icon: 'fa-folder-open' },
      { id: 'code', label: 'Code editor', icon: 'fa-code' },
      { id: 'rename', label: 'Rename', icon: 'fa-pen', separated: true, shortcut: 'F2' },
      { id: 'duplicate', label: 'Duplicate', icon: 'fa-clone' },
      { id: 'export', label: 'Export (.zip)', icon: 'fa-file-zipper' },
      isArchived(project)
        ? { id: 'unarchive', label: 'Unarchive', icon: 'fa-box-open' }
        : { id: 'archive', label: 'Archive', icon: 'fa-box-archive' },
      { id: 'delete', label: 'Delete…', icon: 'fa-trash', danger: true, separated: true, shortcut: 'Del' },
    ];
  }

  readonly relativeTime = relativeTime;
  readonly lastActivity = lastActivity;
  readonly isArchived = isArchived;
  readonly formatBytes = formatBytes;

  sceneName(fileName: string | null | undefined): string {
    return fileName ? sceneDisplayName(fileName) : 'Last scene';
  }

  summary(project: ProjectResponse): string {
    return projectSummary(project, formatBytes);
  }

  constructor() {
    this.home.loadTemplates();
  }

  activity(project: ProjectResponse): string {
    if (project.lastOpenedAt && project.lastOpenedAt >= project.updatedAt) return `Opened ${relativeTime(project.lastOpenedAt)}`;
    return `Modified ${relativeTime(project.updatedAt)}`;
  }

  open(project: ProjectResponse): void {
    if (this.renaming()) return;
    this.home.openProjectPage(project);
  }

  openMenu(project: ProjectResponse, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.menu.set({ project, x: event.clientX, y: event.clientY });
  }

  onMenuPick(id: string): void {
    const project = this.menu()?.project;
    if (!project) return;
    this.act(id, project);
  }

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

  startRename(project: ProjectResponse): void {
    this.renameText.set(project.name);
    this.renaming.set(project.id);
    setTimeout(() => {
      const input = document.querySelector<HTMLInputElement>(`[data-rename="${project.id}"]`);
      input?.focus();
      input?.select();
    });
  }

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
    if (await this.home.update(project, { name })) this.home.notify(`Renamed to ${name}.`);
  }

  cancelRename(): void {
    this.renaming.set(null);
  }

  /** A zip dragged from the desktop is imported as a project. */
  readonly dropping = signal(false);
  private dragDepth = 0;

  onImportPicked(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) this.home.importZip(file);
  }

  onDragEnter(event: DragEvent): void {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    this.dragDepth++;
    this.dropping.set(true);
  }

  onDragOver(event: DragEvent): void {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }

  onDragLeave(): void {
    if (--this.dragDepth <= 0) {
      this.dragDepth = 0;
      this.dropping.set(false);
    }
  }

  onDrop(event: DragEvent): void {
    if (!event.dataTransfer?.files.length) return;
    event.preventDefault();
    this.dragDepth = 0;
    this.dropping.set(false);
    this.home.importZip(event.dataTransfer.files[0]);
  }

  newProject(template?: string): void {
    this.home.dialog.set({ kind: 'new', template });
  }
}
