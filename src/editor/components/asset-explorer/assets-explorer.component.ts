import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  signal,
  untracked,
  ViewChild,
} from '@angular/core';
import { EditorSettingsService } from '../../services/editor.settings';
import { EditorService } from '../../services/editor.service';
import { WindowService } from '../../services/window.service';
import { EditorStateService } from '../../services/editor-state.service';
import { AssetContextMenuComponent, MenuAction } from './components/asset-context-menu/asset-context-menu';
import { AssetGridComponent, EntryClick } from './components/asset-grid/asset-grid';
import { AssetTreeComponent } from './components/asset-tree/asset-tree';
import { AssetsUploadTriggerService } from './assets-upload-triger.service';
import { AssetsExplorerService, errorMessage } from './assets-explorer.service';
import { AssetThumbnailService } from './asset-thumbnail.service';
import { AssetPlacementService, isPlaceable } from './asset-placement.service';
import { draggedEntityId, draggedKeys, folderAcceptsDrag, hasDraggedEntity, hasDraggedFiles, setDragData } from './asset-drag';
import { isImportableModel, ModelImportReport, ModelImportService } from './model-import.service';
import { ModelImportDialogComponent } from './components/import-dialog/model-import-dialog';
import { PrefabImportSettings, prefabFromEntity } from 'omega-game-engine';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetEntry, entryKey, FileEntry, formatBytes, formatDate, joinPath, parentPath, typeLabel } from './asset-paths';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.asset_explorer.assets_explorer');

interface MenuState {
  x: number;
  y: number;
  actions: MenuAction[];
  /** Entries the menu acts on (empty: the folder background). */
  targets: AssetEntry[];
  /** Folder the background / tree menu acts on. */
  folder: string;
}

/** Opens the Asset Explorer docked in the footer (View → Asset Explorer). */
export function showDockedAssetExplorer(settings: EditorSettingsService, windows: WindowService, editor: EditorService, state: EditorStateService): void {
  settings.settings.workspace.showFooter = true;
  settings.settings.workspace.footerTab = 'assets';
  settings.saveSettings();
  state.footerTab.set('assets');
  windows.closeByComponent(AssetsExplorerComponent);
  setTimeout(() => editor.requestCanvasResize(), 30);
}

/**
 * The Asset Explorer: folder tree, breadcrumb, files as tiles or a list, a
 * details bar, context menus, keyboard shortcuts and drag and drop. State
 * and actions live in AssetsExplorerService, so the docked panel and the
 * floating window show the same thing.
 */
@Component({
  selector: 'app-assets-explorer',
  standalone: true,
  imports: [AssetTreeComponent, AssetGridComponent, AssetContextMenuComponent, ModelImportDialogComponent],
  templateUrl: './assets-explorer.component.html',
  styleUrls: ['./assets-explorer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetsExplorerComponent implements OnDestroy {
  protected readonly tr = tr;

  /** True in the footer, false in a floating window. */
  docked = input(false);

  readonly svc = inject(AssetsExplorerService);
  readonly thumbs = inject(AssetThumbnailService);
  private uploads = inject(AssetsUploadTriggerService);
  private placement = inject(AssetPlacementService);
  private settings = inject(EditorSettingsService);
  private windows = inject(WindowService);
  private editor = inject(EditorService);
  private editorState = inject(EditorStateService);
  private imports = inject(ModelImportService);
  private api = inject(AssetService);

  @ViewChild('root') root?: ElementRef<HTMLElement>;
  @ViewChild('search') searchBox?: ElementRef<HTMLInputElement>;

  readonly menu = signal<MenuState | null>(null);
  readonly newMenuOpen = signal(false);
  readonly desktopDrag = signal(false);
  readonly preview = signal<{ name: string; url: string } | null>(null);
  readonly treeWidth = signal(200);
  /** Reports of the last model import (the import dialog is open while set). */
  readonly importReports = signal<ModelImportReport[] | null>(null);
  readonly importBusy = signal<string | null>(null);
  /** Project images, to pick textures a model did not find. */
  readonly images = computed(() => this.svc.files().filter((f) => f.type === 'image'));

  readonly locked = (entry: AssetEntry) => this.svc.isLocked(entry);
  readonly bytes = formatBytes;
  readonly date = formatDate;
  readonly typeName = typeLabel;

  /** The single selected file, for the details bar. */
  readonly selectedFile = computed(() => {
    const sel = this.svc.selectedEntries();
    return sel.length === 1 && sel[0].kind === 'file' ? (sel[0] as FileEntry) : null;
  });

  /** The single selected folder, for the details bar. */
  readonly selectedFolder = computed(() => {
    const sel = this.svc.selectedEntries();
    if (sel.length !== 1 || sel[0].kind !== 'folder') return null;
    const path = sel[0].path;
    const files = this.svc.files().filter((f) => f.path.startsWith(path + '/'));
    return { name: sel[0].name, path, count: files.length, size: files.reduce((n, f) => n + f.size, 0) };
  });

  readonly selectionSummary = computed(() => {
    const sel = this.svc.selectedEntries();
    const files = sel.filter((e): e is FileEntry => e.kind === 'file');
    const size = files.reduce((n, f) => n + f.size, 0);
    return `${sel.length} selected` + (files.length ? ` · ${formatBytes(size)}` : '');
  });

  readonly folderSummary = computed(() => {
    const entries = this.svc.entries();
    const folders = entries.filter((e) => e.kind === 'folder').length;
    const files = entries.length - folders;
    const parts = [];
    if (folders) parts.push(`${folders} folder${folders > 1 ? 's' : ''}`);
    parts.push(`${files} file${files === 1 ? '' : 's'}`);
    return parts.join(', ');
  });

  readonly usagesOfSelected = computed(() => {
    const file = this.selectedFile();
    return file ? this.svc.usages().get(file.id) : undefined;
  });

  private dragDepth = 0;

  constructor() {
    // Load who uses the selected file, for the details bar.
    effect(() => {
      const file = this.selectedFile();
      if (file && !file.deletedAt) untracked(() => this.svc.loadUsages(file));
    });
    // Another project: the old thumbnails are useless. (Untracked: clear() reads and writes the thumbnails.)
    let lastProject: string | null | undefined;
    effect(() => {
      const project = this.svc.projectId();
      if (lastProject !== undefined && project !== lastProject) untracked(() => this.thumbs.clear());
      lastProject = project;
    });
  }

  ngOnDestroy(): void {
    this.closePreview();
  }

  // ------------------------------------------------------------- item clicks

  onItemClick({ entry, event }: EntryClick): void {
    this.focus();
    this.svc.clickSelect(entry, event.ctrlKey || event.metaKey, event.shiftKey);
    if (entry.kind === 'file' && !entry.deletedAt) {
      this.editorState.setSelectedAsset({ id: entry.id, name: entry.name, virtualPath: entry.path, type: entry.type, projectId: this.svc.projectId() ?? '' });
    }
  }

  /** Double-click / Enter: folders open, scenes load, scripts go to the code editor, models go in the scene, images preview. */
  async open(entry: AssetEntry): Promise<void> {
    if (this.svc.showTrash()) return;
    if (entry.kind === 'folder') {
      this.svc.navigate(entry.path);
      return;
    }
    if (entry.missing) {
      this.svc.notify(tr('status.missing_on_server', { name: entry.name }), 'error');
      return;
    }
    switch (entry.type) {
      case 'scene':
      case 'prefab':
        await this.svc.openScene(entry);
        return;
      case 'code':
        this.svc.openScript(entry);
        return;
      case 'image':
        await this.showPreview(entry);
        return;
    }
    if (isPlaceable(entry)) {
      await this.placeInScene(entry);
      return;
    }
    await this.svc.download(entry);
  }

  /** Adds a prefab (or a model, through its prefab) to the open scene. */
  async placeInScene(entry: FileEntry): Promise<void> {
    try {
      const root = await this.placement.place(entry);
      if (root) this.svc.notify(tr('status.added_to_scene', { name: root.name }));
      // Placing a model may have made its prefab.
      if (isImportableModel(entry.name)) await this.svc.refresh();
    } catch (err) {
      console.error(`Cannot place ${entry.name}`, err);
      this.svc.notify(tr('error.could_not_add', { name: entry.name, value1: (err as Error).message }), 'error');
    }
  }

  // ------------------------------------------------------------- model import

  /** Imports models as prefabs and shows the report. */
  async importModels(models: FileEntry[]): Promise<void> {
    if (!models.length) return;
    this.importReports.set(models.map((model) => ({ model, prefab: null, settings: {}, missingTextures: [], meshCount: 0, materialCount: 0, clipCount: 0, reimported: false })));
    this.importBusy.set(tr('status.importing', { value1: models.length > 1 ? models.length + ' models' : models[0].name }));
    try {
      const reports = await this.imports.importModels(models);
      this.importReports.set(reports);
      await this.svc.refresh();
    } finally {
      this.importBusy.set(null);
    }
  }

  async reimport({ report, settings }: { report: ModelImportReport; settings: PrefabImportSettings }): Promise<void> {
    this.importBusy.set(tr('status.reimporting', { name: report.model.name }));
    try {
      const next = await this.imports.importModel(this.svc.findFile(report.model.id) ?? report.model, settings);
      this.importReports.update((list) => list?.map((r) => (r.model.id === report.model.id ? next : r)) ?? [next]);
      await this.svc.refresh();
    } finally {
      this.importBusy.set(null);
    }
  }

  async placeImported(report: ModelImportReport): Promise<void> {
    const prefab = report.prefab ? this.svc.findFile(report.prefab.id) : undefined;
    if (prefab) await this.placeInScene(prefab);
  }

  closeImport(): void {
    this.importReports.set(null);
    this.focus();
  }

  /** Models of the project that have no prefab yet. */
  private async modelsWithoutPrefab(): Promise<FileEntry[]> {
    const models = this.svc.files().filter((f) => isImportableModel(f.name) && !f.missing);
    const without: FileEntry[] = [];
    for (const m of models) if (!(await this.imports.prefabFor(m))) without.push(m);
    return without;
  }

  /** A scene entity dropped on the explorer: saved as a prefab in `folder`, and linked to it. */
  async createPrefabFromEntity(entityId: string, folder: string): Promise<void> {
    const projectId = this.svc.projectId();
    const entity = this.editor.scene?.objects.find((e) => e.uuid === entityId);
    if (!projectId || !entity) return;
    try {
      const data = prefabFromEntity(entity);
      const name = `${entity.name || 'Entity'}.prefab`.replace(/[<>:"|?*\\/]/g, '_');
      const file = new File([JSON.stringify(data)], name, { type: 'application/json' });
      const created = await firstValueFrom(this.api.uploadAsset(projectId, file, `${folder}/`, 'prefab', 'rename'));
      entity.prefabUri = `asset://${created.id}`;
      this.editor.onSceneUpdated.emit(this.editor.scene);
      if (this.svc.currentFolder() !== folder || this.svc.searching() || this.svc.showTrash()) this.svc.navigate(folder);
      await this.svc.refresh();
      this.svc.select(created.id);
      this.svc.notify(`Saved ${entity.name} as ${created.virtualPath}.`);
    } catch (err) {
      this.svc.notify(errorMessage(err, `Could not save ${entity.name} as a prefab.`), 'error');
    }
  }

  onThumbVisible(file: FileEntry): void {
    const id = this.svc.projectId();
    if (!id) return;
    if (file.type === 'image') this.thumbs.request(id, file.id, file.sha256, file.size);
    else if (file.thumbnailAt) this.thumbs.request(id, file.id, file.thumbnailAt, 0, true);
  }

  // ----------------------------------------------------------------- preview

  async showPreview(file: FileEntry): Promise<void> {
    const id = this.svc.projectId();
    if (!id) return;
    try {
      const url = await this.thumbs.fullImageUrl(id, file.id);
      this.closePreview();
      this.preview.set({ name: file.name, url });
    } catch (err) {
      this.svc.notify(errorMessage(err, tr('error.could_not_open', { name: file.name })), 'error');
    }
  }

  closePreview(): void {
    const p = this.preview();
    if (p) URL.revokeObjectURL(p.url);
    this.preview.set(null);
  }

  // ------------------------------------------------------------------ rename

  async commitRename(entry: AssetEntry, base: string): Promise<void> {
    if (this.svc.renaming() !== entryKey(entry)) return;
    this.svc.renaming.set(null);
    const ok = await this.svc.rename(entry, base);
    if (!ok) this.svc.renaming.set(entryKey(entry));
    else this.focus();
  }

  cancelRename(): void {
    this.svc.renaming.set(null);
    this.focus();
  }

  startRename(entry: AssetEntry | undefined): void {
    if (!entry || this.svc.isLocked(entry) || this.svc.showTrash()) return;
    this.svc.select(entryKey(entry));
    this.svc.renaming.set(entryKey(entry));
  }

  // ------------------------------------------------------------------- menus

  openItemMenu({ entry, event }: EntryClick): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.svc.selection().has(entryKey(entry))) this.svc.select(entryKey(entry));
    const targets = this.svc.selectedEntries();
    this.showMenu(event, this.itemActions(targets), targets, parentPath(entry.path));
  }

  openBackgroundMenu(event: MouseEvent): void {
    event.preventDefault();
    if (this.svc.showTrash()) {
      this.showMenu(event, [{ id: 'emptyTrash', label: tr('status.empty_trash'), icon: 'fa-trash', danger: true, disabled: !this.svc.trash().length }], [], '');
      return;
    }
    this.svc.clearSelection();
    this.showMenu(event, this.backgroundActions(), [], this.svc.currentFolder());
  }

  openTreeMenu({ path, event }: { path: string; event: MouseEvent }): void {
    event.preventDefault();
    event.stopPropagation();
    if (path === '') {
      this.showMenu(event, this.backgroundActions(), [], '');
      return;
    }
    const entry: AssetEntry = { kind: 'folder', name: path.split('/').pop()!, path };
    this.showMenu(event, this.itemActions([entry]), [entry], parentPath(path));
  }

  private showMenu(event: MouseEvent, actions: MenuAction[], targets: AssetEntry[], folder: string): void {
    const box = this.root?.nativeElement.getBoundingClientRect();
    this.newMenuOpen.set(false);
    this.menu.set({ x: event.clientX - (box?.left ?? 0), y: event.clientY - (box?.top ?? 0), actions, targets, folder });
  }

  private backgroundActions(): MenuAction[] {
    return [
      { id: 'newFolder', label: tr('menu.new_folder'), icon: 'fa-folder-plus' },
      { id: 'newScene', label: tr('menu.new_scene'), icon: 'fa-film' },
      { id: 'newScript', label: tr('menu.new_script'), icon: 'fa-file-code' },
      { id: 'upload', label: tr('menu.upload_files'), icon: 'fa-upload', separator: true },
      { id: 'importAll', label: tr('menu.create_prefabs_for_3d_models'), icon: 'fa-cubes', disabled: !this.svc.files().some((f) => isImportableModel(f.name)) },
      { id: 'refresh', label: tr('menu.refresh'), icon: 'fa-rotate', separator: true },
    ];
  }

  private itemActions(targets: AssetEntry[]): MenuAction[] {
    if (this.svc.showTrash()) {
      return [
        { id: 'restore', label: tr('menu.restore'), icon: 'fa-rotate-left' },
        { id: 'deleteForGood', label: tr('menu.delete_for_good'), icon: 'fa-trash', danger: true, separator: true },
      ];
    }
    const single = targets.length === 1 ? targets[0] : null;
    const file = single?.kind === 'file' ? single : null;
    const anyLocked = targets.some((t) => this.svc.isLocked(t));
    const actions: MenuAction[] = [];
    if (single) actions.push({ id: 'open', label: tr('menu.open'), icon: 'fa-arrow-up-right-from-square', shortcut: 'Enter' });
    if (file && file.type === 'prefab') actions.push({ id: 'place', label: tr('menu.add_to_scene'), icon: 'fa-plus' });
    if (single && this.svc.searching()) actions.push({ id: 'reveal', label: tr('menu.show_in_folder'), icon: 'fa-folder-open' });
    if (single?.kind === 'folder') {
      actions.push({ id: 'uploadHere', label: tr('menu.upload_here'), icon: 'fa-upload' });
    }
    if (file && isImportableModel(file.name)) {
      actions.push({ id: 'importModel', label: tr('menu.import_as_prefab'), icon: 'fa-cubes' });
    }
    actions.push({ id: 'rename', label: tr('menu.rename'), icon: 'fa-pen', shortcut: 'F2', disabled: !single || anyLocked, separator: true });
    if (file) {
      actions.push({ id: 'duplicate', label: tr('menu.duplicate'), icon: 'fa-clone', shortcut: 'Ctrl+D', disabled: anyLocked });
      actions.push({ id: 'download', label: tr('menu.download'), icon: 'fa-download' });
      actions.push({ id: 'copyRef', label: tr('menu.copy_reference'), icon: 'fa-link' });
      actions.push({ id: 'usages', label: tr('menu.where_is_it_used'), icon: 'fa-diagram-project' });
    }
    actions.push({ id: 'trash', label: tr('menu.move_to_trash'), icon: 'fa-trash', shortcut: 'Del', danger: true, disabled: anyLocked, separator: true });
    return actions;
  }

  private openLabel(entry: AssetEntry): string {
    if (entry.kind === 'folder') return tr('menu.open_folder');
    if (entry.type === 'scene') return tr('menu.open_scene');
    if (entry.type === 'prefab') return tr('menu.open_prefab_edit');
    if (entry.type === 'code') return tr('menu.open_code_editor');
    if (entry.type === 'image') return tr('menu.preview');
    if (isPlaceable(entry)) return tr('menu.add_to_scene');
    return tr('menu.download');
  }

  async onMenuPick(id: string): Promise<void> {
    const state = this.menu();
    this.menu.set(null);
    if (!state) return;
    const [first] = state.targets;
    switch (id) {
      case 'open':
        if (first) await this.open(first);
        break;
      case 'place':
        if (first?.kind === 'file') await this.placeInScene(first);
        break;
      case 'reveal':
        if (first) {
          this.svc.navigate(parentPath(first.path));
          this.svc.select(entryKey(first));
        }
        break;
      case 'rename':
        this.startRename(first);
        break;
      case 'duplicate':
        if (first?.kind === 'file') await this.svc.duplicate(first);
        break;
      case 'download':
        if (first?.kind === 'file') await this.svc.download(first);
        break;
      case 'copyRef':
        if (first?.kind === 'file') await this.svc.copyReference(first);
        break;
      case 'usages':
        if (first?.kind === 'file') await this.showUsages(first);
        break;
      case 'trash':
        await this.svc.trashEntries(state.targets);
        break;
      case 'restore':
        await this.svc.restore(state.targets);
        break;
      case 'deleteForGood':
        await this.svc.deletePermanently(state.targets);
        break;
      case 'emptyTrash':
        await this.svc.emptyTrash();
        break;
      case 'newFolder':
        this.goTo(state.folder);
        await this.svc.newFolder();
        break;
      case 'newScene':
        this.goTo(state.folder);
        await this.svc.newScene();
        break;
      case 'newScript':
        this.goTo(state.folder);
        await this.svc.newScript();
        break;
      case 'upload':
        this.openUpload([], state.folder);
        break;
      case 'uploadHere':
        if (first) this.openUpload([], first.path);
        break;
      case 'refresh':
        await this.svc.refresh();
        break;
      case 'importModel':
        if (first?.kind === 'file') await this.importModels([first]);
        break;
      case 'importAll': {
        const models = await this.modelsWithoutPrefab();
        if (models.length) await this.importModels(models);
        else this.svc.notify(tr('status.every_model_already_has_a_prefab'));
        break;
      }
    }
  }

  private goTo(folder: string): void {
    if (this.svc.currentFolder() !== folder || this.svc.searching() || this.svc.showTrash()) this.svc.navigate(folder);
  }

  async showUsages(file: FileEntry): Promise<void> {
    const users = await this.svc.loadUsages(file);
    this.svc.notify(users.length ? tr('status.used_by', { name: file.name, value1: users.map((u) => u.path).join(', ') }) : tr('status.not_used_by_any_scene_2', { name: file.name }));
  }

  async onNew(kind: 'folder' | 'scene' | 'script'): Promise<void> {
    this.newMenuOpen.set(false);
    if (this.svc.searching() || this.svc.showTrash()) this.svc.navigate(this.svc.currentFolder());
    if (kind === 'folder') await this.svc.newFolder();
    if (kind === 'scene') await this.svc.newScene();
    if (kind === 'script') await this.svc.newScript();
  }

  // ------------------------------------------------------------------ upload

  openUpload(files: File[] = [], folder = this.svc.currentFolder()): void {
    const projectId = this.svc.projectId();
    if (!projectId) return;
    const label = folder ? folder : this.svc.projectName();
    this.uploads
      .openUploadDialog({ projectId, folder, folderLabel: label, namesIn: (f) => this.svc.namesIn(f), files })
      .subscribe(async (summary) => {
        await this.svc.refresh();
        const uploaded = this.svc.files().filter((f) => summary.paths.includes(f.path));
        // Show the files where they landed.
        const folders = new Set(uploaded.map((f) => f.folder));
        if (folders.size === 1) {
          const [target] = folders;
          if (target !== this.svc.currentFolder()) this.svc.navigate(target);
        }
        this.svc.selection.set(new Set(uploaded.map((f) => f.id)));
        this.svc.notify(tr('status.uploaded_files', { uploaded: summary.uploaded, value1: summary.uploaded > 1 ? 's' : '' }));
        const models = uploaded.filter((f) => isImportableModel(f.name));
        if (summary.importModels && models.length) await this.importModels(models);
      });
  }

  // ----------------------------------------------------------- drag and drop

  onItemDragStart({ entry, event }: { entry: AssetEntry; event: DragEvent }): void {
    if (!this.svc.selection().has(entryKey(entry))) this.svc.select(entryKey(entry));
    setDragData(event, this.svc.selectedEntries());
  }

  /** A drop on a folder (tile, tree row or breadcrumb): move entries there, or upload desktop files into it. */
  async onDropOnFolder({ folder, event }: { folder: string; event: DragEvent }): Promise<void> {
    this.resetDesktopDrag();
    const entityId = draggedEntityId(event);
    if (entityId) {
      await this.createPrefabFromEntity(entityId, folder);
      return;
    }
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (files.length) {
      this.openUpload(files, folder);
      return;
    }
    const keys = new Set(draggedKeys(event));
    if (!keys.size) return;
    const entries = this.svc.entries().filter((e) => keys.has(entryKey(e)));
    await this.svc.move(entries, folder);
  }

  onCrumbDragOver(event: DragEvent): void {
    if (!folderAcceptsDrag(event)) return;
    event.preventDefault();
    event.stopPropagation();
  }

  onRootDragEnter(event: DragEvent): void {
    if (!hasDraggedFiles(event)) return;
    this.dragDepth++;
    this.desktopDrag.set(true);
  }

  onRootDragLeave(event: DragEvent): void {
    if (!hasDraggedFiles(event)) return;
    this.dragDepth = Math.max(0, this.dragDepth - 1);
    if (!this.dragDepth) this.desktopDrag.set(false);
  }

  onRootDragOver(event: DragEvent): void {
    if ((!hasDraggedFiles(event) && !hasDraggedEntity(event)) || this.svc.showTrash()) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
  }

  /** Desktop files dropped anywhere else in the explorer go to the current folder; scene entities become prefabs there. */
  onRootDrop(event: DragEvent): void {
    const entityId = draggedEntityId(event);
    if (entityId && !this.svc.showTrash()) {
      event.preventDefault();
      this.createPrefabFromEntity(entityId, this.svc.searching() ? '' : this.svc.currentFolder());
      return;
    }
    if (!hasDraggedFiles(event)) return;
    event.preventDefault();
    this.resetDesktopDrag();
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (files.length && !this.svc.showTrash()) this.openUpload(files, this.svc.searching() ? '' : this.svc.currentFolder());
  }

  private resetDesktopDrag(): void {
    this.dragDepth = 0;
    this.desktopDrag.set(false);
  }

  // ---------------------------------------------------------------- keyboard

  focus(): void {
    this.root?.nativeElement.focus({ preventScroll: true });
  }

  onKeydown(event: KeyboardEvent): void {
    if (this.svc.renaming() || this.preview() || this.importReports()) {
      if (this.preview() && event.key === 'Escape') this.closePreview();
      return;
    }
    const target = event.target as HTMLElement;
    const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT';
    const ctrl = event.ctrlKey || event.metaKey;
    const selected = this.svc.selectedEntries();
    let handled = true;

    if (ctrl && event.key.toLowerCase() === 'f') {
      this.searchBox?.nativeElement.focus();
      this.searchBox?.nativeElement.select();
    } else if (typing) {
      if (event.key === 'Escape' && target === this.searchBox?.nativeElement) {
        this.svc.query.set('');
        this.focus();
      } else {
        handled = false;
      }
    } else if (event.key === 'Enter' && selected.length === 1) {
      this.open(selected[0]);
    } else if (event.key === 'F2') {
      this.startRename(selected[0]);
    } else if (event.key === 'Delete') {
      if (this.svc.showTrash()) this.svc.deletePermanently(selected);
      else if (selected.length) this.svc.trashEntries(selected);
    } else if (event.key === 'Backspace' || (event.altKey && event.key === 'ArrowUp')) {
      this.svc.up();
    } else if (ctrl && event.key.toLowerCase() === 'a') {
      this.svc.selectAll();
    } else if (ctrl && event.key.toLowerCase() === 'd' && selected.length === 1 && selected[0].kind === 'file') {
      this.svc.duplicate(selected[0]);
    } else if (event.key === 'Escape') {
      this.svc.clearSelection();
    } else if (event.key.startsWith('Arrow')) {
      const cols = this.svc.viewMode() === 'grid' ? this.gridColumns() : 1;
      const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[event.key] ?? 0;
      if (this.svc.viewMode() === 'list' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) handled = false;
      else this.svc.moveSelection(delta, event.shiftKey);
      this.scrollSelectionIntoView();
    } else {
      handled = false;
    }
    if (handled) {
      event.preventDefault();
      // Keep editor shortcuts (play, gizmos…) from seeing keys meant for the explorer.
      event.stopPropagation();
    }
  }

  /** Tiles in the first row of the grid. */
  private gridColumns(): number {
    const tiles = this.root?.nativeElement.querySelectorAll<HTMLElement>('.tile');
    if (!tiles?.length) return 1;
    const top = tiles[0].offsetTop;
    let cols = 0;
    while (cols < tiles.length && tiles[cols].offsetTop === top) cols++;
    return Math.max(1, cols);
  }

  private scrollSelectionIntoView(): void {
    setTimeout(() => this.root?.nativeElement.querySelector('.selected')?.scrollIntoView({ block: 'nearest' }));
  }

  // ------------------------------------------------------------------ toolbar

  onSearch(value: string): void {
    this.svc.query.set(value);
    if (value) this.svc.showTrash.set(false);
    this.svc.clearSelection();
  }

  toggleNewMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.menu.set(null);
    this.newMenuOpen.update((v) => !v);
  }

  /** Floating window → footer, or footer → floating window. */
  toggleDock(): void {
    if (this.docked()) {
      this.settings.settings.workspace.footerTab = 'console';
      this.settings.saveSettings();
      this.editorState.footerTab.set('console');
      this.windows.openOnce({ component: AssetsExplorerComponent, title: tr('title.asset_explorer'), iconName: 'fa-folder', footer: '' });
    } else {
      showDockedAssetExplorer(this.settings, this.windows, this.editor, this.editorState);
    }
  }

  onBackgroundClick(): void {
    this.focus();
    this.svc.clearSelection();
    this.newMenuOpen.set(false);
  }

  startTreeResize(event: MouseEvent): void {
    event.preventDefault();
    const startX = event.clientX;
    const startW = this.treeWidth();
    const move = (e: MouseEvent) => this.treeWidth.set(Math.max(120, Math.min(480, startW + e.clientX - startX)));
    const up = () => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  }

  readonly joinPath = joinPath;
}
