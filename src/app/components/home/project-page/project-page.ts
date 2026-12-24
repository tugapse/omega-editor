import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AssetResponse, ProjectResponse } from '../../../api/models/omega-api.models';
import { ConfirmationService } from '../../../services/confirmation.service';
import { HomeService } from '../home.service';
import { HomeMenu, HomeMenuItem } from '../project-dialogs/home-menu';
import { ProjectThumb } from '../project-thumb';
import { Picture } from '../picture';
import { AssetService } from '../../../api/services/asset.service';
import { Observable } from 'rxjs';
import { scoped } from '../../../../i18n/i18n';
import { ProjectNames } from '../project-names';
import { ProjectCard } from '../project-card';
import { ProjectList } from '../project-list';
import { ErrorText } from 'src/shared/error-text';
import { AssetFormat } from '@editor/assets/explorer/asset-format';

const tr = scoped('app.home.project_page');

/** One project: name and description edited in place, its scenes, info, delete. */
@Component({
  selector: 'app-project-page',
  imports: [FormsModule, DatePipe, RouterLink, HomeMenu, ProjectThumb, Picture],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-page.html',
  styleUrl: './project-page.scss',
})
export class ProjectPage {
  protected readonly tr = tr;

  readonly home = inject(HomeService);
  private confirmation = inject(ConfirmationService);
  private assets = inject(AssetService);
  /** One loader per scene, so the picture component sees the same function each time. */
  private fetchers = new Map<string, () => Observable<Blob>>();

  /** The project data being displayed and managed on this page. */
  readonly project = input.required<ProjectResponse>();

  /** Signals holding the list of scenes associated with the project. */
  readonly scenes = signal<AssetResponse[]>([]);
  /** Signal indicating if scene data is currently being loaded. */
  readonly scenesLoading = signal(false);
  /** Signal holding any error message encountered while loading scenes. */
  readonly scenesError = signal<string | null>(null);

  /** State for editing the project name. */
  readonly editingName = signal(false);
  /** The current text input value for the project name. */
  readonly nameText = signal('');
  /** Computed validation error for the project name. */
  readonly nameError = computed(() => ProjectNames.projectError(this.nameText(), this.home.projects(), this.project().id));
  /** State for editing the project description. */
  readonly editingDescription = signal(false);
  /** The current text input value for the project description. */
  readonly descriptionText = signal('');

  /** Scene being renamed (id), or 'new' while a new scene is named. */
  readonly sceneEdit = signal<string | null>(null);
  /** The current text input value for scene renaming/creation. */
  readonly sceneText = signal('');
  /** Computed validation error for the scene name. */
  readonly sceneError = computed(() => {
    const edit = this.sceneEdit();
    if (!edit) return null;
    const others = this.scenes().filter((s) => s.id !== edit).map((s) => s.filename);
    return ProjectNames.sceneError(this.sceneText(), others);
  });
  /** Signal tracking which scene is currently undergoing a busy operation (e.g., renaming). */
  readonly busyScene = signal<string | null>(null);

  /** Menu state, holding the kind of menu ('project' or 'scene'), associated data, and screen position. */
  readonly menu = signal<{ kind: 'project' | 'scene'; scene?: AssetResponse; x: number; y: number } | null>(null);

  /** Computed value for the ID of the last scene in the project. */
  readonly lastSceneId = computed(() => this.project().lastSceneId ?? null);
  /** Computed value for the ID of the starting scene in the project settings. */
  readonly startSceneId = computed(() => this.project().settings?.startScene ?? null);
  /** Computed value indicating if the project is archived. */
  readonly archived = computed(() => ProjectList.isArchived(this.project()));
  /** Computed list of scenes, sorted by last scene status, then by updated date, then by filename. */
  readonly sortedScenes = computed(() => {
    const last = this.lastSceneId();
    return [...this.scenes()].sort(
      (a, b) =>
        Number(b.id === last) - Number(a.id === last) ||
        (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '') ||
        a.filename.localeCompare(b.filename),
    );
  });

  /**
   * Generates the menu items available for the entire project.
   * @returns {HomeMenuItem[]} An array of project menu items.
   */
  projectMenu(): HomeMenuItem[] {
    return [
      { id: 'rename', label: tr('menu.rename'), icon: 'fa-pen', shortcut: 'F2' },
      { id: 'description', label: tr('menu.edit_description'), icon: 'fa-align-left' },
      { id: 'duplicate', label: tr('menu.duplicate'), icon: 'fa-clone', separated: true },
      { id: 'settings', label: tr('menu.settings'), icon: 'fa-sliders' },
      { id: 'build', label: tr('menu.build'), icon: 'fa-rocket' },
      { id: 'export', label: tr('menu.export'), icon: 'fa-file-zipper' },
      this.archived()
        ? { id: 'unarchive', label: tr('menu.unarchive'), icon: 'fa-box-open', separated: true }
        : { id: 'archive', label: tr('menu.archive'), icon: 'fa-box-archive', separated: true },
      { id: 'delete', label: tr('menu.delete_project'), icon: 'fa-trash', danger: true, separated: true },
    ];
  }

  /**
   * Generates the menu items available for a specific scene.
   * @param {AssetResponse} scene The scene object for which the menu is being generated.
   * @returns {HomeMenuItem[]} An array of scene menu items.
   */
  sceneMenu(scene: AssetResponse): HomeMenuItem[] {
    const isStart = scene.id === this.startSceneId();
    return [
      { id: 'open', label: tr('menu.open_in_editor'), icon: 'fa-cube' },
      isStart
        ? { id: 'clear-start', label: tr('menu.not_the_start_scene'), icon: 'fa-flag', separated: true }
        : { id: 'start', label: tr('menu.set_as_start_scene'), icon: 'fa-flag-checkered', separated: true },
      { id: 'rename', label: tr('menu.rename'), icon: 'fa-pen', separated: true, shortcut: 'F2' },
      { id: 'duplicate', label: tr('menu.duplicate'), icon: 'fa-clone' },
      { id: 'trash', label: tr('menu.move_to_trash'), icon: 'fa-trash', danger: true, separated: true, shortcut: 'Del' },
    ];
  }

  readonly formatBytes = AssetFormat.bytes;

  readonly relativeTime = ProjectCard.relativeTime;
  readonly sceneDisplayName = ProjectNames.sceneDisplay;

  private loadedFor: string | null = null;

  constructor() {
    // A different project (the route changed): its scenes.
    effect(() => {
      const id = this.project().id;
      untracked(() => {
        if (id === this.loadedFor) return;
        this.loadedFor = id;
        this.editingName.set(false);
        this.editingDescription.set(false);
        this.sceneEdit.set(null);
        this.loadScenes();
      });
    });
  }

  /**
   * Retrieves or creates a function that fetches the thumbnail Blob for a given scene ID.
   * @param {string} sceneId The ID of the scene to fetch.
   * @returns {() => Observable<Blob>} A function that returns an Observable of the Blob.
   */
  sceneFetch(sceneId: string): () => Observable<Blob> {
    let f = this.fetchers.get(sceneId);
    if (!f) {
      f = () => this.assets.getThumbnail(this.project().id, sceneId);
      this.fetchers.set(sceneId, f);
    }
    return f;
  }

  /**
   * Loads all scenes associated with the current project from the HomeService.
   * Handles loading state and errors.
   * @returns {Promise<void>} A promise that resolves when loading is complete.
   */
  async loadScenes(): Promise<void> {
    this.scenesLoading.set(true);
    this.scenesError.set(null);
    try {
      this.scenes.set(await this.home.listScenes(this.project()));
    } catch (err) {
      console.error('Failed to load scenes', err);
      this.scenesError.set(ErrorText.of(err, tr('status.scenes_load_failed')));
    } finally {
      this.scenesLoading.set(false);
    }
  }

  // ------------------------------------------------------------ project

  /**
   * Initiates inline editing for the project name.
   */
  startEditName(): void {
    this.nameText.set(this.project().name);
    this.editingName.set(true);
    setTimeout(() => {
      const el = document.querySelector<HTMLInputElement>('.title-input');
      el?.focus();
      el?.select();
    });
  }

  /**
   * Commits the changes made to the project name.
   * Checks for validity before updating the backend.
   * @returns {Promise<void>} A promise that resolves after attempting to update the name.
   */
  async commitName(): Promise<void> {
    if (!this.editingName()) return;
    const name = this.nameText().trim();
    if (name === this.project().name) {
      this.editingName.set(false);
      return;
    }
    if (this.nameError()) {
      this.home.notify(this.nameError()!, 'error');
      return;
    }
    this.editingName.set(false);
    if (await this.home.update(this.project(), { name })) this.home.notify(tr('status.project_renamed', { name: name }));
  }

  /**
   * Initiates inline editing for the project description.
   */
  startEditDescription(): void {
    this.descriptionText.set(this.project().description ?? '');
    this.editingDescription.set(true);
    setTimeout(() => document.querySelector<HTMLTextAreaElement>('.description-input')?.focus());
  }

  /**
   * Commits the changes made to the project description.
   * @returns {Promise<void>} A promise that resolves after attempting to update the description.
   */
  async commitDescription(): Promise<void> {
    if (!this.editingDescription()) return;
    this.editingDescription.set(false);
    const description = this.descriptionText().trim();
    if (description === (this.project().description ?? '')) return;
    if (await this.home.update(this.project(), { description })) this.home.notify(tr('status.description_saved'));
  }

  /**
   * Handles keyboard events while editing the description, allowing for saving (Ctrl+Enter) or canceling (Escape).
   * @param {KeyboardEvent} event The keyboard event object.
   */
  onDescriptionKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') this.editingDescription.set(false);
    else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) this.commitDescription();
  }

  /**
   * Duplicates the current project and navigates to the new copy.
   * @returns {Promise<void>} A promise that resolves when the copy is created and navigation is initiated.
   */
  private async duplicateProject(): Promise<void> {
    const copy = await this.home.duplicate(this.project());
    if (copy) this.home.openProjectPage(copy);
  }

  // ------------------------------------------------------------ menus

  /** Opens the dialog that exports the project as a game. */
  openBuild(): void {
    this.home.dialog.set({ kind: 'build', project: this.project() });
  }

  openSettings(): void {
    this.home.dialog.set({ kind: 'settings', project: this.project() });
  }

  /**
   * Opens the project context menu at the cursor's position relative to the element.
   * @param {MouseEvent} event The mouse event that triggered the menu opening.
   */
  openProjectMenu(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const r = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.menu.set({ kind: 'project', x: r.right - 190, y: r.bottom + 4 });
  }

  /**
   * Opens the scene context menu at the cursor's position.
   * @param {AssetResponse} scene The scene object associated with the menu.
   * @param {MouseEvent} event The mouse event that triggered the menu opening.
   */
  openSceneMenu(scene: AssetResponse, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.menu.set({ kind: 'scene', scene, x: event.clientX, y: event.clientY });
  }

  /**
   * Executes the action selected from any open context menu.
   * @param {string} id The ID of the action selected (e.g., 'rename', 'delete').
   */
  onMenuPick(id: string): void {
    const m = this.menu();
    if (!m) return;
    if (m.kind === 'project') {
      if (id === 'rename') this.startEditName();
      else if (id === 'description') this.startEditDescription();
      else if (id === 'duplicate') this.duplicateProject();
      else if (id === 'settings') this.openSettings();
      else if (id === 'build') this.openBuild();
      else if (id === 'export') this.home.exportZip(this.project());
      else if (id === 'archive') this.home.setArchived(this.project(), true);
      else if (id === 'unarchive') this.home.setArchived(this.project(), false);
      else if (id === 'delete') this.home.dialog.set({ kind: 'delete', project: this.project() });
      return;
    }
    if (m.scene) this.sceneAction(id, m.scene);
  }

  /**
   * Executes a specific action on a selected scene.
   * @param {string} id The ID of the action to perform.
   * @param {AssetResponse} scene The scene object to act upon.
   */
  sceneAction(id: string, scene: AssetResponse): void {
    if (id === 'open') this.home.openScene(this.project(), scene.id);
    else if (id === 'start') this.home.setStartScene(this.project(), scene.id, ProjectNames.sceneDisplay(scene.filename));
    else if (id === 'clear-start') this.home.setStartScene(this.project(), null);
    else if (id === 'rename') this.startRenameScene(scene);
    else if (id === 'duplicate') this.duplicateScene(scene);
    else if (id === 'trash') this.trashScene(scene);
  }

  /**
   * Handles keyboard events for a specific scene, allowing for opening, renaming, or deleting.
   * @param {AssetResponse} scene The scene object associated with the key event.
   * @param {KeyboardEvent} event The keyboard event object.
   */
  onSceneKey(scene: AssetResponse, event: KeyboardEvent): void {
    if (this.sceneEdit()) return;
    if (event.key === 'Enter') this.home.openScene(this.project(), scene.id);
    else if (event.key === 'F2') {
      event.preventDefault();
      this.startRenameScene(scene);
    } else if (event.key === 'Delete') this.trashScene(scene);
  }

  // ------------------------------------------------------------ scenes

  /**
   * Initiates the process of creating a new scene.
   */
  startNewScene(): void {
    this.sceneText.set(tr('status.new_scene'));
    this.sceneEdit.set('new');
    this.focusSceneInput();
  }

  /**
   * Initiates the process of renaming an existing scene.
   * @param {AssetResponse} scene The scene to be renamed.
   */
  startRenameScene(scene: AssetResponse): void {
    this.sceneText.set(ProjectNames.sceneDisplay(scene.filename));
    this.sceneEdit.set(scene.id);
    this.focusSceneInput();
  }

  /**
   * Focuses the input element used for scene naming/renaming.
   */
  private focusSceneInput(): void {
    setTimeout(() => {
      const el = document.querySelector<HTMLInputElement>('.scene-input');
      el?.focus();
      el?.select();
    });
  }

  /**
   * Cancels any active scene editing session (renaming or new creation).
   */
  cancelSceneEdit(): void {
    this.sceneEdit.set(null);
  }

  /**
   * Commits the changes made to a scene (either creating a new one or renaming an existing one).
   * @returns {Promise<void>} A promise that resolves after the scene operation is complete.
   */
  async commitSceneEdit(): Promise<void> {
    const edit = this.sceneEdit();
    if (!edit || this.busyScene()) return;
    const scene = this.scenes().find((s) => s.id === edit);
    if (scene && this.sceneText().trim() === ProjectNames.sceneDisplay(scene.filename)) {
      this.sceneEdit.set(null);
      return;
    }
    if (this.sceneError()) {
      this.home.notify(this.sceneError()!, 'error');
      return;
    }
    this.busyScene.set(edit);
    try {
      if (edit === 'new') {
        const created = await this.home.createScene(this.project(), this.sceneText(), this.scenes());
        this.scenes.update((list) => [...list, created]);
        this.home.notify(tr('status.scene_created', { created: ProjectNames.sceneDisplay(created.filename) }));
        this.home.refresh(this.project());
      } else if (scene) {
        const renamed = await this.home.renameScene(this.project(), scene, this.sceneText());
        this.scenes.update((list) => list.map((s) => (s.id === renamed.id ? renamed : s)));
        this.home.refresh(this.project());
      }
      this.sceneEdit.set(null);
    } catch (err) {
      this.home.fail(err, edit === 'new' ? tr('error.scene_creation_failed') : tr('error.scene_rename_failed'));
    } finally {
      this.busyScene.set(null);
    }
  }

  /**
   * Duplicates a specified scene, adding the copy to the project's scene list.
   * @param {AssetResponse} scene The scene to duplicate.
   * @returns {Promise<void>} A promise that resolves after duplication and refresh.
   */
  async duplicateScene(scene: AssetResponse): Promise<void> {
    this.busyScene.set(scene.id);
    try {
      const copy = await this.home.duplicateScene(this.project(), scene, this.scenes());
      this.scenes.update((list) => [...list, copy]);
      this.home.notify(tr('status.scene_duplicated', { copy: ProjectNames.sceneDisplay(copy.filename) }));
      this.home.refresh(this.project());
    } catch (err) {
      this.home.fail(err, tr('error.scene_duplicate_failed', { scene: ProjectNames.sceneDisplay(scene.filename) }));
    } finally {
      this.busyScene.set(null);
    }
  }

  /**
   * Moves a specified scene to the trash bin after user confirmation.
   * @param {AssetResponse} scene The scene to trash.
   * @returns {Promise<void>} A promise that resolves after the scene is trashed and the UI is refreshed.
   */
  async trashScene(scene: AssetResponse): Promise<void> {
    const name = ProjectNames.sceneDisplay(scene.filename);
    const ok = await firstValueFrom(
      this.confirmation.confirm({
        title: tr('question.move_to_trash', { name: name }),
        message: tr('info.trash_restore_hint'),
        confirmText: tr('menu.move_to_trash'),
      }),
    ).catch(() => false);
    if (!ok) return;
    this.busyScene.set(scene.id);
    try {
      await this.home.trashScene(this.project(), scene);
      this.scenes.update((list) => list.filter((s) => s.id !== scene.id));
      this.home.notify(tr('status.scene_trashed', { name: name }));
      this.home.refresh(this.project());
    } catch (err) {
      this.home.fail(err, tr('error.scene_deletion_failed', { name: name }));
    } finally {
      this.busyScene.set(null);
    }
  }
}