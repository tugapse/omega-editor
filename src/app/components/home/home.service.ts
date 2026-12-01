import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AssetService } from '../../api/services/asset.service';
import { ProjectService } from '../../api/services/project.service';
import { AssetResponse, ProjectResponse, ProjectTemplate } from '../../api/models/omega-api.models';
import { createDefaultScene } from '@editor/scene/default-scene';
import { EngineAssetType } from '@editor/models/asset-types';
import { errorMessage } from '@editor/components/asset-explorer/assets-explorer.service';
import { LoadingService } from '../../services/loading.service';
import { UpdateProjectRequest } from '../../api/models/omega-api.models';
import {
  continueProjects,
  filterProjects,
  freeCopyName,
  isArchived,
  ProjectSort,
  ProjectView,
  sceneDisplayName,
  sceneFileName,
  sceneToOpen,
  sortProjects,
} from './home-utils';

export interface HomeNotice {
  text: string;
  type: 'info' | 'error';
}

/** The dialog open over the hub (either page can ask for one). */
export type HomeDialog = { kind: 'new'; template?: string } | { kind: 'delete'; project: ProjectResponse };

const PREFS_KEY = 'omega.home';
const SCENES_FOLDER = '/Scenes';

interface HomePrefs {
  sort?: ProjectSort;
  view?: ProjectView;
}

function readPrefs(): HomePrefs {
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}');
  } catch {
    return {};
  }
}

function folderOf(path: string): string {
  const i = path.lastIndexOf('/');
  return i > 0 ? path.slice(0, i) : '';
}

/**
 * State and actions of the projects hub: the projects, how they are listed,
 * and what can be done with a project and its scenes. The pages only render
 * it and forward gestures here.
 */
@Injectable({ providedIn: 'root' })
export class HomeService {
  private projectsApi = inject(ProjectService);
  private assets = inject(AssetService);
  private router = inject(Router);
  private loadingOverlay = inject(LoadingService);

  readonly projects = signal<ProjectResponse[]>([]);
  readonly loading = signal(false);
  /** Why the projects could not be listed (shown with Retry). */
  readonly loadError = signal<string | null>(null);
  readonly templates = signal<ProjectTemplate[]>([]);
  readonly notice = signal<HomeNotice | null>(null);
  readonly dialog = signal<HomeDialog | null>(null);

  readonly query = signal('');
  readonly sort = signal<ProjectSort>(readPrefs().sort ?? 'recent');
  readonly view = signal<ProjectView>(readPrefs().view ?? 'grid');
  readonly showArchived = signal(false);

  readonly visible = computed(() => sortProjects(filterProjects(this.projects(), this.query(), this.showArchived()), this.sort()));
  readonly archivedCount = computed(() => this.projects().filter(isArchived).length);
  readonly activeCount = computed(() => this.projects().length - this.archivedCount());
  readonly continueList = computed(() => continueProjects(this.projects()));

  private noticeTimer: ReturnType<typeof setTimeout> | null = null;

  // ------------------------------------------------------------ projects

  async load(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      this.projects.set(await firstValueFrom(this.projectsApi.listProjects()));
    } catch (err) {
      console.error('Failed to load projects', err);
      this.loadError.set(errorMessage(err, 'The projects could not be loaded.'));
    } finally {
      this.loading.set(false);
    }
  }

  async loadTemplates(): Promise<void> {
    if (this.templates().length) return;
    try {
      this.templates.set(await firstValueFrom(this.projectsApi.listTemplates()));
    } catch (err) {
      console.error('Failed to load project templates', err);
    }
  }

  find(id: string | null | undefined): ProjectResponse | undefined {
    return id ? this.projects().find((p) => p.id === id) : undefined;
  }

  setSort(sort: ProjectSort): void {
    this.sort.set(sort);
    this.savePrefs();
  }

  setView(view: ProjectView): void {
    this.view.set(view);
    this.savePrefs();
  }

  /** Creates a project; throws with the API's message. */
  async create(name: string, template: string, description?: string): Promise<ProjectResponse> {
    const project = await firstValueFrom(
      this.projectsApi.createProject({ name: name.trim(), template, description: description?.trim() || undefined }),
    );
    this.projects.update((list) => [...list, project]);
    this.notify(`Created ${project.name}.`);
    return project;
  }

  /** Saves changes to a project (name, description, status, settings); false (with a message) when it failed. */
  async update(project: ProjectResponse, changes: UpdateProjectRequest): Promise<boolean> {
    try {
      const saved = await firstValueFrom(
        this.projectsApi.updateProject(project.id, { ...changes, name: changes.name?.trim() }),
      );
      this.replace(saved);
      return true;
    } catch (err) {
      this.fail(err, `Could not save ${project.name}.`);
      return false;
    }
  }

  /** Archived projects are hidden from the list (shown with "Archived"). */
  async setArchived(project: ProjectResponse, archived: boolean): Promise<void> {
    if (await this.update(project, { status: archived ? 'archived' : 'active' })) {
      this.notify(archived ? `Archived ${project.name}.` : `${project.name} is back in your projects.`);
      // Nothing archived left: the filter's button is gone, so is the filter.
      if (!this.archivedCount()) this.showArchived.set(false);
    }
  }

  /** The scene the game starts with (null clears it). */
  async setStartScene(project: ProjectResponse, sceneId: string | null, sceneName?: string): Promise<void> {
    if (await this.update(project, { settings: { startScene: sceneId } })) {
      this.notify(sceneId ? `${sceneName ?? 'The scene'} is now the start scene.` : 'No start scene.');
    }
  }

  /** Reads one project again (its stats changed). */
  async refresh(project: ProjectResponse): Promise<void> {
    try {
      this.replace(await firstValueFrom(this.projectsApi.getProjectById(project.id)));
    } catch (err) {
      console.warn('Could not refresh the project', err);
    }
  }

  private replace(saved: ProjectResponse): void {
    this.projects.update((list) => list.map((p) => (p.id === saved.id ? { ...p, ...saved } : p)));
  }

  /** Deletes a project and all its files for good. */
  async remove(project: ProjectResponse): Promise<boolean> {
    try {
      await firstValueFrom(this.projectsApi.deleteProject(project.id));
      this.projects.update((list) => list.filter((p) => p.id !== project.id));
      this.notify(`Deleted ${project.name}.`);
      return true;
    } catch (err) {
      this.fail(err, `Could not delete ${project.name}.`);
      return false;
    }
  }

  /** A copy named "<name> copy" (or "<name> copy 2"…); opens nothing. */
  async duplicate(project: ProjectResponse): Promise<ProjectResponse | null> {
    const name = freeCopyName(`${project.name} copy`, this.projects().map((p) => p.name)).slice(0, 100);
    this.loadingOverlay.show(`Duplicating ${project.name}…`);
    try {
      const copy = await firstValueFrom(this.projectsApi.duplicateProject(project.id, name));
      this.projects.update((list) => [...list, copy]);
      this.notify(`Created ${copy.name}.`);
      return copy;
    } catch (err) {
      this.fail(err, `Could not duplicate ${project.name}.`);
      return null;
    } finally {
      this.loadingOverlay.hide();
    }
  }

  /** Downloads the project as "<slug>.omega.zip". */
  async exportZip(project: ProjectResponse): Promise<void> {
    this.loadingOverlay.show(`Packing ${project.name}…`);
    try {
      const blob = await firstValueFrom(this.projectsApi.exportProject(project.id));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project.slug || 'project'}.omega.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      this.notify(`Exported ${project.name}.`);
    } catch (err) {
      this.fail(err, `Could not export ${project.name}.`);
    } finally {
      this.loadingOverlay.hide();
    }
  }

  /** A new project from an exported zip; opens its page. */
  async importZip(file: File): Promise<void> {
    if (!/\.zip$/i.test(file.name)) {
      this.notify('Import takes a project exported as .zip.', 'error');
      return;
    }
    this.loadingOverlay.show(`Importing ${file.name}…`);
    try {
      const imported = await firstValueFrom(this.projectsApi.importProject(file));
      const name = freeCopyName(imported.name, this.projects().map((p) => p.name));
      let project = imported;
      if (name !== imported.name) {
        project = await firstValueFrom(this.projectsApi.updateProject(imported.id, { name })).catch(() => imported);
      }
      this.projects.update((list) => [...list, project]);
      this.notify(`Imported ${project.name}.`);
      this.openProjectPage(project);
    } catch (err) {
      this.fail(err, `Could not import ${file.name}.`);
    } finally {
      this.loadingOverlay.hide();
    }
  }

  // ------------------------------------------------------------ opening

  openProjectPage(project: ProjectResponse): void {
    this.router.navigate(['/home', project.id]);
  }

  openCodeEditor(project: ProjectResponse): void {
    this.router.navigate(['/code', project.id]);
  }

  openScene(project: ProjectResponse, sceneId: string): void {
    this.router.navigate(['/editor', project.id, sceneId]);
  }

  /**
   * Opens the editor where you left off: the last scene opened, else the
   * start scene, else the most recently changed one; a project with no
   * scene gets "Main Scene".
   */
  async openInEditor(project: ProjectResponse): Promise<void> {
    try {
      const scenes = await this.listScenes(project);
      const scene = sceneToOpen(project, scenes) ?? (await this.createScene(project, 'Main Scene', []));
      this.openScene(project, scene.id);
    } catch (err) {
      this.fail(err, `Could not open ${project.name}.`);
    }
  }

  // ------------------------------------------------------------ scenes

  async listScenes(project: ProjectResponse): Promise<AssetResponse[]> {
    const index = await firstValueFrom(this.assets.listAssets(project.id, EngineAssetType.Scene));
    return index.assets.filter((a) => a.assetType === EngineAssetType.Scene);
  }

  /** A new empty scene in /Scenes (never replaces one: the name is checked by the caller, and the API renames on a clash). */
  async createScene(project: ProjectResponse, name: string, existing: AssetResponse[]): Promise<AssetResponse> {
    const base = sceneDisplayName(sceneFileName(name));
    const free = freeCopyName(base, existing.filter((s) => folderOf(s.virtualPath) === SCENES_FOLDER).map((s) => sceneDisplayName(s.filename)));
    const file = sceneFileName(free);
    const scene = createDefaultScene(free);
    const blob = new File([JSON.stringify(scene.toJsonObject())], file, { type: 'application/json' });
    return firstValueFrom(this.assets.uploadAsset(project.id, blob, `${SCENES_FOLDER}/${file}`, EngineAssetType.Scene, 'rename'));
  }

  /** Renames a scene file in its folder; throws with the API's message. */
  async renameScene(project: ProjectResponse, scene: AssetResponse, name: string): Promise<AssetResponse> {
    const folder = folderOf(scene.virtualPath);
    return firstValueFrom(
      this.assets.updateAsset(project.id, scene.id, { virtualPath: `${folder}/${sceneFileName(name)}`, onConflict: 'fail' }),
    );
  }

  /** A copy next to the original, "Level 1 2.scene". */
  async duplicateScene(project: ProjectResponse, scene: AssetResponse, all: AssetResponse[]): Promise<AssetResponse> {
    const folder = folderOf(scene.virtualPath);
    const taken = all.filter((s) => folderOf(s.virtualPath) === folder).map((s) => sceneDisplayName(s.filename));
    const name = sceneFileName(freeCopyName(sceneDisplayName(scene.filename), taken));
    const blob = await firstValueFrom(this.assets.getRawAssetContent(project.id, scene.id));
    return firstValueFrom(
      this.assets.uploadAsset(project.id, new File([blob], name, { type: 'application/json' }), `${folder}/${name}`, EngineAssetType.Scene, 'rename'),
    );
  }

  /** Moves a scene to the project's trash (restorable from the Asset Explorer). */
  async trashScene(project: ProjectResponse, scene: AssetResponse): Promise<void> {
    await firstValueFrom(this.assets.deleteAsset(project.id, scene.id));
  }

  // ------------------------------------------------------------ feedback

  notify(text: string, type: HomeNotice['type'] = 'info'): void {
    this.notice.set({ text, type });
    if (this.noticeTimer) clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => this.notice.set(null), type === 'error' ? 7000 : 3500);
  }

  fail(err: unknown, fallback: string): void {
    console.error(fallback, err);
    this.notify(errorMessage(err, fallback), 'error');
  }

  private savePrefs(): void {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ sort: this.sort(), view: this.view() }));
    } catch {
      /* not remembered */
    }
  }
}
