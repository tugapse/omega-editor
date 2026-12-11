import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AssetResponse, ProjectResponse } from '../../../api/models/omega-api.models';
import { ConfirmationService } from '../../../services/confirmation.service';
import { errorMessage } from '@editor/components/asset-explorer/assets-explorer.service';
import { HomeService } from '../home.service';
import { formatBytes } from '@editor/components/asset-explorer/asset-paths';
import { isArchived, projectNameError, relativeTime, sceneDisplayName, sceneNameError } from '../home-utils';
import { HomeMenu, HomeMenuItem } from '../project-dialogs/home-menu';
import { ProjectThumb } from '../project-thumb';
import { Picture } from '../picture';
import { AssetService } from '../../../api/services/asset.service';
import { Observable } from 'rxjs';
import { scoped } from '../../../../i18n/i18n';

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

  readonly project = input.required<ProjectResponse>();

  readonly scenes = signal<AssetResponse[]>([]);
  readonly scenesLoading = signal(false);
  readonly scenesError = signal<string | null>(null);

  readonly editingName = signal(false);
  readonly nameText = signal('');
  readonly nameError = computed(() => projectNameError(this.nameText(), this.home.projects(), this.project().id));
  readonly editingDescription = signal(false);
  readonly descriptionText = signal('');

  /** Scene being renamed (id), or 'new' while a new scene is named. */
  readonly sceneEdit = signal<string | null>(null);
  readonly sceneText = signal('');
  readonly sceneError = computed(() => {
    const edit = this.sceneEdit();
    if (!edit) return null;
    const others = this.scenes().filter((s) => s.id !== edit).map((s) => s.filename);
    return sceneNameError(this.sceneText(), others);
  });
  readonly busyScene = signal<string | null>(null);

  readonly menu = signal<{ kind: 'project' | 'scene'; scene?: AssetResponse; x: number; y: number } | null>(null);

  readonly lastSceneId = computed(() => this.project().lastSceneId ?? null);
  readonly startSceneId = computed(() => this.project().settings?.startScene ?? null);
  readonly archived = computed(() => isArchived(this.project()));
  readonly sortedScenes = computed(() => {
    const last = this.lastSceneId();
    return [...this.scenes()].sort(
      (a, b) =>
        Number(b.id === last) - Number(a.id === last) ||
        (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '') ||
        a.filename.localeCompare(b.filename),
    );
  });

  projectMenu(): HomeMenuItem[] {
    return [
      { id: 'rename', label: tr('menu.rename'), icon: 'fa-pen', shortcut: 'F2' },
      { id: 'description', label: tr('menu.edit_description'), icon: 'fa-align-left' },
      { id: 'duplicate', label: tr('menu.duplicate'), icon: 'fa-clone', separated: true },
      { id: 'export', label: tr('menu.export'), icon: 'fa-file-zipper' },
      this.archived()
        ? { id: 'unarchive', label: tr('menu.unarchive'), icon: 'fa-box-open', separated: true }
        : { id: 'archive', label: tr('menu.archive'), icon: 'fa-box-archive', separated: true },
      { id: 'delete', label: tr('menu.delete_project'), icon: 'fa-trash', danger: true, separated: true },
    ];
  }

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

  readonly formatBytes = formatBytes;

  readonly relativeTime = relativeTime;
  readonly sceneDisplayName = sceneDisplayName;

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

  sceneFetch(sceneId: string): () => Observable<Blob> {
    let f = this.fetchers.get(sceneId);
    if (!f) {
      f = () => this.assets.getThumbnail(this.project().id, sceneId);
      this.fetchers.set(sceneId, f);
    }
    return f;
  }

  async loadScenes(): Promise<void> {
    this.scenesLoading.set(true);
    this.scenesError.set(null);
    try {
      this.scenes.set(await this.home.listScenes(this.project()));
    } catch (err) {
      console.error('Failed to load scenes', err);
      this.scenesError.set(errorMessage(err, tr('status.scenes_load_failed')));
    } finally {
      this.scenesLoading.set(false);
    }
  }

  // ------------------------------------------------------------ project

  startEditName(): void {
    this.nameText.set(this.project().name);
    this.editingName.set(true);
    setTimeout(() => {
      const el = document.querySelector<HTMLInputElement>('.title-input');
      el?.focus();
      el?.select();
    });
  }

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

  startEditDescription(): void {
    this.descriptionText.set(this.project().description ?? '');
    this.editingDescription.set(true);
    setTimeout(() => document.querySelector<HTMLTextAreaElement>('.description-input')?.focus());
  }

  async commitDescription(): Promise<void> {
    if (!this.editingDescription()) return;
    this.editingDescription.set(false);
    const description = this.descriptionText().trim();
    if (description === (this.project().description ?? '')) return;
    if (await this.home.update(this.project(), { description })) this.home.notify(tr('status.description_saved'));
  }

  onDescriptionKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') this.editingDescription.set(false);
    else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) this.commitDescription();
  }

  /** The copy opens, so it can be renamed right away. */
  private async duplicateProject(): Promise<void> {
    const copy = await this.home.duplicate(this.project());
    if (copy) this.home.openProjectPage(copy);
  }

  // ------------------------------------------------------------ menus

  openProjectMenu(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const r = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.menu.set({ kind: 'project', x: r.right - 190, y: r.bottom + 4 });
  }

  openSceneMenu(scene: AssetResponse, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.menu.set({ kind: 'scene', scene, x: event.clientX, y: event.clientY });
  }

  onMenuPick(id: string): void {
    const m = this.menu();
    if (!m) return;
    if (m.kind === 'project') {
      if (id === 'rename') this.startEditName();
      else if (id === 'description') this.startEditDescription();
      else if (id === 'duplicate') this.duplicateProject();
      else if (id === 'export') this.home.exportZip(this.project());
      else if (id === 'archive') this.home.setArchived(this.project(), true);
      else if (id === 'unarchive') this.home.setArchived(this.project(), false);
      else if (id === 'delete') this.home.dialog.set({ kind: 'delete', project: this.project() });
      return;
    }
    if (m.scene) this.sceneAction(id, m.scene);
  }

  sceneAction(id: string, scene: AssetResponse): void {
    if (id === 'open') this.home.openScene(this.project(), scene.id);
    else if (id === 'start') this.home.setStartScene(this.project(), scene.id, sceneDisplayName(scene.filename));
    else if (id === 'clear-start') this.home.setStartScene(this.project(), null);
    else if (id === 'rename') this.startRenameScene(scene);
    else if (id === 'duplicate') this.duplicateScene(scene);
    else if (id === 'trash') this.trashScene(scene);
  }

  onSceneKey(scene: AssetResponse, event: KeyboardEvent): void {
    if (this.sceneEdit()) return;
    if (event.key === 'Enter') this.home.openScene(this.project(), scene.id);
    else if (event.key === 'F2') {
      event.preventDefault();
      this.startRenameScene(scene);
    } else if (event.key === 'Delete') this.trashScene(scene);
  }

  // ------------------------------------------------------------ scenes

  startNewScene(): void {
    this.sceneText.set(tr('status.new_scene'));
    this.sceneEdit.set('new');
    this.focusSceneInput();
  }

  startRenameScene(scene: AssetResponse): void {
    this.sceneText.set(sceneDisplayName(scene.filename));
    this.sceneEdit.set(scene.id);
    this.focusSceneInput();
  }

  private focusSceneInput(): void {
    setTimeout(() => {
      const el = document.querySelector<HTMLInputElement>('.scene-input');
      el?.focus();
      el?.select();
    });
  }

  cancelSceneEdit(): void {
    this.sceneEdit.set(null);
  }

  async commitSceneEdit(): Promise<void> {
    const edit = this.sceneEdit();
    if (!edit || this.busyScene()) return;
    const scene = this.scenes().find((s) => s.id === edit);
    if (scene && this.sceneText().trim() === sceneDisplayName(scene.filename)) {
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
        this.home.notify(tr('status.scene_created', { created: sceneDisplayName(created.filename) }));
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

  async duplicateScene(scene: AssetResponse): Promise<void> {
    this.busyScene.set(scene.id);
    try {
      const copy = await this.home.duplicateScene(this.project(), scene, this.scenes());
      this.scenes.update((list) => [...list, copy]);
      this.home.notify(tr('status.scene_duplicated', { copy: sceneDisplayName(copy.filename) }));
      this.home.refresh(this.project());
    } catch (err) {
      this.home.fail(err, tr('error.scene_duplicate_failed', { scene: sceneDisplayName(scene.filename) }));
    } finally {
      this.busyScene.set(null);
    }
  }

  async trashScene(scene: AssetResponse): Promise<void> {
    const name = sceneDisplayName(scene.filename);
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
