import { PlayOnOpen } from 'src/app/routing/play-on-open';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AssetService } from '../../api/services/asset.service';
import { ProjectService } from '../../api/services/project.service';
import { AssetResponse, ProjectResponse, ProjectTemplate } from '../../api/models/omega-api.models';
import { EngineAssetType } from '@editor/assets/asset-type';
import { LoadingService } from '../../services/loading.service';
import { UpdateProjectRequest } from '../../api/models/omega-api.models';
import { ProjectSort, ProjectView, ProjectList } from './project-list';
import { scoped } from '../../../i18n/i18n';
import { FileDownloadService } from 'src/shared/file-download.service';
import { ProjectNames } from './project-names';
import { ErrorText } from 'src/shared/error-text';
import { DefaultScene } from '@editor/scene/default-scene';
import { LoadingScreenService } from '@editor/project/loading-screen/loading-screen.service';
import { ProjectSettingsStore } from '@editor/project/project-settings-store';
import { LoadingSettingsData } from 'src/runtime/loading-settings';
import { ProjectDimension, ProjectSettingsData } from 'src/runtime/project-settings';

const tr = scoped('app.home');

/**
 * @interface HomeNotice
 * @description Defines the structure for a notification displayed to the user.
 */
export interface HomeNotice {
  /** The text content of the notice. */
  text: string;
  /** The type of the notice ('info' or 'error'). */
  type: 'info' | 'error';
}

/**
 * @type {HomeDialog}
 * @description Defines the structure for a dialog that can be opened over the hub.
 * It can be for creating a new project, deleting an existing one, its settings, or building one as a game.
 */
export type HomeDialog = { kind: 'new'; template?: string } | { kind: 'delete'; project: ProjectResponse } | { kind: 'build'; project: ProjectResponse } | { kind: 'settings'; project: ProjectResponse };

const PREFS_KEY = 'omega.home';
const SCENES_FOLDER = '/Scenes';

/**
 * @interface HomePrefs
 * @description Holds the user's preferences for the home view, such as sorting and view mode.
 */
interface HomePrefs {
  /** The current sorting method for projects. */
  sort?: ProjectSort;
  /** The current view mode for projects. */
  view?: ProjectView;
}

/**
 * @class HomeService
 * @description State and actions of the projects hub. This service manages the list of projects,
 * how they are displayed, and handles all interactions with projects and their scenes.
 * Pages consume this service to render the UI.
 * @injectable
 * @providesIn 'root'
 */
@Injectable({ providedIn: 'root' })
export class HomeService {
  private projectsApi = inject(ProjectService);
  private assets = inject(AssetService);
  private router = inject(Router);
  private loadingOverlay = inject(LoadingService);
  private downloads = inject(FileDownloadService);
  private projectSettings = inject(ProjectSettingsStore);
  private loadingScreens = inject(LoadingScreenService);

  /** The observable signal holding the list of all projects. */
  readonly projects = signal<ProjectResponse[]>([]);
  /** Signal indicating if a loading operation is in progress. */
  readonly loading = signal(false);
  /** Signal holding an error message if project loading fails. */
  readonly loadError = signal<string | null>(null);
  /** Signal holding available project templates. */
  readonly templates = signal<ProjectTemplate[]>([]);
  /** Signal holding the current user notification. */
  readonly notice = signal<HomeNotice | null>(null);
  /** Signal holding the current dialog state. */
  readonly dialog = signal<HomeDialog | null>(null);

  /** Signal for the current search query string. */
  readonly query = signal('');
  /** Signal for the current project sorting method. */
  readonly sort = signal<ProjectSort>(HomeService.readPrefs().sort ?? 'recent');
  /** Signal for the current project view mode. */
  readonly view = signal<ProjectView>(HomeService.readPrefs().view ?? 'grid');
  /** Signal indicating whether archived projects should be visible. */
  readonly showArchived = signal(false);

  /**
   * Computed property that returns the filtered, sorted, and viewed list of projects.
   * @returns {ProjectResponse[]} The list of projects ready for display.
   */
  readonly visible = computed(() => ProjectList.sort(ProjectList.filter(this.projects(), this.query(), this.showArchived()), this.sort()));
  /**
   * Computed property that returns the total count of archived projects.
   * @returns {number} The count of archived projects.
   */
  readonly archivedCount = computed(() => this.projects().filter(ProjectList.isArchived).length);
  /**
   * Computed property that returns the total count of active projects.
   * @returns {number} The count of active projects.
   */
  readonly activeCount = computed(() => this.projects().length - this.archivedCount());
  /**
   * Computed property that returns a list indicating projects that can be continued from.
   * @returns {ProjectResponse[]} A list of projects that have scenes.
   */
  readonly continueList = computed(() => ProjectList.toContinue(this.projects()));

  private noticeTimer: ReturnType<typeof setTimeout> | null = null;

  // ------------------------------------------------------------ projects

  /**
   * Loads the list of all projects from the API.
   * Sets loading state and handles errors.
   * @returns {Promise<void>} A promise that resolves when loading is complete.
   */
  async load(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      this.projects.set(await firstValueFrom(this.projectsApi.listProjects()));
    } catch (err) {
      console.error('Failed to load projects', err);
      this.loadError.set(ErrorText.of(err, tr('status.load_failed')));
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * Loads the list of available project templates if they haven't been loaded already.
   * @returns {Promise<void>} A promise that resolves when loading is complete.
   */
  async loadTemplates(): Promise<void> {
    if (this.templates().length) return;
    try {
      this.templates.set(await firstValueFrom(this.projectsApi.listTemplates()));
    } catch (err) {
      console.error('Failed to load project templates', err);
    }
  }

  /**
   * Finds a specific project by its ID.
   * @param {string | null | undefined} id The ID of the project to find.
   * @returns {ProjectResponse | undefined} The found project, or undefined if the ID is null/undefined or not found.
   */
  find(id: string | null | undefined): ProjectResponse | undefined {
    return id ? this.projects().find((p) => p.id === id) : undefined;
  }

  /**
   * Sets the sorting preference for the project list and saves it to local storage.
   * @param {ProjectSort} sort The desired sorting method.
   */
  setSort(sort: ProjectSort): void {
    this.sort.set(sort);
    this.savePrefs();
  }

  /**
   * Sets the view preference for the project list and saves it to local storage.
   * @param {ProjectView} view The desired view mode.
   */
  setView(view: ProjectView): void {
    this.view.set(view);
    this.savePrefs();
  }

  /**
   * Creates a new project via the API.
   * @param {string} name The name for the new project.
   * @param {string} template The template identifier to use.
   * @param {string} [description] Optional description for the project.
   * @param {ProjectDimension} [dimension] 2D or 3D: written to its settings, which its scenes and the editor follow.
   * @returns {Promise<ProjectResponse>} A promise that resolves with the newly created project.
   * @throws {Error} Throws with the API's message if creation fails.
   */
  async create(name: string, template: string, description?: string, dimension?: ProjectDimension): Promise<ProjectResponse> {
    const project = await firstValueFrom(
      this.projectsApi.createProject({ name: name.trim(), template, description: description?.trim() || undefined }),
    );
    if (dimension) {
      try {
        // A template may bring its own settings (sorting layers, pixels per unit): they stay.
        const { settings, path } = await this.projectSettings.read(project.id);
        const chosen = ProjectSettingsData.forNewProject(path ? settings : null, dimension);
        if (chosen) await this.projectSettings.write(project.id, chosen, path ?? undefined);
      } catch (err) {
        console.error('The new project\'s settings could not be written.', err);
      }
    }
    const ready = await this.addLoadingScreen(project);
    this.projects.update((list) => [...list, ready]);
    this.notify(tr('button.created_project', { name: project.name }));
    return ready;
  }

  /**
   * Gives a new project a loading screen, unless its template brought one. The game must not
   * start with it, so the project also gets the scene to start with, if it had none.
   * @param {ProjectResponse} project The new project.
   * @returns {Promise<ProjectResponse>} The project, with its start scene. Without a loading screen when it could not be made.
   */
  private async addLoadingScreen(project: ProjectResponse): Promise<ProjectResponse> {
    try {
      const { settings, path } = await this.projectSettings.read(project.id);
      if (settings.loading.scene) return project;
      const scenes = await this.listScenes(project);
      const start = ProjectList.mainScene(project, scenes) ?? (await this.createScene(project, tr('status.default_scene_name'), []));
      const saved = await firstValueFrom(this.projectsApi.updateProject(project.id, { settings: { startScene: start.id } }));
      const scene = await this.loadingScreens.create(project.id);
      await this.projectSettings.write(project.id, { ...settings, loading: { ...settings.loading, scene } }, path ?? undefined);
      return { ...project, ...saved };
    } catch (err) {
      console.error('The new project did not get a loading screen.', err);
      return project;
    }
  }

  /**
   * Updates an existing project with provided changes.
   * @param {ProjectResponse} project The project object to update.
   * @param {UpdateProjectRequest} changes An object containing the fields to change.
   * @returns {Promise<boolean>} True if the update was successful, false otherwise.
   */
  async update(project: ProjectResponse, changes: UpdateProjectRequest): Promise<boolean> {
    try {
      const saved = await firstValueFrom(
        this.projectsApi.updateProject(project.id, { ...changes, name: changes.name?.trim() }),
      );
      this.replace(saved);
      return true;
    } catch (err) {
      this.fail(err, tr('error.save_failed', { name: project.name }));
      return false;
    }
  }

  /**
   * Changes the archived status of a project.
   * @param {ProjectResponse} project The project to modify.
   * @param {boolean} archived True to archive, false to unarchive.
   * @returns {Promise<void>} A promise that resolves when the status change is complete.
   */
  async setArchived(project: ProjectResponse, archived: boolean): Promise<void> {
    if (await this.update(project, { status: archived ? 'archived' : 'active' })) {
      this.notify(archived ? tr('status.project_archived', { name: project.name }) : tr('status.project_unarchived', { name: project.name }));
      // Nothing archived left: the filter's button is gone, so is the filter.
      if (!this.archivedCount()) this.showArchived.set(false);
    }
  }

  /**
   * Sets the scene that should be opened when the project is launched.
   * @param {ProjectResponse} project The project whose start scene is being set.
   * @param {string | null} sceneId The ID of the scene to set as the start scene, or null to clear it.
   * @param {string} [sceneName] Optional name to display in the notification.
   * @returns {Promise<void>} A promise that resolves when the scene setting is complete.
   */
  async setStartScene(project: ProjectResponse, sceneId: string | null, sceneName?: string): Promise<void> {
    if (await this.update(project, { settings: { startScene: sceneId } })) {
      this.notify(sceneId ? tr('status.scene_start_set', { value1: sceneName ?? 'The scene' }) : tr('status.no_start_scene'));
    }
  }

  /**
   * Refreshes a single project by fetching its latest data from the API.
   * @param {ProjectResponse} project The project to refresh.
   * @returns {Promise<void>} A promise that resolves when the refresh attempt is complete.
   */
  async refresh(project: ProjectResponse): Promise<void> {
    try {
      this.replace(await firstValueFrom(this.projectsApi.getProjectById(project.id)));
    } catch (err) {
      console.warn('Could not refresh the project', err);
    }
  }

  /**
   * Replaces an existing project in the local state with a newly saved version.
   * @param {ProjectResponse} saved The project object returned from the API save operation.
   * @private
   */
  private replace(saved: ProjectResponse): void {
    this.projects.update((list) => list.map((p) => (p.id === saved.id ? { ...p, ...saved } : p)));
  }

  /**
   * Permanently deletes a project and all associated files from the system.
   * @param {ProjectResponse} project The project to delete.
   * @returns {Promise<boolean>} True if deletion was successful, false otherwise.
   */
  async remove(project: ProjectResponse): Promise<boolean> {
    try {
      await firstValueFrom(this.projectsApi.deleteProject(project.id));
      this.projects.update((list) => list.filter((p) => p.id !== project.id));
      this.notify(tr('status.project_deleted', { name: project.name }));
      return true;
    } catch (err) {
      this.fail(err, tr('error.delete_failed', { name: project.name }));
      return false;
    }
  }

  /**
   * Creates a duplicate of a project, generating a unique name if necessary.
   * @param {ProjectResponse} project The project to duplicate.
   * @returns {Promise<ProjectResponse | null>} A promise that resolves with the new copy, or null if duplication fails.
   */
  async duplicate(project: ProjectResponse): Promise<ProjectResponse | null> {
    const name = ProjectNames.freeCopy(`${project.name} copy`, this.projects().map((p) => p.name)).slice(0, 100);
    this.loadingOverlay.show(tr('status.duplicating', { name: project.name }));
    try {
      const copy = await firstValueFrom(this.projectsApi.duplicateProject(project.id, name));
      this.projects.update((list) => [...list, copy]);
      this.notify(tr('status.project_created_duplicate', { name: copy.name }));
      return copy;
    } catch (err) {
      this.fail(err, tr('error.duplicate_failed', { name: project.name }));
      return null;
    } finally {
      this.loadingOverlay.hide();
    }
  }

  /**
   * Exports the entire project as a ZIP file and triggers a download in the browser.
   * @param {ProjectResponse} project The project to export.
   * @returns {Promise<void>} A promise that resolves when the export process is complete.
   */
  async exportZip(project: ProjectResponse): Promise<void> {
    this.loadingOverlay.show(tr('status.packing', { name: project.name }));
    try {
      const blob = await firstValueFrom(this.projectsApi.exportProject(project.id));
      this.downloads.save(blob, `${project.slug || 'project'}.omega.zip`);
      this.notify(tr('status.project_exported', { name: project.name }));
    } catch (err) {
      this.fail(err, tr('error.export_failed', { name: project.name }));
    } finally {
      this.loadingOverlay.hide();
    }
  }

  /**
   * Imports a project from a local ZIP file.
   * @param {File} file The ZIP file selected by the user.
   * @returns {Promise<void>} A promise that resolves when the import process is complete.
   */
  async importZip(file: File): Promise<void> {
    if (!/\.zip$/i.test(file.name)) {
      this.notify(tr('error.import_zip_format_error'), 'error');
      return;
    }
    this.loadingOverlay.show(tr('status.importing', { name: file.name }));
    try {
      const imported = await firstValueFrom(this.projectsApi.importProject(file));
      const name = ProjectNames.freeCopy(imported.name, this.projects().map((p) => p.name));
      let project = imported;
      if (name !== imported.name) {
        project = await firstValueFrom(this.projectsApi.updateProject(imported.id, { name })).catch(() => imported);
      }
      this.projects.update((list) => [...list, project]);
      this.notify(tr('status.project_imported', { name: project.name }));
      this.openProjectPage(project);
    } catch (err) {
      this.fail(err, tr('error.import_failed', { name: file.name }));
    } finally {
      this.loadingOverlay.hide();
    }
  }

  // ------------------------------------------------------------ opening

  /**
   * Navigates the router to the main home page view for a specific project.
   * @param {ProjectResponse} project The project to open.
   */
  openProjectPage(project: ProjectResponse): void {
    this.router.navigate(['/home', project.id]);
  }

  /**
   * Navigates the router to the code editor view for a specific project.
   * @param {ProjectResponse} project The project to open.
   */
  openCodeEditor(project: ProjectResponse): void {
    this.router.navigate(['/code', project.id]);
  }

  /**
   * Navigates the router to the editor view for a specific scene within a project.
   * @param {ProjectResponse} project The project containing the scene.
   * @param {string} sceneId The ID of the scene to open.
   */
  openScene(project: ProjectResponse, sceneId: string): void {
    this.router.navigate(['/editor', project.id, sceneId]);
  }

  /**
   * Opens the editor for a project, determining the scene to load based on history,
   * start scene settings, or defaulting to a new scene.
   * @param {ProjectResponse} project The project to open in the editor.
   * @returns {Promise<void>} A promise that resolves when the navigation is complete.
   */
  async openInEditor(project: ProjectResponse): Promise<void> {
    try {
      const scenes = await this.listScenes(project);
      const scene = ProjectList.sceneToOpen(project, scenes) ?? (await this.createScene(project, tr('status.default_scene_name'), []));
      this.openScene(project, scene.id);
    } catch (err) {
      this.fail(err, tr('error.open_failed', { name: project.name }));
    }
  }

  /**
   * Plays a project: opens its main scene in the editor, with the game running and only the viewport on the screen.
   * @param {ProjectResponse} project The project to play.
   * @returns {Promise<void>} A promise that resolves when the navigation is asked for.
   */
  async play(project: ProjectResponse): Promise<void> {
    try {
      const [scenes, { settings }] = await Promise.all([this.listScenes(project), this.projectSettings.read(project.id)]);
      const screen = LoadingSettingsData.id(settings.loading.scene);
      const scene = ProjectList.mainScene(project, scenes.filter((s) => s.id.toLowerCase() !== screen));
      // Nothing to play yet: the editor, with a first scene.
      if (!scene) return await this.openInEditor(project);
      this.router.navigate(['/editor', project.id, scene.id], { state: PlayOnOpen.STATE });
    } catch (err) {
      this.fail(err, tr('error.open_failed', { name: project.name }));
    }
  }

  // ------------------------------------------------------------ scenes

  /**
   * Lists all scenes associated with a given project.
   * @param {ProjectResponse} project The project whose scenes are to be listed.
   * @returns {Promise<AssetResponse[]>} A promise resolving to an array of scene assets.
   */
  async listScenes(project: ProjectResponse): Promise<AssetResponse[]> {
    const index = await firstValueFrom(this.assets.listAssets(project.id, EngineAssetType.Scene));
    return index.assets.filter((a) => a.assetType === EngineAssetType.Scene);
  }

  /**
   * Creates a new, empty scene file within the project's scenes folder.
   * @param {ProjectResponse} project The project where the scene will be created.
   * @param {string} name The desired name for the new scene.
   * @param {AssetResponse[]} existing An array of existing scenes to check for name conflicts.
   * @returns {Promise<AssetResponse>} A promise resolving to the newly created scene asset.
   */
  async createScene(project: ProjectResponse, name: string, existing: AssetResponse[]): Promise<AssetResponse> {
    const base = ProjectNames.sceneDisplay(ProjectNames.sceneFile(name));
    const free = ProjectNames.freeCopy(base, existing.filter((s) => HomeService.folderOf(s.virtualPath) === SCENES_FOLDER).map((s) => ProjectNames.sceneDisplay(s.filename)));
    const file = ProjectNames.sceneFile(free);
    const settings = await this.projectSettings.read(project.id).then((r) => r.settings, () => undefined);
    const blob = new File([JSON.stringify(DefaultScene.file(free, settings))], file, { type: 'application/json' });
    return firstValueFrom(this.assets.uploadAsset(project.id, blob, `${SCENES_FOLDER}/${file}`, EngineAssetType.Scene, 'rename'));
  }

  /**
   * Renames an existing scene asset within its folder.
   * @param {ProjectResponse} project The project containing the scene.
   * @param {AssetResponse} scene The scene asset to rename.
   * @param {string} name The new name for the scene.
   * @returns {Promise<AssetResponse>} A promise resolving to the updated scene asset.
   * @throws {Error} Throws with the API's message if renaming fails.
   */
  async renameScene(project: ProjectResponse, scene: AssetResponse, name: string): Promise<AssetResponse> {
    const folder = HomeService.folderOf(scene.virtualPath);
    return firstValueFrom(
      this.assets.updateAsset(project.id, scene.id, { virtualPath: `${folder}/${ProjectNames.sceneFile(name)}`, onConflict: 'fail' }),
    );
  }

  /**
   * Creates a duplicate of an existing scene, ensuring a unique name.
   * @param {ProjectResponse} project The project containing the scene.
   * @param {AssetResponse} scene The scene asset to duplicate.
   * @param {AssetResponse[]} all All assets in the project to check for name conflicts.
   * @returns {Promise<AssetResponse>} A promise resolving to the newly created duplicate scene.
   */
  async duplicateScene(project: ProjectResponse, scene: AssetResponse, all: AssetResponse[]): Promise<AssetResponse> {
    const folder = HomeService.folderOf(scene.virtualPath);
    const taken = all.filter((s) => HomeService.folderOf(s.virtualPath) === folder).map((s) => ProjectNames.sceneDisplay(s.filename));
    const name = ProjectNames.sceneFile(ProjectNames.freeCopy(ProjectNames.sceneDisplay(scene.filename), taken));
    const blob = await firstValueFrom(this.assets.getRawAssetContent(project.id, scene.id));
    return firstValueFrom(
      this.assets.uploadAsset(project.id, new File([blob], name, { type: 'application/json' }), `${folder}/${name}`, EngineAssetType.Scene, 'rename'),
    );
  }

  /**
   * Moves a scene asset to the project's trash bin.
   * @param {ProjectResponse} project The project containing the scene.
   * @param {AssetResponse} scene The scene asset to trash.
   * @returns {Promise<void>} A promise that resolves when the asset is deleted from the active list.
   */
  async trashScene(project: ProjectResponse, scene: AssetResponse): Promise<void> {
    await firstValueFrom(this.assets.deleteAsset(project.id, scene.id));
  }

  // ------------------------------------------------------------ feedback

  /**
   * Displays a temporary notification to the user.
   * @param {string} text The message to display.
   * @param {HomeNotice['type']} [type='info'] The type of notification ('info' or 'error').
   */
  notify(text: string, type: HomeNotice['type'] = 'info'): void {
    this.notice.set({ text, type });
    if (this.noticeTimer) clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => this.notice.set(null), type === 'error' ? 7000 : 3500);
  }

  /**
   * Handles an error by logging it and displaying a user-friendly notification.
   * @param {unknown} err The error object caught.
   * @param {string} fallback A localized string to use as the base for the error message.
   */
  fail(err: unknown, fallback: string): void {
    console.error(fallback, err);
    this.notify(ErrorText.of(err, fallback), 'error');
  }

  /**
   * Saves the current sorting and view preferences to localStorage.
   * @private
   */
  private savePrefs(): void {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ sort: this.sort(), view: this.view() }));
    } catch {
      /* not remembered */
    }
  }

  /**
   * @description Reads the stored user preferences from localStorage.
   * @returns {HomePrefs} The parsed preferences, or an empty object if reading fails.
   */
  private static readPrefs(): HomePrefs {
    try {
      return JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}');
    } catch {
      return {};
    }
  }

  /**
   * @description Extracts the directory path from a given file path.
   * @param {string} path The full path of the file or directory.
   * @returns {string} The parent directory path, or an empty string if no directory is found.
   */
  private static folderOf(path: string): string {
    const i = path.lastIndexOf('/');
    return i > 0 ? path.slice(0, i) : '';
  }
}