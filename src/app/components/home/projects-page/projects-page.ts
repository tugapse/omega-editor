import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectResponse } from '../../../api/models/omega-api.models';
import { HomeService } from '../home.service';
import { formatBytes } from '@editor/components/asset-explorer/asset-paths';
import { isArchived, lastActivity, projectNameError, ProjectSort, projectSummary, relativeTime, sceneDisplayName } from '../home-utils';
import { HomeMenu, HomeMenuItem } from '../project-dialogs/home-menu';
import { ProjectThumb } from '../project-thumb';

const TEMPLATE_ICONS: Record<string, string> = { empty: 'fa-file', sample: 'fa-shapes', showcase: 'fa-wand-magic-sparkles' };

/** The projects hub: continue strip, search, sort, grid or list of projects, empty state. */
@Component({
  selector: 'app-projects-page',
  imports: [FormsModule, HomeMenu, ProjectThumb],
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

  templateIcon(id: string): string {
    return TEMPLATE_ICONS[id] ?? 'fa-cube';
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

  newProject(template?: string): void {
    this.home.dialog.set({ kind: 'new', template });
  }
}
