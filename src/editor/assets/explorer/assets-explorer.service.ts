import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { ProjectService } from 'src/app/api/services/project.service';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { AssetResponse } from 'src/app/api/models/omega-api.models';
import { PACKAGES_ROOT, SCRIPTS_DIR, ScriptPaths } from 'src/code-editor/script-paths';
import { EditorStateService } from '@editor/core/editor-state.service';
import { AssetEntry, FileEntry, SortKey, AssetPaths } from './asset-paths';
import { PropCategory } from '@editor/props/prop-types';
import { scoped } from '../../../i18n/i18n';
import { FileDownloadService } from 'src/shared/file-download.service';
import { PropDefaults } from '@editor/props/prop-defaults';
import { PropDocumentFile } from '@editor/props/prop-document-file';
import { ShaderGraphDocumentFile } from '@editor/shader-graph/document/shader-graph-document-file';
import { UserNodeFile } from '@editor/shader-graph/user-nodes/user-node-file';
import { defaultShaderGraph } from '@editor/shader-graph/document/default-graph';
import { VisualScriptDocumentFile } from '@editor/visual-script/document/visual-script-document-file';
import { defaultVisualScript } from '@editor/visual-script/document/default-visual-script';
import { AppUrl } from 'src/app/app-url';
import { ScriptTemplates } from 'src/code-editor/script-templates';
import { ScriptBuildService } from 'src/code-editor/script-build.service';
import { ScriptWindow } from 'src/code-editor/script-window/script-window';
import { WindowService } from '@editor/shell/window/window.service';
import { PropCreatorComponent } from '@editor/props/creator/prop-creator.component';
import { AssetKinds } from './asset-kinds';
import { ErrorText } from '../../../shared/error-text';
import { DefaultScene } from '@editor/scene/default-scene';
import { ProjectSettingsService } from '@editor/project/project-settings.service';
import { AssetTree } from './asset-tree';
import { AssetCompanions } from './asset-companions';

const tr = scoped('editor.asset_explorer.assets_explorer');

/** Defines the possible display modes for the Asset Explorer panel. */
export type ViewMode = 'grid' | 'list';

/** Defines a notification message displayed to the user. */
export interface Notice {
  text: string;
  type: 'info' | 'error';
}

/** Key used for storing Asset Explorer preferences in localStorage. */
const PREFS_KEY = 'omega.assetExplorer';

/**
 * State and actions of the Asset Explorer, shared by the docked panel and the
 * floating window. The explorer components only render it and forward
 * gestures here.
 * @injectable
 */
@Injectable({ providedIn: 'root' })
export class AssetsExplorerService {
  private api = inject(AssetService);
  private projects = inject(ProjectService);
  private editorState = inject(EditorStateService);
  private confirmation = inject(ConfirmationService);
  private downloads = inject(FileDownloadService);
  private scriptBuild = inject(ScriptBuildService);
  private windows = inject(WindowService);
  private projectSettings = inject(ProjectSettingsService);

  // --- data
  /** The ID of the currently loaded project. */
  readonly projectId = signal<string | null>(null);
  /** The name of the current project. */
  readonly projectName = signal(tr('label.project_name'));
  /** The list of all assets (files and folders) in the project. */
  readonly files = signal<FileEntry[]>([]);
  /** A list of explicitly defined folders. */
  readonly explicitFolders = signal<string[]>([]);
  /** The list of assets currently in the trash. */
  readonly trash = signal<FileEntry[]>([]);
  /** Indicates if the asset explorer is currently loading data. */
  readonly loading = signal(false);
  /** Holds any error message encountered during loading. */
  readonly loadError = signal<string | null>(null);

  // --- view state
  /** The path of the folder currently displayed in the explorer. */
  readonly currentFolder = signal('');
  /** A set of keys representing the currently selected assets. */
  readonly selection = signal<ReadonlySet<string>>(new Set());
  /** The key of the last item clicked without Shift, used as the starting point for range selection. */
  readonly anchor = signal<string | null>(null);
  /** A set of paths that are currently expanded in the folder tree view. */
  readonly expanded = signal<ReadonlySet<string>>(new Set(['']));
  /** The text query used for filtering assets. */
  readonly query = signal('');
  /** Whether the trash view is currently active. */
  readonly showTrash = signal(false);
  /** The current view mode ('grid' or 'list'). */
  readonly viewMode = signal<ViewMode>(AssetsExplorerService.readPrefs().view ?? 'grid');
  /** The key used for sorting assets (e.g., 'name', 'date'). */
  readonly sortKey = signal<SortKey>(AssetsExplorerService.readPrefs().sort ?? 'name');
  /** Whether the assets are sorted in descending order. */
  readonly sortDesc = signal<boolean>(AssetsExplorerService.readPrefs().desc ?? false);
  /** The key of the entry currently being renamed inline. */
  readonly renaming = signal<string | null>(null);

  /** The upload dialog was asked for outside the panel; the one on screen opens it. */
  readonly uploadAsked = signal(false);
  /** The current notification message displayed to the user. */
  readonly notice = signal<Notice | null>(null);
  /** A map where keys are asset IDs and values are arrays of FileEntry objects that reference that asset. */
  readonly usages = signal<ReadonlyMap<string, FileEntry[]>>(new Map());

  /** Scripts created from the explorer and not renamed yet: a rename also renames their class. */
  private freshScripts = new Set<string>();
  /** Scripts created from the explorer and not compiled yet: that waits for their name. */
  private unbuiltScripts = new Set<string>();
  /** Timer handle for clearing the notice message. */
  private noticeTimer: ReturnType<typeof setTimeout> | null = null;

  // --- derived
  /** Computes all possible folder paths from the current files and explicit folders. */
  readonly folderPaths = computed(() => AssetTree.folderPaths(this.files(), this.explicitFolders()));
  /** Computes the hierarchical tree structure of the assets. */
  readonly tree = computed(() => AssetTree.build(this.files(), this.explicitFolders(), this.projectName()));
  /** Computes the breadcrumb navigation path based on the current folder. */
  readonly crumbs = computed(() => AssetTree.breadcrumb(this.currentFolder(), this.projectName()));
  /** Determines if the search query is non-empty. */
  readonly searching = computed(() => this.query().trim().length > 0);

  /**
   * Computes the final list of entries displayed in the main area,
   * considering trash view, search results, or the current folder contents.
   * @returns An array of sorted AssetEntry objects.
   */
  readonly entries = computed<AssetEntry[]>(() => {
    const raw = this.showTrash()
      ? this.trash()
      : this.searching()
        ? AssetTree.search(this.query(), this.files(), this.folderPaths())
        : AssetTree.entriesIn(this.currentFolder(), this.files(), this.folderPaths());
    // The engine's files beside the editor's (a graph's .shader.json, a prop's .bin) are not shown.
    const hidden = this.showTrash() ? AssetCompanions.hidden(this.trash()) : this.hiddenCompanions();
    return AssetTree.sort(raw.filter((e) => e.kind !== 'file' || !hidden.has(e.id)), this.sortKey(), this.sortDesc());
  });

  /** Ids of the engine files that go with an editor file beside them. */
  private readonly hiddenCompanions = computed(() => AssetCompanions.hidden(this.files()));

  /** Some files and the engine files that go with them (among `among`, the project's files by default). */
  private withCompanions(files: FileEntry[], among: readonly FileEntry[] = this.files()): FileEntry[] {
    return [...files, ...AssetCompanions.of(files, among).filter((c) => !files.some((f) => f.id === c.id))];
  }

  /**
   * Computes the subset of entries that match the currently selected keys.
   * @returns An array of selected AssetEntry objects.
   */
  readonly selectedEntries = computed(() => {
    const keys = this.selection();
    return this.entries().filter((e) => keys.has(AssetTree.key(e)));
  });

  constructor() {
    // Effect to synchronize project ID from EditorStateService.
    effect(() => {
      const id = this.editorState.activeProject()?.id ?? null;
      untracked(() => this.setProject(id));
    });
    // Effect to persist view preferences to localStorage.
    effect(() => {
      const prefs = { view: this.viewMode(), sort: this.sortKey(), desc: this.sortDesc() };
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      } catch {
        /* storage unavailable: preferences only last this session */
      }
    });
  }

  // ------------------------------------------------------------------ loading

  /**
   * Sets the active project ID and triggers a full refresh of the asset explorer state.
   * @param id The ID of the project to load, or null to clear the state.
   */
  private setProject(id: string | null): void {
    if (id === this.projectId()) return;
    this.projectId.set(id);
    this.files.set([]);
    this.explicitFolders.set([]);
    this.trash.set([]);
    this.currentFolder.set('');
    this.clearSelection();
    this.expanded.set(new Set(['']));
    this.usages.set(new Map());
    this.projectName.set(tr('label.project_name'));
    if (!id) return;
    this.projects.getProjectById(id).subscribe({
      next: (p) => this.projectId() === id && this.projectName.set(p.name),
      error: () => undefined,
    });
    this.refresh();
  }

  /**
   * Reloads the file list (and the trash). Keeps the folder and selection when they still exist.
   * @returns A promise that resolves when the refresh operation is complete.
   */
  async refresh(): Promise<void> {
    const id = this.projectId();
    if (!id) return;
    this.loading.set(true);
    try {
      const [index, trash] = await Promise.all([
        firstValueFrom(this.api.listAssets(id)),
        firstValueFrom(this.api.listTrash(id)).catch(() => ({ assets: [] as AssetResponse[] })),
      ]);
      if (id !== this.projectId()) return;
      this.files.set(index.assets.map(AssetTree.toFile));
      this.explicitFolders.set(index.folders ?? []);
      this.trash.set(trash.assets.map(AssetTree.toFile));
      this.loadError.set(null);
      this.usages.set(new Map());
      const folder = this.currentFolder();
      if (folder && !this.folderPaths().has(folder)) this.currentFolder.set('');
      const visible = new Set(this.entries().map(AssetTree.key));
      this.selection.update((s) => new Set([...s].filter((k) => visible.has(k))));
    } catch (err) {
      this.loadError.set(ErrorText.of(err, tr('error.load_failed')));
    } finally {
      this.loading.set(false);
    }
  }

  // --------------------------------------------------------------- navigation

  /**
   * Changes the currently viewed folder in the explorer.
   * @param folder The path of the folder to navigate to.
   */
  navigate(folder: string): void {
    this.showTrash.set(false);
    this.query.set('');
    this.currentFolder.set(folder);
    this.clearSelection();
    // Show where we are in the tree.
    this.expanded.update((set) => {
      const next = new Set(set);
      for (let p = folder; p; p = AssetPaths.parent(p)) next.add(AssetPaths.parent(p));
      return next;
    });
  }

  /**
   * Navigates up to the parent directory of the current folder.
   */
  up(): void {
    if (this.showTrash() || this.searching()) {
      this.showTrash.set(false);
      this.query.set('');
      return;
    }
    if (this.currentFolder()) {
      const from = this.currentFolder();
      this.navigate(AssetPaths.parent(from));
      this.select('folder:' + from);
    }
  }

  /**
   * Toggles the expanded state of a specific folder path in the tree view.
   * @param path The path of the folder to toggle.
   */
  toggleExpanded(path: string): void {
    this.expanded.update((set) => {
      const next = new Set(set);
      next.has(path) ? next.delete(path) : next.add(path);
      return next;
    });
  }

  /**
   * Switches the view to show the trash contents.
   * @param on If true, shows trash; if false, returns to normal view.
   */
  setTrashView(on: boolean): void {
    this.showTrash.set(on);
    this.query.set('');
    this.clearSelection();
    if (on) this.refresh();
  }

  /**
   * Changes the sorting criteria for the asset list.
   * @param key The new sort key to apply.
   */
  setSort(key: SortKey): void {
    if (this.sortKey() === key) this.sortDesc.update((d) => !d);
    else {
      this.sortKey.set(key);
      this.sortDesc.set(false);
    }
  }

  // ---------------------------------------------------------------- selection

  /**
   * Clears all current selections and resets the anchor point.
   */
  clearSelection(): void {
    this.selection.set(new Set());
    this.anchor.set(null);
  }

  /**
   * Selects a single asset by its key and sets it as the anchor point.
   * @param key The unique key of the asset to select.
   */
  select(key: string): void {
    this.selection.set(new Set([key]));
    this.anchor.set(key);
  }

  /**
   * Handles selection based on mouse clicks and modifier keys (Ctrl/Shift).
   * @param entry The asset entry clicked.
   * @param ctrl True if Ctrl key was held.
   * @param shift True if Shift key was held.
   */
  clickSelect(entry: AssetEntry, ctrl: boolean, shift: boolean): void {
    const key = AssetTree.key(entry);
    if (shift && this.anchor()) {
      const keys = this.entries().map(AssetTree.key);
      const a = keys.indexOf(this.anchor()!);
      const b = keys.indexOf(key);
      if (a >= 0 && b >= 0) {
        const range = keys.slice(Math.min(a, b), Math.max(a, b) + 1);
        this.selection.set(new Set(ctrl ? [...this.selection(), ...range] : range));
        return;
      }
    }
    if (ctrl) {
      this.selection.update((s) => {
        const next = new Set(s);
        next.has(key) ? next.delete(key) : next.add(key);
        return next;
      });
      this.anchor.set(key);
      return;
    }
    this.select(key);
  }

  /**
   * Selects all visible entries in the current view.
   */
  selectAll(): void {
    this.selection.set(new Set(this.entries().map(AssetTree.key)));
  }

  /**
   * Moves the selection by a specified delta in the visible order, optionally extending the selection.
   * @param delta The number of positions to move.
   * @param extend If true, adds the new item to the selection instead of replacing it.
   */
  moveSelection(delta: number, extend: boolean): void {
    const keys = this.entries().map(AssetTree.key);
    if (!keys.length) return;
    const current = this.anchor() && keys.includes(this.anchor()!) ? keys.indexOf(this.anchor()!) : -1;
    const next = Math.max(0, Math.min(keys.length - 1, current < 0 ? 0 : current + delta));
    if (extend && current >= 0) {
      this.selection.update((s) => new Set([...s, keys[next]]));
      this.anchor.set(keys[next]);
    } else {
      this.select(keys[next]);
    }
  }

  // ------------------------------------------------------------------ notices

  /**
   * Displays a temporary notification message to the user.
   * @param text The message content.
   * @param type The type of notification ('info' or 'error').
   */
  notify(text: string, type: Notice['type'] = 'info'): void {
    this.notice.set({ text, type });
    if (this.noticeTimer) clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => this.notice.set(null), type === 'error' ? 7000 : 4000);
  }

  /**
   * Handles a failed operation by logging the error and displaying a user-facing notification.
   * @param err The error object.
   * @param fallback The fallback message for the notification.
   */
  private fail(err: unknown, fallback: string): void {
    console.error(fallback, err);
    this.notify(ErrorText.of(err, fallback), 'error');
  }

  // ------------------------------------------------------------ simple checks

  /**
   * Checks if an asset is generated by the system (e.g., in a 'Build/' folder) and thus cannot be modified.
   * @param entry The asset entry to check.
   * @returns True if the asset is locked/generated.
   */
  isLocked(entry: AssetEntry): boolean {
    return AssetPaths.isGenerated(entry.path);
  }

  /**
   * Finds a FileEntry object within the current list of files based on its ID.
   * @param id The ID of the asset to find.
   * @returns The corresponding FileEntry, or undefined if not found.
   */
  findFile(id: string): FileEntry | undefined {
    return this.files().find((f) => f.id === id);
  }

  /**
   * Retrieves all names (files and subfolders) present within a specified folder path.
   * @param folder The path of the folder to check.
   * @returns An array of names found in that folder.
   */
  namesIn(folder: string): string[] {
    return AssetTree.entriesIn(folder, this.files(), this.folderPaths()).map((e) => e.name);
  }

  // ------------------------------------------------------------------ actions

  /**
   * Attempts to rename an asset inline. Performs validation checks before committing the change.
   * @param entry The asset entry to rename.
   * @param newBase The proposed new base name.
   * @returns A promise resolving to true if the rename was successful, false otherwise.
   */
  async rename(entry: AssetEntry, newBase: string): Promise<boolean> {
    const id = this.projectId();
    if (!id) return true;
    const newName = AssetPaths.renamed(entry.name, newBase.trim(), entry.kind === 'folder');
    if (newName === entry.name) return true;
    const problem = AssetPaths.nameError(newBase.trim());
    if (problem) {
      this.notify(problem, 'error');
      return false;
    }
    const folder = AssetPaths.parent(entry.path);
    if (this.namesIn(folder).some((n) => n.toLowerCase() === newName.toLowerCase() && n !== entry.name)) {
      this.notify(tr('error.name_already_exists', { newName: newName }), 'error');
      return false;
    }
    try {
      if (entry.kind === 'folder') {
        const to = AssetPaths.join(folder, newName);
        await firstValueFrom(this.api.moveFolder(id, entry.path, to));
        if (AssetPaths.isInside(this.currentFolder(), entry.path)) this.currentFolder.set(to + this.currentFolder().slice(entry.path.length));
        await this.refresh();
        this.select('folder:' + to);
      } else {
        const companions = AssetCompanions.of([entry], this.files());
        const updated = await firstValueFrom(this.api.updateAsset(id, entry.id, { virtualPath: AssetPaths.join(folder, newName) }));
        const companionName = AssetCompanions.nameFor(AssetPaths.baseName(updated.virtualPath));
        for (const c of companions) {
          if (companionName) await firstValueFrom(this.api.updateAsset(id, c.id, { virtualPath: AssetPaths.join(folder, companionName), onConflict: 'rename' }));
        }
        if (this.freshScripts.delete(entry.id) && entry.type === 'code') {
          await firstValueFrom(this.api.updateRawAssetContent(id, entry.id, { text: ScriptTemplates.create('behaviour', ScriptPaths.className(AssetPaths.baseName(updated.virtualPath))) }));
        }
        await this.refresh();
        this.select(entry.id);
      }
      return true;
    } catch (err) {
      this.fail(err, tr('error.rename_failed', { name: entry.name }));
      return false;
    }
  }

  /**
   * Moves a collection of entries into a specified target folder. Handles name clashes by prompting the user.
   * @param entries The array of assets to move.
   * @param folder The target folder path.
   * @returns A promise that resolves when the move operation is complete.
   */
  async move(entries: AssetEntry[], folder: string): Promise<void> {
    const id = this.projectId();
    if (!id) return;
    const movable = entries.filter((e) => !this.isLocked(e) && AssetPaths.parent(e.path) !== folder && !(e.kind === 'folder' && AssetPaths.isInside(folder, e.path)));
    if (movable.length < entries.length && movable.length === 0) {
      this.notify(tr('error.items_cannot_be_moved'), 'error');
      return;
    }
    const taken = this.namesIn(folder).map((n) => n.toLowerCase());
    const clashes = movable.filter((e) => taken.includes(e.name.toLowerCase()));
    let keepBoth = false;
    if (clashes.length) {
      const folderClash = clashes.find((e) => e.kind === 'folder');
      if (folderClash) {
        this.notify(tr('error.folder_name_already_exists', { name: folderClash.name }), 'error');
        return;
      }
      keepBoth = await this.ask(
        tr('question.name_already_in_use'),
        tr('question.name_already_in_use_details', { value1: clashes.map((c) => c.name).join(', '), value2: clashes.length > 1 ? 'exist' : 'exists', value3: folder || this.projectName(), value4: clashes.length > 1 ? 'files get' : 'file gets' }),
        tr('button.keep_both'),
      );
      if (!keepBoth) return;
    }
    try {
      for (const entry of movable) {
        if (entry.kind === 'folder') {
          await firstValueFrom(this.api.moveFolder(id, entry.path, AssetPaths.join(folder, entry.name)));
        } else {
          const companions = AssetCompanions.of([entry], this.files());
          const moved = await firstValueFrom(this.api.updateAsset(id, entry.id, { virtualPath: AssetPaths.join(folder, entry.name), onConflict: keepBoth ? 'rename' : 'fail' }));
          const companionName = AssetCompanions.nameFor(AssetPaths.baseName(moved.virtualPath));
          for (const c of companions) {
            if (companionName) await firstValueFrom(this.api.updateAsset(id, c.id, { virtualPath: AssetPaths.join(folder, companionName), onConflict: 'rename' }));
          }
        }
      }
      this.notify(tr('status.items_moved', { length: movable.length, value1: movable.length > 1 ? 's' : '', value2: folder || this.projectName() }));
    } catch (err) {
      this.fail(err, tr('error.move_failed'));
    }
    await this.refresh();
  }

  /**
   * Moves selected entries to the trash after checking for dependencies.
   * @param entries The array of assets to move to trash.
   * @returns A promise that resolves when the operation is complete.
   */
  async trashEntries(entries: AssetEntry[]): Promise<void> {
    const id = this.projectId();
    if (!id) return;
    const deletable = entries.filter((e) => !this.isLocked(e));
    if (!deletable.length) {
      this.notify(tr('error.generated_files_cannot_be_deleted'), 'error');
      return;
    }
    const files = deletable.filter((e): e is FileEntry => e.kind === 'file');
    const folders = deletable.filter((e) => e.kind === 'folder');
    const inFolders = folders.reduce((n, f) => n + this.files().filter((x) => AssetPaths.isInside(x.path, f.path)).length, 0);
    const used: string[] = [];
    await Promise.all(
      files.map(async (f) => {
        const users = await this.loadUsages(f);
        if (users.length) used.push(tr('info.file_is_used_by', { name: f.name, value1: users.map((u) => u.name).join(', ') }));
      }),
    );
    const what = deletable.length === 1 ? `"${deletable[0].name}"` : `${deletable.length} items`;
    const lines = [tr('question.move_to_trash_prompt', { what: what })];
    if (inFolders) {
      const holder = folders.length > 1 ? tr('info.folders_hold') : tr('info.folder_holds');
      lines.push(tr('info.trash_contents_message', { holder: holder, inFolders: inFolders, value1: inFolders > 1 ? 's' : '', value2: inFolders > 1 ? 'they go' : 'it goes' }));
    }
    if (used.length) lines.push('', tr('info.still_in_use_warning'), ...used);
    lines.push('', tr('info.can_restore_from_trash'));
    if (!(await this.ask(tr('button.move_to_trash'), lines.join('\n'), tr('button.move_to_trash')))) return;
    const scripts = this.files().some((f) => ScriptPaths.isScript({ virtualPath: f.path }) && deletable.some((e) => AssetPaths.isInside(f.path, e.path)));
    const companions = AssetCompanions.of(files, this.files());
    try {
      for (const entry of [...deletable, ...companions]) {
        if (entry.kind === 'folder') await firstValueFrom(this.api.deleteFolder(id, entry.path));
        else await firstValueFrom(this.api.deleteAsset(id, entry.id));
        if (entry.kind === 'file' && this.editorState.selectedAsset()?.id === entry.id) this.editorState.setSelectedAsset(null);
      }
      this.notify(tr('status.items_moved_to_trash', { what: what }));
    } catch (err) {
      this.fail(err, tr('error.delete_items_failed'));
    }
    this.clearSelection();
    await this.refresh();
    if (scripts) await this.buildScripts();
  }

  /**
   * Restores assets from the trash back into the project.
   * @param entries The array of assets to restore.
   * @returns A promise that resolves when the restoration process is complete.
   */
  async restore(entries: AssetEntry[]): Promise<void> {
    const id = this.projectId();
    if (!id) return;
    const restored: AssetResponse[] = [];
    try {
      for (const e of entries) if (e.kind === 'file') restored.push(await firstValueFrom(this.api.restoreAsset(id, e.id)));
      const sources = entries.filter((e): e is FileEntry => e.kind === 'file');
      for (const c of AssetCompanions.of(sources, this.trash())) await firstValueFrom(this.api.restoreAsset(id, c.id));
      const renamed = restored.filter((r, i) => (entries[i] as FileEntry).originalPath && r.virtualPath !== (entries[i] as FileEntry).originalPath);
      this.notify(
        tr('status.files_restored', { length: restored.length, value1: restored.length > 1 ? 's' : '', value2: (renamed.length ? ` ${renamed.map((r) => r.virtualPath).join(', ')} got a new name (the old one was taken).` : '') }),
      );
    } catch (err) {
      this.fail(err, tr('error.restore_failed'));
    }
    this.clearSelection();
    await this.refresh();
    if (restored.some(ScriptPaths.isScript)) await this.buildScripts();
  }

  /**
   * Permanently deletes selected files from the project, bypassing the trash.
   * @param entries The array of assets to permanently delete.
   * @returns A promise that resolves when the deletion process is complete.
   */
  async deletePermanently(entries: AssetEntry[]): Promise<void> {
    const id = this.projectId();
    const files = entries.filter((e): e is FileEntry => e.kind === 'file');
    if (!id || !files.length) return;
    const what = files.length === 1 ? `"${files[0].name}"` : `${files.length} files`;
    if (!(await this.ask(tr('question.delete_for_good'), tr('question.delete_for_good_details', { what: what }), tr('button.delete')))) return;
    try {
      for (const f of this.withCompanions(files, this.trash())) await firstValueFrom(this.api.deleteAsset(id, f.id, true));
      this.notify(tr('status.files_deleted', { what: what }));
    } catch (err) {
      this.fail(err, tr('error.delete_files_failed'));
    }
    this.clearSelection();
    await this.refresh();
  }

  /**
   * Empties the entire trash bin for the current project.
   * @returns A promise that resolves when the trash has been emptied.
   */
  async emptyTrash(): Promise<void> {
    const id = this.projectId();
    const count = this.trash().length;
    if (!id || !count) return;
    if (!(await this.ask(tr('question.empty_trash'), tr('question.empty_trash_details', { count: count, value1: count > 1 ? 's' : '' }), tr('question.empty_trash')))) return;
    try {
      await firstValueFrom(this.api.emptyTrash(id));
      this.notify(tr('button.empty_trash_2'));
    } catch (err) {
      this.fail(err, tr('status.trash_is_empty_2'));
    }
    await this.refresh();
  }

  /**
   * Creates a new folder in the current directory and immediately selects it for renaming.
   * @returns A promise that resolves when the folder creation and selection are complete.
   */
  async newFolder(): Promise<void> {
    const id = this.projectId();
    if (!id) return;
    const parent = this.currentFolder();
    const name = AssetPaths.free(tr('error.empty_trash_failed'), this.namesIn(parent));
    try {
      const { path } = await firstValueFrom(this.api.createFolder(id, AssetPaths.join(parent, name)));
      await this.refresh();
      this.select('folder:' + path);
      this.renaming.set('folder:' + path);
    } catch (err) {
      this.fail(err, tr('button.new_folder'));
    }
  }

  /**
   * Creates a new default scene file in the current folder and starts renaming it.
   * @returns A promise that resolves when the scene file creation and selection are complete.
   */
  async newScene(): Promise<void> {
    const folder = this.currentFolder() || AssetKinds.ofType('scene').folder || '';
    const name = AssetPaths.free(tr('button.new_scene'), this.namesIn(folder));
    const file = new File([JSON.stringify(DefaultScene.file(name.replace(/\.scene$/, ''), this.projectSettings.settings()))], name, { type: 'application/json' });
    await this.createFile(file, folder, 'scene');
  }

  /**
   * Creates a new behaviour script file in the appropriate scripts directory and starts renaming it.
   * @returns A promise that resolves when the script file creation and selection are complete.
   */
  async newScript(): Promise<void> {
    const scriptsRoot = SCRIPTS_DIR.replace(/\/$/, '');
    const current = this.currentFolder();
    const folder = current && ScriptPaths.hasScripts(`${current}/`) ? current : scriptsRoot;
    const name = AssetPaths.free('NewBehaviour.ts', this.namesIn(folder));
    const file = new File([ScriptTemplates.create('behaviour', ScriptPaths.className(name))], name, { type: 'text/plain' });
    const created = await this.createFile(file, folder, 'code');
    if (created) {
      this.freshScripts.add(created.id);
      this.unbuiltScripts.add(created.id);
    }
    if (folder !== current) this.notify(tr('info.scripts_location_warning', { scriptsRoot: scriptsRoot, folder: AssetPaths.join(folder, name) }));
  }

  /**
   * The naming of an asset ended, with a new name or not: a script just created is compiled now.
   * @param id The asset's id.
   */
  async namingEnded(id: string): Promise<void> {
    if (this.unbuiltScripts.delete(id)) await this.buildScripts();
  }

  /**
   * The code of a script was changed: a later rename must not write the template again.
   * @param id The script's asset id.
   */
  scriptEdited(id: string): void {
    this.freshScripts.delete(id);
  }

  /**
   * Compiles the project's scripts as they are saved, so their behaviours can be used in the scene.
   * @returns Whether they compiled.
   */
  async buildScripts(): Promise<boolean> {
    const id = this.projectId();
    if (!id) return false;
    this.notify(tr('status.compiling_scripts'));
    try {
      const problem = await this.scriptBuild.build(id);
      if (problem) {
        this.notify(tr('error.scripts_do_not_compile', { path: ScriptPaths.toVirtual(problem.path ?? ''), line: problem.line, text: problem.text }), 'error');
        return false;
      }
      await this.refresh();
      this.notify(tr('status.scripts_compiled'));
      return true;
    } catch (err) {
      this.fail(err, tr('error.compile_scripts_failed'));
      return false;
    }
  }

  /**
   * Creates a prop of a category (in the current folder, or Props/ at the
   * root) and opens it in the Prop Creator.
   * @param category The prop's category.
   * @returns A promise that resolves when the prop is open.
   */
  async newProp(category: PropCategory): Promise<void> {
    const id = this.projectId();
    if (!id) return;
    const folder = this.currentFolder() || AssetKinds.ofType('prop').folder || '';
    const name = AssetPaths.free(`${tr(`list.new_prop_${category}`)}.prop`, this.namesIn(folder));
    const file = new File([PropDocumentFile.write(PropDefaults.create(category))], name, { type: 'application/json' });
    try {
      const created = await firstValueFrom(this.api.uploadAsset(id, file, folder ? `${folder}/` : '', 'prop', 'rename'));
      if (this.currentFolder() !== folder) this.navigate(folder);
      await this.refresh();
      this.select(created.id);
      PropCreatorComponent.open(this.windows, { id: created.id, path: created.virtualPath });
    } catch (err) {
      this.fail(err, tr('error.create_asset_failed', { name: file.name }));
    }
  }

  /**
   * Creates a node for shader graphs, written by the user in GLSL or made of a graph (a subgraph), in the
   * current folder or Shaders/ at the root.
   * @returns The file made, for the caller to open; null when it failed.
   */
  async newShaderNode(subgraph = false): Promise<{ id: string; path: string } | null> {
    const id = this.projectId();
    if (!id) return null;
    const folder = this.currentFolder() || AssetKinds.ofType('shadernode').folder || '';
    const name = AssetPaths.free(`${tr(subgraph ? 'list.new_shader_subgraph' : 'list.new_shader_node')}.shadernode`, this.namesIn(folder));
    const bare = name.replace(/\.shadernode$/i, '');
    const node = subgraph ? UserNodeFile.starterSubgraph(bare) : UserNodeFile.starter(bare);
    const file = new File([UserNodeFile.write(node)], name, { type: 'application/json' });
    try {
      const created = await firstValueFrom(this.api.uploadAsset(id, file, folder ? `${folder}/` : '', 'shadernode', 'rename'));
      if (this.currentFolder() !== folder) this.navigate(folder);
      await this.refresh();
      this.select(created.id);
      return { id: created.id, path: created.virtualPath };
    } catch (err) {
      this.fail(err, tr('error.create_asset_failed', { name: file.name }));
      return null;
    }
  }

  /**
   * Creates a shader graph (in the current folder, or Shaders/ at the root).
   * @returns The file made, for the caller to open; null when it failed.
   */
  async newShaderGraph(): Promise<{ id: string; path: string } | null> {
    const id = this.projectId();
    if (!id) return null;
    const folder = this.currentFolder() || AssetKinds.ofType('shadergraph').folder || '';
    const name = AssetPaths.free(`${tr('list.new_shader_graph')}.shadergraph`, this.namesIn(folder));
    const file = new File([ShaderGraphDocumentFile.write(defaultShaderGraph())], name, { type: 'application/json' });
    try {
      const created = await firstValueFrom(this.api.uploadAsset(id, file, folder ? `${folder}/` : '', 'shadergraph', 'rename'));
      if (this.currentFolder() !== folder) this.navigate(folder);
      await this.refresh();
      this.select(created.id);
      return { id: created.id, path: created.virtualPath };
    } catch (err) {
      this.fail(err, tr('error.create_asset_failed', { name: file.name }));
      return null;
    }
  }

  /**
   * Creates a visual script (in the current folder, or Scripts/ at the root).
   * @returns The file made, for the caller to open; null when it failed.
   */
  async newVisualScript(): Promise<{ id: string; path: string } | null> {
    const id = this.projectId();
    if (!id) return null;
    const folder = this.currentFolder() || AssetKinds.ofType('vscript').folder || '';
    const name = AssetPaths.free(`${tr('list.new_visual_script')}.vscript`, this.namesIn(folder));
    const className = ScriptPaths.className(name.replace(/\.vscript$/i, '.ts'));
    const file = new File([VisualScriptDocumentFile.write(defaultVisualScript(className))], name, { type: 'application/json' });
    try {
      // Stored as 'text' so uploads work before omega-api adds 'vscript' to AssetTypes; AssetTree recognizes '.vscript' by extension.
      const created = await firstValueFrom(this.api.uploadAsset(id, file, folder ? `${folder}/` : '', 'text', 'rename'));
      if (this.currentFolder() !== folder) this.navigate(folder);
      await this.refresh();
      this.select(created.id);
      return { id: created.id, path: created.virtualPath };
    } catch (err) {
      this.fail(err, tr('error.create_asset_failed', { name: file.name }));
      return null;
    }
  }

  /**
   * Opens a prop in the Prop Creator, in a window of its own.
   * @param entry The prop file entry.
   */
  openProp(entry: FileEntry): void {
    PropCreatorComponent.open(this.windows, { id: entry.id, path: entry.path });
  }

  /**
   * Internal helper to create a new asset via API call.
   * @param file The File object containing content and metadata.
   * @param folder The target folder path.
   * @param type The asset type ('code', 'scene', etc.).
   * @returns A promise resolving to the created AssetResponse, or null on failure.
   */
  private async createFile(file: File, folder: string, type: string): Promise<AssetResponse | null> {
    const id = this.projectId();
    if (!id) return null;
    try {
      const created = await firstValueFrom(this.api.uploadAsset(id, file, `${folder}/`, type, 'rename'));
      if (this.currentFolder() !== folder) this.navigate(folder);
      await this.refresh();
      this.select(created.id);
      this.renaming.set(created.id);
      return created;
    } catch (err) {
      this.fail(err, tr('error.create_asset_failed', { name: file.name }));
      return null;
    }
  }

  /**
   * Duplicates an existing asset by fetching its content and uploading a copy next to it.
   * @param entry The asset entry to duplicate.
   * @returns A promise that resolves when the duplication is complete.
   */
  async duplicate(entry: FileEntry): Promise<void> {
    const id = this.projectId();
    if (!id) return;
    try {
      const blob = await firstValueFrom(this.api.getRawAssetContent(id, entry.id));
      const copy = await firstValueFrom(
        this.api.uploadAsset(id, new File([blob], entry.name, { type: entry.mimeType }), `${AssetPaths.parent(entry.path)}/`, entry.type, 'rename'),
      );
      await this.refresh();
      this.select(copy.id);
    } catch (err) {
      this.fail(err, tr('error.duplicate_failed', { name: entry.name }));
    }
  }

  /**
   * Downloads the raw content of an asset to the user's local machine.
   * @param entry The asset entry to download.
   * @returns A promise that resolves when the download process is initiated.
   */
  async download(entry: FileEntry): Promise<void> {
    const id = this.projectId();
    if (!id) return;
    try {
      const blob = await firstValueFrom(this.api.getRawAssetContent(id, entry.id));
      this.downloads.save(blob, entry.name);
    } catch (err) {
      this.fail(err, tr('error.download_failed', { name: entry.name }));
    }
  }

  /**
   * Copies the asset reference string (e.g., "asset://<id>") to the clipboard.
   * @param entry The asset entry whose reference should be copied.
   * @returns A promise that resolves when the copy operation is complete.
   */
  async copyReference(entry: FileEntry): Promise<void> {
    const ref = `asset://${entry.id}`;
    try {
      await navigator.clipboard.writeText(ref);
      this.notify(tr('status.asset_copied', { ref: ref }));
    } catch {
      this.notify(ref);
    }
  }

  /**
   * Loads the list of assets that reference a given file. This is cached locally.
   * @param file The file entry to check usages for.
   * @returns A promise resolving to an array of referencing FileEntry objects.
   */
  async loadUsages(file: FileEntry): Promise<FileEntry[]> {
    const id = this.projectId();
    const cached = this.usages().get(file.id);
    if (cached || !id) return cached ?? [];
    try {
      // What uses the engine's file beside it uses this one (a scene drawn with a graph's .shader.json).
      const asked = this.withCompanions([file]);
      const answers = await Promise.all(asked.map((f) => firstValueFrom(this.api.getAssetUsages(id, f.id))));
      const ids = new Set(asked.map((f) => f.id));
      const list = answers.flatMap((a) => a.usages).filter((u, i, all) => !ids.has(u.id) && all.findIndex((x) => x.id === u.id) === i).map(AssetTree.toFile);
      this.usages.update((m) => new Map(m).set(file.id, list));
      return list;
    } catch {
      return [];
    }
  }

  /**
   * Opens a scene or prefab in the editor. Prompts the user if unsaved changes might be lost.
   * @param entry The asset entry to open.
   * @returns A promise that resolves when the scene/prefab has been opened in the editor.
   */
  async openScene(entry: FileEntry): Promise<void> {
    const project = this.editorState.activeProject();
    if (!project) return;
    if (project.scene === entry.id) {
      this.notify(tr('status.asset_already_open', { name: entry.name }));
      return;
    }
    const prefab = entry.type === 'prefab';
    const ok = await this.ask(
      prefab ? tr('button.open_prefab') : tr('button.open_scene'),
      tr('question.open_scene_confirmation', { name: entry.name, value1: prefab ? ' to edit it' : '' }),
      prefab ? tr('button.open_prefab') : tr('button.open_scene'),
    );
    // A full page load gives the new scene a clean engine and WebGL context.
    if (ok) window.location.assign(AppUrl.to(`editor/${project.id}/${entry.id}`));
  }

  /**
   * Opens a script in a window of its own over the scene: only its code, no workspace.
   * @param entry The script file entry.
   */
  openScriptWindow(entry: FileEntry): void {
    const path = this.editablePath(entry);
    const project = this.editorState.activeProject()?.id;
    if (path !== null && project) ScriptWindow.open(this.windows, project, path);
  }

  /** The script's path as the code editor has it, or null (with a message) where scripts do not work. */
  private editablePath(entry: FileEntry): string | null {
    if (!ScriptPaths.hasScripts(entry.path)) {
      this.notify(tr('error.scripts_location_restriction', { SCRIPTS_DIR, PACKAGES_DIR: PACKAGES_ROOT }), 'error');
      return null;
    }
    // Its code may change now: a later rename must not write the template again.
    this.freshScripts.delete(entry.id);
    return ScriptPaths.fromVirtual(entry.path);
  }

  /**
   * Opens a relief recipe in the terrain inspector.
   * @param entry The recipe file entry.
   */
  openInTerrain(entry: FileEntry): void {
    this.editorState.openRelief(entry.id, entry.path);
  }

  /**
   * Wraps the ConfirmationService's confirmation dialog into a Promise for async/await usage.
   * @param title The title of the confirmation dialog.
   * @param message The main message body.
   * @param confirmText The text on the confirmation button.
   * @returns A promise that resolves to true if the user confirms, false otherwise.
   */
  ask(title: string, message: string, confirmText: string): Promise<boolean> {
    return new Promise((resolve) => {
      let answered = false;
      this.confirmation.confirm({ title, message, confirmText, cancelText: tr('button.cancel') }).subscribe({
        next: (v) => {
          answered = true;
          resolve(v);
        },
        complete: () => !answered && resolve(false),
      });
    });
  }

  /**
   * Reads the stored preferences from localStorage for the Asset Explorer.
   * @returns An object containing view mode, sort key, and sort direction, or an empty object if parsing fails.
   */
  private static readPrefs(): { view?: ViewMode; sort?: SortKey; desc?: boolean } {
    try {
      return JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}');
    } catch {
      return {};
    }
  }
}