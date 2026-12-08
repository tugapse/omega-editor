import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { ProjectService } from 'src/app/api/services/project.service';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { AssetResponse } from 'src/app/api/models/omega-api.models';
import { createDefaultScene } from '@editor/scene/default-scene';
import { classNameFor, SCRIPTS_DIR } from 'src/code-editor/script-workspace';
import { scriptTemplate } from 'src/code-editor/script-templates';
import { EditorStateService } from '../../services/editor-state.service';
import {
  allFolderPaths,
  AssetEntry,
  baseName,
  breadcrumb,
  buildFolderTree,
  entriesIn,
  entryKey,
  FileEntry,
  freeName,
  isGenerated,
  isInside,
  joinPath,
  nameError,
  parentPath,
  renamedName,
  searchEntries,
  SortKey,
  sortEntries,
  toFileEntry,
} from './asset-paths';
import { appUrl } from 'src/app/app-url';

export type ViewMode = 'grid' | 'list';

export interface Notice {
  text: string;
  type: 'info' | 'error';
}

const PREFS_KEY = 'omega.assetExplorer';

function readPrefs(): { view?: ViewMode; sort?: SortKey; desc?: boolean } {
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}');
  } catch {
    return {};
  }
}

/** The API's message for a failed request ("'x' already exists."), or a fallback. */
export function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof HttpErrorResponse) {
    const detail = err.error?.detail ?? err.error?.message;
    if (typeof detail === 'string' && detail) return detail;
    if (err.status === 0) return 'The server cannot be reached.';
  }
  return fallback;
}

/**
 * State and actions of the Asset Explorer, shared by the docked panel and the
 * floating window. The explorer components only render it and forward
 * gestures here.
 */
@Injectable({ providedIn: 'root' })
export class AssetsExplorerService {
  private api = inject(AssetService);
  private projects = inject(ProjectService);
  private editorState = inject(EditorStateService);
  private confirmation = inject(ConfirmationService);

  // --- data
  readonly projectId = signal<string | null>(null);
  readonly projectName = signal('Project');
  readonly files = signal<FileEntry[]>([]);
  readonly explicitFolders = signal<string[]>([]);
  readonly trash = signal<FileEntry[]>([]);
  readonly loading = signal(false);
  readonly loadError = signal<string | null>(null);

  // --- view state
  readonly currentFolder = signal('');
  readonly selection = signal<ReadonlySet<string>>(new Set());
  /** Last item clicked without Shift: where a Shift+click range starts. */
  readonly anchor = signal<string | null>(null);
  readonly expanded = signal<ReadonlySet<string>>(new Set(['']));
  readonly query = signal('');
  readonly showTrash = signal(false);
  readonly viewMode = signal<ViewMode>(readPrefs().view ?? 'grid');
  readonly sortKey = signal<SortKey>(readPrefs().sort ?? 'name');
  readonly sortDesc = signal<boolean>(readPrefs().desc ?? false);
  /** Entry being renamed inline (its key). */
  readonly renaming = signal<string | null>(null);
  readonly notice = signal<Notice | null>(null);
  /** asset id → files that refer to it (filled on demand). */
  readonly usages = signal<ReadonlyMap<string, FileEntry[]>>(new Map());

  /** Scripts created from the explorer and not renamed yet: a rename also renames their class. */
  private freshScripts = new Set<string>();
  private noticeTimer: ReturnType<typeof setTimeout> | null = null;

  // --- derived
  readonly folderPaths = computed(() => allFolderPaths(this.files(), this.explicitFolders()));
  readonly tree = computed(() => buildFolderTree(this.files(), this.explicitFolders(), this.projectName()));
  readonly crumbs = computed(() => breadcrumb(this.currentFolder(), this.projectName()));
  readonly searching = computed(() => this.query().trim().length > 0);

  /** What the main area shows: the trash, search results or the current folder. */
  readonly entries = computed<AssetEntry[]>(() => {
    const raw = this.showTrash()
      ? this.trash()
      : this.searching()
        ? searchEntries(this.query(), this.files(), this.folderPaths())
        : entriesIn(this.currentFolder(), this.files(), this.folderPaths());
    return sortEntries(raw, this.sortKey(), this.sortDesc());
  });

  readonly selectedEntries = computed(() => {
    const keys = this.selection();
    return this.entries().filter((e) => keys.has(entryKey(e)));
  });

  constructor() {
    effect(() => {
      const id = this.editorState.activeProject()?.id ?? null;
      untracked(() => this.setProject(id));
    });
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
    this.projectName.set('Project');
    if (!id) return;
    this.projects.getProjectById(id).subscribe({
      next: (p) => this.projectId() === id && this.projectName.set(p.name),
      error: () => undefined,
    });
    this.refresh();
  }

  /** Reloads the file list (and the trash). Keeps the folder and selection when they still exist. */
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
      this.files.set(index.assets.map(toFileEntry));
      this.explicitFolders.set(index.folders ?? []);
      this.trash.set(trash.assets.map(toFileEntry));
      this.loadError.set(null);
      this.usages.set(new Map());
      const folder = this.currentFolder();
      if (folder && !this.folderPaths().has(folder)) this.currentFolder.set('');
      const visible = new Set(this.entries().map(entryKey));
      this.selection.update((s) => new Set([...s].filter((k) => visible.has(k))));
    } catch (err) {
      this.loadError.set(errorMessage(err, 'Could not load the assets.'));
    } finally {
      this.loading.set(false);
    }
  }

  // --------------------------------------------------------------- navigation

  navigate(folder: string): void {
    this.showTrash.set(false);
    this.query.set('');
    this.currentFolder.set(folder);
    this.clearSelection();
    // Show where we are in the tree.
    this.expanded.update((set) => {
      const next = new Set(set);
      for (let p = folder; p; p = parentPath(p)) next.add(parentPath(p));
      return next;
    });
  }

  up(): void {
    if (this.showTrash() || this.searching()) {
      this.showTrash.set(false);
      this.query.set('');
      return;
    }
    if (this.currentFolder()) {
      const from = this.currentFolder();
      this.navigate(parentPath(from));
      this.select('folder:' + from);
    }
  }

  toggleExpanded(path: string): void {
    this.expanded.update((set) => {
      const next = new Set(set);
      next.has(path) ? next.delete(path) : next.add(path);
      return next;
    });
  }

  setTrashView(on: boolean): void {
    this.showTrash.set(on);
    this.query.set('');
    this.clearSelection();
    if (on) this.refresh();
  }

  setSort(key: SortKey): void {
    if (this.sortKey() === key) this.sortDesc.update((d) => !d);
    else {
      this.sortKey.set(key);
      this.sortDesc.set(false);
    }
  }

  // ---------------------------------------------------------------- selection

  clearSelection(): void {
    this.selection.set(new Set());
    this.anchor.set(null);
  }

  select(key: string): void {
    this.selection.set(new Set([key]));
    this.anchor.set(key);
  }

  /** Click with modifiers: Ctrl toggles, Shift selects the range from the anchor. */
  clickSelect(entry: AssetEntry, ctrl: boolean, shift: boolean): void {
    const key = entryKey(entry);
    if (shift && this.anchor()) {
      const keys = this.entries().map(entryKey);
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

  selectAll(): void {
    this.selection.set(new Set(this.entries().map(entryKey)));
  }

  /** Arrow keys: moves the selection by `delta` places in the visible order. */
  moveSelection(delta: number, extend: boolean): void {
    const keys = this.entries().map(entryKey);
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

  notify(text: string, type: Notice['type'] = 'info'): void {
    this.notice.set({ text, type });
    if (this.noticeTimer) clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => this.notice.set(null), type === 'error' ? 7000 : 4000);
  }

  private fail(err: unknown, fallback: string): void {
    console.error(fallback, err);
    this.notify(errorMessage(err, fallback), 'error');
  }

  // ------------------------------------------------------------ simple checks

  /** Editor-generated files and folders (Build/) cannot be renamed, moved or deleted. */
  isLocked(entry: AssetEntry): boolean {
    return isGenerated(entry.path);
  }

  findFile(id: string): FileEntry | undefined {
    return this.files().find((f) => f.id === id);
  }

  /** Names used in a folder (files and subfolders), for free-name checks. */
  namesIn(folder: string): string[] {
    return entriesIn(folder, this.files(), this.folderPaths()).map((e) => e.name);
  }

  // ------------------------------------------------------------------ actions

  /** Inline rename finished: validates, keeps the extension and saves. Returns false to keep editing. */
  async rename(entry: AssetEntry, newBase: string): Promise<boolean> {
    const id = this.projectId();
    if (!id) return true;
    const newName = renamedName(entry.name, newBase.trim(), entry.kind === 'folder');
    if (newName === entry.name) return true;
    const problem = nameError(newBase.trim());
    if (problem) {
      this.notify(problem, 'error');
      return false;
    }
    const folder = parentPath(entry.path);
    if (this.namesIn(folder).some((n) => n.toLowerCase() === newName.toLowerCase() && n !== entry.name)) {
      this.notify(`"${newName}" already exists in this folder.`, 'error');
      return false;
    }
    try {
      if (entry.kind === 'folder') {
        const to = joinPath(folder, newName);
        await firstValueFrom(this.api.moveFolder(id, entry.path, to));
        if (isInside(this.currentFolder(), entry.path)) this.currentFolder.set(to + this.currentFolder().slice(entry.path.length));
        await this.refresh();
        this.select('folder:' + to);
      } else {
        const updated = await firstValueFrom(this.api.updateAsset(id, entry.id, { virtualPath: joinPath(folder, newName) }));
        if (this.freshScripts.delete(entry.id) && entry.type === 'code') {
          await firstValueFrom(this.api.updateRawAssetContent(id, entry.id, { text: scriptTemplate('behaviour', classNameFor(baseName(updated.virtualPath))) }));
        }
        await this.refresh();
        this.select(entry.id);
      }
      return true;
    } catch (err) {
      this.fail(err, `Could not rename ${entry.name}.`);
      return false;
    }
  }

  /** Moves entries into `folder` (drag and drop, "Move to…"). Asks before keeping both on a name clash. */
  async move(entries: AssetEntry[], folder: string): Promise<void> {
    const id = this.projectId();
    if (!id) return;
    const movable = entries.filter((e) => !this.isLocked(e) && parentPath(e.path) !== folder && !(e.kind === 'folder' && isInside(folder, e.path)));
    if (movable.length < entries.length && movable.length === 0) {
      this.notify('Those items cannot be moved there.', 'error');
      return;
    }
    const taken = this.namesIn(folder).map((n) => n.toLowerCase());
    const clashes = movable.filter((e) => taken.includes(e.name.toLowerCase()));
    let keepBoth = false;
    if (clashes.length) {
      const folderClash = clashes.find((e) => e.kind === 'folder');
      if (folderClash) {
        this.notify(`A folder named "${folderClash.name}" already exists there.`, 'error');
        return;
      }
      keepBoth = await this.ask(
        'Name already in use',
        `${clashes.map((c) => c.name).join(', ')} already ${clashes.length > 1 ? 'exist' : 'exists'} in ${folder || this.projectName()}.\nKeep both? The moved ${clashes.length > 1 ? 'files get' : 'file gets'} a number ("name (1).png").`,
        'Keep both',
      );
      if (!keepBoth) return;
    }
    try {
      for (const entry of movable) {
        if (entry.kind === 'folder') {
          await firstValueFrom(this.api.moveFolder(id, entry.path, joinPath(folder, entry.name)));
        } else {
          await firstValueFrom(this.api.updateAsset(id, entry.id, { virtualPath: joinPath(folder, entry.name), onConflict: keepBoth ? 'rename' : 'fail' }));
        }
      }
      this.notify(`Moved ${movable.length} item${movable.length > 1 ? 's' : ''} to ${folder || this.projectName()}.`);
    } catch (err) {
      this.fail(err, 'Could not move the items.');
    }
    await this.refresh();
  }

  /** Moves entries to the trash after a confirmation that lists the scenes using them. */
  async trashEntries(entries: AssetEntry[]): Promise<void> {
    const id = this.projectId();
    if (!id) return;
    const deletable = entries.filter((e) => !this.isLocked(e));
    if (!deletable.length) {
      this.notify('Generated files (Build) cannot be deleted.', 'error');
      return;
    }
    const files = deletable.filter((e): e is FileEntry => e.kind === 'file');
    const folders = deletable.filter((e) => e.kind === 'folder');
    const inFolders = folders.reduce((n, f) => n + this.files().filter((x) => isInside(x.path, f.path)).length, 0);
    const used: string[] = [];
    await Promise.all(
      files.map(async (f) => {
        const users = await this.loadUsages(f);
        if (users.length) used.push(`• ${f.name} is used by ${users.map((u) => u.name).join(', ')}`);
      }),
    );
    const what = deletable.length === 1 ? `"${deletable[0].name}"` : `${deletable.length} items`;
    const lines = [`Move ${what} to the trash?`];
    if (inFolders) {
      const holder = folders.length > 1 ? 'The folders hold' : 'The folder holds';
      lines.push(`${holder} ${inFolders} file${inFolders > 1 ? 's' : ''}; ${inFolders > 1 ? 'they go' : 'it goes'} to the trash too.`);
    }
    if (used.length) lines.push('', 'Still in use (those scenes will show it as missing):', ...used);
    lines.push('', 'You can restore them from the Trash.');
    if (!(await this.ask('Move to trash', lines.join('\n'), 'Move to trash'))) return;
    try {
      for (const entry of deletable) {
        if (entry.kind === 'folder') await firstValueFrom(this.api.deleteFolder(id, entry.path));
        else await firstValueFrom(this.api.deleteAsset(id, entry.id));
        if (entry.kind === 'file' && this.editorState.selectedAsset()?.id === entry.id) this.editorState.setSelectedAsset(null);
      }
      this.notify(`Moved ${what} to the trash.`);
    } catch (err) {
      this.fail(err, 'Could not delete the items.');
    }
    this.clearSelection();
    await this.refresh();
  }

  async restore(entries: AssetEntry[]): Promise<void> {
    const id = this.projectId();
    if (!id) return;
    try {
      const restored: AssetResponse[] = [];
      for (const e of entries) if (e.kind === 'file') restored.push(await firstValueFrom(this.api.restoreAsset(id, e.id)));
      const renamed = restored.filter((r, i) => (entries[i] as FileEntry).originalPath && r.virtualPath !== (entries[i] as FileEntry).originalPath);
      this.notify(
        `Restored ${restored.length} file${restored.length > 1 ? 's' : ''}.` +
          (renamed.length ? ` ${renamed.map((r) => r.virtualPath).join(', ')} got a new name (the old one was taken).` : ''),
      );
    } catch (err) {
      this.fail(err, 'Could not restore the files.');
    }
    this.clearSelection();
    await this.refresh();
  }

  async deletePermanently(entries: AssetEntry[]): Promise<void> {
    const id = this.projectId();
    const files = entries.filter((e): e is FileEntry => e.kind === 'file');
    if (!id || !files.length) return;
    const what = files.length === 1 ? `"${files[0].name}"` : `${files.length} files`;
    if (!(await this.ask('Delete for good', `Delete ${what} for good? This cannot be undone.`, 'Delete'))) return;
    try {
      for (const f of files) await firstValueFrom(this.api.deleteAsset(id, f.id, true));
      this.notify(`Deleted ${what}.`);
    } catch (err) {
      this.fail(err, 'Could not delete the files.');
    }
    this.clearSelection();
    await this.refresh();
  }

  async emptyTrash(): Promise<void> {
    const id = this.projectId();
    const count = this.trash().length;
    if (!id || !count) return;
    if (!(await this.ask('Empty trash', `Delete the ${count} file${count > 1 ? 's' : ''} in the trash for good? This cannot be undone.`, 'Empty trash'))) return;
    try {
      await firstValueFrom(this.api.emptyTrash(id));
      this.notify('The trash is empty.');
    } catch (err) {
      this.fail(err, 'Could not empty the trash.');
    }
    await this.refresh();
  }

  /** Creates "New Folder" in the current folder and starts renaming it. */
  async newFolder(): Promise<void> {
    const id = this.projectId();
    if (!id) return;
    const parent = this.currentFolder();
    const name = freeName('New Folder', this.namesIn(parent));
    try {
      const { path } = await firstValueFrom(this.api.createFolder(id, joinPath(parent, name)));
      await this.refresh();
      this.select('folder:' + path);
      this.renaming.set('folder:' + path);
    } catch (err) {
      this.fail(err, 'Could not create the folder.');
    }
  }

  /** Creates an empty scene ("New Scene.scene") in the current folder (Scenes at the root) and starts renaming it. */
  async newScene(): Promise<void> {
    const folder = this.currentFolder() || 'Scenes';
    const name = freeName('New Scene.scene', this.namesIn(folder));
    const scene = createDefaultScene(name.replace(/\.scene$/, ''));
    const file = new File([JSON.stringify(scene.toJsonObject())], name, { type: 'application/json' });
    await this.createFile(file, folder, 'scene');
  }

  /**
   * Creates a behaviour script. Scripts must live under Scripts/ (the code
   * editor and the compiler only see those), so outside it the script goes to Scripts/.
   */
  async newScript(): Promise<void> {
    const scriptsRoot = SCRIPTS_DIR.replace(/\/$/, '');
    const current = this.currentFolder();
    const folder = isInside(current, scriptsRoot) && current ? current : scriptsRoot;
    const name = freeName('NewBehaviour.ts', this.namesIn(folder));
    const file = new File([scriptTemplate('behaviour', classNameFor(name))], name, { type: 'text/plain' });
    const created = await this.createFile(file, folder, 'code');
    if (created) this.freshScripts.add(created.id);
    if (folder !== current) this.notify(`Scripts live in ${scriptsRoot}: created ${joinPath(folder, name)}.`);
  }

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
      this.fail(err, `Could not create ${file.name}.`);
      return null;
    }
  }

  /** Copies a file next to itself ("wood (1).png"). */
  async duplicate(entry: FileEntry): Promise<void> {
    const id = this.projectId();
    if (!id) return;
    try {
      const blob = await firstValueFrom(this.api.getRawAssetContent(id, entry.id));
      const copy = await firstValueFrom(
        this.api.uploadAsset(id, new File([blob], entry.name, { type: entry.mimeType }), `${parentPath(entry.path)}/`, entry.type, 'rename'),
      );
      await this.refresh();
      this.select(copy.id);
    } catch (err) {
      this.fail(err, `Could not duplicate ${entry.name}.`);
    }
  }

  /** Saves a file to the user's computer. */
  async download(entry: FileEntry): Promise<void> {
    const id = this.projectId();
    if (!id) return;
    try {
      const blob = await firstValueFrom(this.api.getRawAssetContent(id, entry.id));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = entry.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      this.fail(err, `Could not download ${entry.name}.`);
    }
  }

  /** Copies "asset://<id>", the reference scenes use, to the clipboard. */
  async copyReference(entry: FileEntry): Promise<void> {
    const ref = `asset://${entry.id}`;
    try {
      await navigator.clipboard.writeText(ref);
      this.notify(`Copied ${ref}`);
    } catch {
      this.notify(ref);
    }
  }

  /** Files that refer to `file` (cached until the next refresh). */
  async loadUsages(file: FileEntry): Promise<FileEntry[]> {
    const id = this.projectId();
    const cached = this.usages().get(file.id);
    if (cached || !id) return cached ?? [];
    try {
      const { usages } = await firstValueFrom(this.api.getAssetUsages(id, file.id));
      const list = usages.map(toFileEntry);
      this.usages.update((m) => new Map(m).set(file.id, list));
      return list;
    } catch {
      return [];
    }
  }

  /** Opens a scene (or a prefab, in prefab mode) in the editor, after warning that unsaved changes are lost. */
  async openScene(entry: FileEntry): Promise<void> {
    const project = this.editorState.activeProject();
    if (!project) return;
    if (project.scene === entry.id) {
      this.notify(`${entry.name} is already open.`);
      return;
    }
    const prefab = entry.type === 'prefab';
    const ok = await this.ask(
      prefab ? 'Open prefab' : 'Open scene',
      `Open "${entry.name}"${prefab ? ' to edit it' : ''}?\nChanges to what is open now that are not saved will be lost.`,
      prefab ? 'Open prefab' : 'Open scene',
    );
    // A full page load gives the new scene a clean engine and WebGL context.
    if (ok) window.location.assign(appUrl(`editor/${project.id}/${entry.id}`));
  }

  /** Opens a script in the code editor. */
  openScript(entry: FileEntry): void {
    if (!entry.path.startsWith(SCRIPTS_DIR)) {
      this.notify(`Only scripts in ${SCRIPTS_DIR} open in the code editor.`, 'error');
      return;
    }
    this.editorState.openScript(entry.path.slice(SCRIPTS_DIR.length));
  }

  /** The app's confirmation dialog as a promise. */
  ask(title: string, message: string, confirmText: string): Promise<boolean> {
    return new Promise((resolve) => {
      let answered = false;
      this.confirmation.confirm({ title, message, confirmText, cancelText: 'Cancel' }).subscribe({
        next: (v) => {
          answered = true;
          resolve(v);
        },
        complete: () => !answered && resolve(false),
      });
    });
  }
}
