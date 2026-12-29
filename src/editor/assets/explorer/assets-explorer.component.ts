import { AnimationSession } from '@editor/animation/animation-session.service';
import { AnimationPreviewService } from '@editor/animation/preview/animation-preview.service';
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
import { EditorSettingsService } from '@editor/core/editor.settings';
import { EditorService } from '@editor/core/editor.service';
import { SettingsNavigation } from '@editor/shell/settings-window/settings-navigation.service';
import { WindowService } from '@editor/shell/window/window.service';
import { ShaderGraphWindow } from '@editor/shader-graph/window/shader-graph-window';
import { VisualScriptWindow } from '@editor/visual-script/window/visual-script-window';
import { UserNodeWindow } from '@editor/shader-graph/user-nodes/window/user-node-window';
import { UserNodesService } from '@editor/shader-graph/user-nodes/user-nodes.service';
import { EditorStateService } from '@editor/core/editor-state.service';
import { PropCategory } from '@editor/props/prop-types';
import { AssetContextMenuComponent, MenuAction } from './components/asset-context-menu/asset-context-menu';
import { AssetGridComponent, EntryClick } from './components/asset-grid/asset-grid';
import { AssetTreeComponent } from './components/asset-tree/asset-tree';
import { AssetsUploadTriggerService } from './assets-upload-triger.service';
import { AssetsExplorerService } from './assets-explorer.service';
import { AssetThumbnailService } from './asset-thumbnail.service';
import { AssetPlacementService } from './asset-placement.service';
import { AudioPreviewService } from '@editor/audio/audio-preview.service';
import { DroppedFiles, DroppedFilesReader } from './dropped-files-reader';
import { ModelImportReport, ModelImportService } from './model-import.service';
import { ModelImportDialogComponent } from './components/import-dialog/model-import-dialog';
import { PackageDialog } from '../packages/package-dialog/package-dialog';
import { PackageLibraryWindow } from '../packages/library-window/library-window';
import { PackageResponse } from 'src/app/api/models/package.models';
import { ScriptSettingsDialog } from './components/script-settings/script-settings-dialog';
import { ImagePreview } from './components/image-preview/image-preview';
import { ScriptSettings, ScriptSettingsService } from './script-settings.service';
import { ScriptMetadata } from 'src/code-editor/script-metadata-literal';
import { ScriptPaths } from 'src/code-editor/script-paths';
import { PropPrefabService } from '@editor/props/prefab/prop-prefab.service';
import { PropFile } from '@editor/props/creator/prop-files.service';
import { GraphMaterial, LitMaterial, PrefabImportSettings, Prefabs } from 'omega-game-engine';
import { MaterialFilesService } from '@editor/materials/material-files.service';
import { ShaderGraphFilesService } from '@editor/shader-graph/files/shader-graph-files.service';
import { ShaderGraphThumbnails } from '@editor/shader-graph/files/shader-graph-thumbnails.service';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetEntry, FileEntry, AssetPaths } from './asset-paths';
import { scoped } from '../../../i18n/i18n';
import { AssetDrag } from './asset-drag';
import { AssetKinds } from './asset-kinds';
import { ErrorText } from '../../../shared/error-text';
import { AudioEntities } from '@editor/scene/entities/audio-entities';
import { TextureRefs } from '@editor/assets/texture-refs';
import { AssetTypes } from './asset-types';
import { AssetTree } from './asset-tree';
import { AssetFormat } from './asset-format';
import { CubemapFileRef, CubemapFilesService } from '@editor/cubemap/cubemap-files.service';
import { CubemapWindow } from '@editor/cubemap/cubemap-window';

const tr = scoped('editor.asset_explorer.assets_explorer');

/**
 * @interface MenuState
 * @description Defines the state for the context menu displayed in the Asset Explorer.
 */
interface MenuState {
  x: number;
  y: number;
  actions: MenuAction[];
  /** Entries the menu acts on (empty: the folder background). */
  targets: AssetEntry[];
  /** Folder the background / tree menu acts on. */
  folder: string;
}

/** A shader graph, or a node for them: written in GLSL, or made of a graph. */
type ShaderKind = 'shadergraph' | 'shadernode' | 'shadersubgraph';

/** What each "new shader" menu entry creates. */
const SHADER_MENU: Record<'newShaderGraph' | 'newShaderNode' | 'newShaderSubgraph', ShaderKind> = {
  newShaderGraph: 'shadergraph',
  newShaderNode: 'shadernode',
  newShaderSubgraph: 'shadersubgraph',
};

/** The category each "new terrain detail" menu entry creates. */
const PROP_MENU: Record<'newPropTree' | 'newPropGrass' | 'newPropStone' | 'newPropRock', PropCategory> = {
  newPropTree: 'tree',
  newPropGrass: 'grass',
  newPropStone: 'stone',
  newPropRock: 'rock',
};

/**
 * The Asset Explorer: folder tree, breadcrumb, files as tiles or a list, a
 * details bar, context menus, keyboard shortcuts and drag and drop. State
 * and actions live in AssetsExplorerService, so the docked panel and the
 * floating window show the same thing.
 * @component
 */
@Component({
  selector: 'app-assets-explorer',
  standalone: true,
  imports: [AssetTreeComponent, AssetGridComponent, AssetContextMenuComponent, ModelImportDialogComponent, ScriptSettingsDialog, PackageDialog, ImagePreview],
  templateUrl: './assets-explorer.component.html',
  styleUrls: ['./assets-explorer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetsExplorerComponent implements OnDestroy {
  protected readonly tr = tr;

  /** True in the footer, false in a floating window. */
  readonly docked = input(false);

  readonly svc = inject(AssetsExplorerService);
  readonly thumbs = inject(AssetThumbnailService);
  private readonly graphThumbs = inject(ShaderGraphThumbnails);
  private readonly userNodes = inject(UserNodesService);
  private uploads = inject(AssetsUploadTriggerService);
  private placement = inject(AssetPlacementService);
  protected readonly audioPreview = inject(AudioPreviewService);
  private settings = inject(EditorSettingsService);
  private windows = inject(WindowService);
  private settingsPages = inject(SettingsNavigation);
  private editor = inject(EditorService);
  private editorState = inject(EditorStateService);
  private materialFiles = inject(MaterialFilesService);
  private cubemapFiles = inject(CubemapFilesService);
  private shaderGraphFiles = inject(ShaderGraphFilesService);
  private readonly animation = inject(AnimationSession);
  private readonly animationPreview = inject(AnimationPreviewService);
  private imports = inject(ModelImportService);
  private readonly propPrefabs = inject(PropPrefabService);
  private api = inject(AssetService);
  private scripts = inject(ScriptSettingsService);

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
  /** What a package is being made from (its dialog is open while set). */
  readonly packaging = signal<AssetEntry[] | null>(null);
  /** The script whose settings are open. */
  readonly scriptSettings = signal<ScriptSettings | null>(null);
  readonly scriptBusy = signal(false);
  /** Project images, to pick textures a model did not find. */
  readonly images = computed(() => this.svc.files().filter((f) => f.type === 'image'));

  /**
   * Checks if a given asset entry is locked.
   * @param entry The asset entry to check.
   * @returns boolean True if the entry is locked.
   */
  readonly locked = (entry: AssetEntry) => this.svc.isLocked(entry);
  readonly bytes = AssetFormat.bytes;
  readonly date = AssetFormat.date;
  readonly typeName = AssetTypes.label;

  /**
   * The single selected file, for the details bar.
   * @returns {FileEntry | null} The selected file entry, or null if not a single file.
   */
  readonly selectedFile = computed(() => {
    const sel = this.svc.selectedEntries();
    return sel.length === 1 && sel[0].kind === 'file' ? (sel[0] as FileEntry) : null;
  });

  /**
   * The single selected folder, for the details bar.
   * @returns {{ name: string, path: string, count: number, size: number } | null} The selected folder summary, or null.
   */
  readonly selectedFolder = computed(() => {
    const sel = this.svc.selectedEntries();
    if (sel.length !== 1 || sel[0].kind !== 'folder') return null;
    const path = sel[0].path;
    const files = this.svc.files().filter((f) => f.path.startsWith(path + '/'));
    return { name: sel[0].name, path, count: files.length, size: files.reduce((n, f) => n + f.size, 0) };
  });

  /**
   * Summary of the current selection, including count and total size of selected files.
   * @returns {string} A string summarizing the selection.
   */
  readonly selectionSummary = computed(() => {
    const sel = this.svc.selectedEntries();
    const files = sel.filter((e): e is FileEntry => e.kind === 'file');
    const size = files.reduce((n, f) => n + f.size, 0);
    return `${sel.length} selected` + (files.length ? ` · ${AssetFormat.bytes(size)}` : '');
  });

  /**
   * Summary of the contents of the current project directory (folders and files).
   * @returns {string} A string summarizing the project contents.
   */
  readonly folderSummary = computed(() => {
    const entries = this.svc.entries();
    const folders = entries.filter((e) => e.kind === 'folder').length;
    const files = entries.length - folders;
    const parts = [];
    if (folders) parts.push(`${folders} folder${folders > 1 ? 's' : ''}`);
    parts.push(`${files} file${files === 1 ? '' : 's'}`);
    return parts.join(', ');
  });

  /**
   * Retrieves the usage information for the currently selected file.
   * @returns {object | undefined} The usage data, or undefined if no file is selected.
   */
  readonly usagesOfSelected = computed(() => {
    const file = this.selectedFile();
    return file ? this.svc.usages().get(file.id) : undefined;
  });

  private dragDepth = 0;

  constructor() {
    effect(() => {
      if (!this.svc.uploadAsked()) return;
      this.svc.uploadAsked.set(false);
      untracked(() => this.openUpload());
    });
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

  /**
   * Lifecycle hook called when the component is destroyed. Closes any open preview.
   * @returns void
   */
  ngOnDestroy(): void {
    this.closePreview();
  }

  // ------------------------------------------------------------- item clicks

  /**
   * Handles a click event on an asset entry.
   * @param {EntryClick} event The click event containing the entry and event details.
   * @returns void
   */
  onItemClick({ entry, event }: EntryClick): void {
    this.focus();
    this.svc.clickSelect(entry, event.ctrlKey || event.metaKey, event.shiftKey);
    if (entry.kind === 'file' && !entry.deletedAt) {
      this.editorState.setSelectedAsset({ id: entry.id, name: entry.name, virtualPath: entry.path, type: entry.type, projectId: this.svc.projectId() ?? '' });
    }
  }

  /**
   * Handles double-click or Enter key press on an asset entry.
   * @param {AssetEntry} entry The asset entry to open or act upon.
   * @returns {Promise<void>} A promise that resolves when the action is complete.
   */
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
    switch (AssetKinds.ofType(entry.type).open) {
      case 'scene':
      case 'prefab':
        await this.svc.openScene(entry);
        return;
      case 'code':
        // Opened straight from the explorer: the script alone, in a window.
        this.svc.openScriptWindow(entry);
        return;
      case 'preview':
        await this.showPreview(entry);
        return;
      case 'listen':
        await this.listen(entry);
        return;
      case 'terrain':
        this.svc.openInTerrain(entry);
        return;
      case 'prop':
        this.svc.openProp(entry);
        return;
      case 'quality':
        this.openQualityProfiles();
        return;
      case 'project':
        this.settingsPages.open('project');
        return;
      case 'shadergraph':
        this.openShaderGraph({ id: entry.id, path: entry.path });
        return;
      case 'vscript':
        this.openVisualScript({ id: entry.id, path: entry.path });
        return;
      case 'animation':
        this.openAnimation(entry);
        return;
      case 'cubemap':
        this.openCubemap({ id: entry.id, path: entry.path });
        return;
      case 'shadernode':
        await this.openShaderNode({ id: entry.id, path: entry.path });
        return;
    }
    if (AssetPlacementService.isPlaceable(entry)) {
      await this.placeInScene(entry);
      return;
    }
    await this.svc.download(entry);
  }

  /** Opens a node made by the user in its window: the graph's for a subgraph, the GLSL's otherwise. */
  async openShaderNode(file: { id: string; path: string }): Promise<void> {
    const project = this.svc.projectId();
    if (!project) return;
    const node = await this.userNodes.read(project, file.id).catch(() => null);
    if (node?.graph) ShaderGraphWindow.open(this.windows, project, file, 'subgraph');
    else UserNodeWindow.open(this.windows, project, file);
  }

  /** Opens a shader graph in its window. */
  openShaderGraph(file: { id: string; path: string }): void {
    const project = this.svc.projectId();
    if (project) ShaderGraphWindow.open(this.windows, project, file);
  }

  /** Opens a cubemap in its window. */
  openCubemap(file: CubemapFileRef): void {
    const project = this.svc.projectId();
    if (project) CubemapWindow.open(this.windows, project, file);
  }

  /** Opens a clip in the Animation panel, on an entity of the scene that plays it. */
  openAnimation(entry: FileEntry): void {
    if (this.animation.openFile(TextureRefs.uri(entry.id))) this.editorState.footerTab.set('animation');
    else this.svc.notify(tr('info.animation_not_used', { name: entry.name }));
  }

  /** Opens the project's quality profiles: they are made there when it has none. */
  openQualityProfiles(): void {
    this.newMenuOpen.set(false);
    this.settingsPages.openQualityProfiles();
  }

  /**
   * Plays an audio file, or stops it when it is playing.
   * @param {FileEntry} entry The audio file.
   */
  async listen(entry: FileEntry): Promise<void> {
    const ok = await this.audioPreview.toggle(TextureRefs.uri(entry.id));
    if (!ok) this.svc.notify(tr('error.cannot_play', { name: entry.name }), 'error');
  }

  /**
   * Adds a prefab, a model (through its prefab) or a sound to the open scene.
   * @param {FileEntry} entry The file entry to place.
   * @returns {Promise<void>} A promise that resolves when placement is complete.
   */
  async placeInScene(entry: FileEntry): Promise<void> {
    try {
      const root = await this.placement.place(entry);
      if (root) this.svc.notify(tr('status.added_to_scene', { name: root.name }));
      // Placing a model may have made its prefab.
      if (ModelImportService.isImportable(entry.name)) await this.svc.refresh();
    } catch (err) {
      console.error(`Cannot place ${entry.name}`, err);
      this.svc.notify(tr('error.could_not_add', { name: entry.name, value1: (err as Error).message }), 'error');
    }
  }

  // ------------------------------------------------------------- model import

  /**
   * Imports multiple models as prefabs and updates the import reports.
   * @param {FileEntry[]} models An array of model file entries to import.
   * @returns {Promise<void>}
   */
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

  /**
   * Reimports a specific model using provided settings.
   * @param {{ report: ModelImportReport; settings: PrefabImportSettings }} params Object containing the report and settings.
   * @returns {Promise<void>}
   */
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

  /**
   * Places the prefab resulting from a model import into the scene.
   * @param {ModelImportReport} report The import report containing prefab information.
   * @returns {Promise<void>}
   */
  async placeImported(report: ModelImportReport): Promise<void> {
    const prefab = report.prefab ? this.svc.findFile(report.prefab.id) : undefined;
    if (prefab) await this.placeInScene(prefab);
  }

  /**
   * Closes the model import dialog and resets the report state.
   * @returns void
   */
  closeImport(): void {
    this.importReports.set(null);
    this.focus();
  }

  /**
   * Finds all models in the project that do not currently have an associated prefab.
   * @returns {Promise<FileEntry[]>} A promise resolving to an array of models without prefabs.
   */
  private async modelsWithoutPrefab(): Promise<FileEntry[]> {
    const models = this.svc.files().filter((f) => ModelImportService.isImportable(f.name) && !f.missing);
    const without: FileEntry[] = [];
    for (const m of models) if (!(await this.imports.prefabFor(m))) without.push(m);
    return without;
  }

  /**
   * Creates a prefab asset from a scene entity and saves it in the specified folder.
   * @param {string} entityId The UUID of the entity in the scene.
   * @param {string} folder The target folder path for the new prefab.
   * @returns {Promise<void>}
   */
  async createPrefabFromEntity(entityId: string, folder: string): Promise<void> {
    const projectId = this.svc.projectId();
    const entity = this.editor.scene?.objects.find((e) => e.uuid === entityId);
    if (!projectId || !entity) return;
    try {
      const data = this.animationPreview.atRest(() => Prefabs.fromEntity(entity));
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
      this.svc.notify(ErrorText.of(err, `Could not save ${entity.name} as a prefab.`), 'error');
    }
  }

  /**
   * Requests a thumbnail for a given file entry.
   * @param {FileEntry} file The file entry for which to request the thumbnail.
   * @returns {void}
   */
  onThumbVisible(file: FileEntry): void {
    const id = this.svc.projectId();
    if (!id) return;
    if (file.type === 'image') this.thumbs.request(id, file.id, file.sha256, file.size);
    else if (file.type === 'font') this.thumbs.request(id, file.id, file.sha256, file.size, false, true);
    else if (file.thumbnailAt) this.thumbs.request(id, file.id, file.thumbnailAt, 0, true);
    // A graph without its picture yet (from a template, or saved by an older editor) gets one.
    if (file.type === 'shadergraph' && !file.thumbnailAt) this.graphThumbs.ensure(id, { id: file.id, path: file.path });
  }

  // ----------------------------------------------------------------- preview

  /**
   * Opens a preview for an image file.
   * @param {FileEntry} file The image file entry.
   * @returns {Promise<void>}
   */
  async showPreview(file: FileEntry): Promise<void> {
    const id = this.svc.projectId();
    if (!id) return;
    try {
      const url = await this.thumbs.fullImageUrl(id, file.id);
      this.closePreview();
      this.preview.set({ name: file.name, url });
    } catch (err) {
      this.svc.notify(ErrorText.of(err, tr('error.could_not_open', { name: file.name })), 'error');
    }
  }

  /**
   * Revokes the object URL and clears the preview state.
   * @returns void
   */
  closePreview(): void {
    const p = this.preview();
    if (p) URL.revokeObjectURL(p.url);
    this.preview.set(null);
  }

  // ------------------------------------------------------------------ rename

  /**
   * Commits a rename operation for an asset entry.
   * @param {AssetEntry} entry The entry being renamed.
   * @param {string} base The new name base.
   * @returns {Promise<void>}
   */
  async commitRename(entry: AssetEntry, base: string): Promise<void> {
    if (this.svc.renaming() !== AssetTree.key(entry)) return;
    this.svc.renaming.set(null);
    const ok = await this.svc.rename(entry, base);
    if (!ok) {
      this.svc.renaming.set(AssetTree.key(entry));
      return;
    }
    this.focus();
    await this.svc.namingEnded(AssetTree.key(entry));
  }

  /**
   * Cancels the current rename operation.
   * @returns void
   */
  cancelRename(): void {
    const key = this.svc.renaming();
    this.svc.renaming.set(null);
    this.focus();
    if (key) void this.svc.namingEnded(key);
  }

  /**
   * Initiates the rename process for a specified asset entry.
   * @param {AssetEntry | undefined} entry The entry to rename, or undefined to cancel.
   * @returns void
   */
  startRename(entry: AssetEntry | undefined): void {
    if (!entry || this.svc.isLocked(entry) || this.svc.showTrash()) return;
    this.svc.select(AssetTree.key(entry));
    this.svc.renaming.set(AssetTree.key(entry));
  }

  // --------------------------------------------------------- script settings

  /**
   * Opens the settings of a script.
   * @param {FileEntry} file The script.
   */
  async openScriptSettings(file: FileEntry): Promise<void> {
    const id = this.svc.projectId();
    if (!id) return;
    try {
      this.scriptSettings.set(await this.scripts.load(id, file));
    } catch (err) {
      this.svc.notify(ErrorText.of(err, tr('error.could_not_open', { name: file.name })), 'error');
    }
  }

  /**
   * Saves a script's settings in its code and compiles the scripts with them.
   * @param {FileEntry} file The script.
   * @param {ScriptMetadata} metadata The new settings.
   */
  async saveScriptSettings(file: FileEntry, metadata: ScriptMetadata): Promise<void> {
    const id = this.svc.projectId();
    if (!id) return;
    this.scriptBusy.set(true);
    try {
      if (!(await this.scripts.save(id, file, metadata))) throw new Error();
      this.svc.scriptEdited(file.id);
    } catch (err) {
      this.svc.notify(ErrorText.of(err, tr('error.could_not_save_script_settings', { name: file.name })), 'error');
      return;
    } finally {
      this.scriptBusy.set(false);
    }
    this.closeScriptSettings();
    await this.svc.buildScripts();
  }

  /** Opens the user's library of packages. */
  openLibrary(): void {
    PackageLibraryWindow.open(this.windows);
  }

  /** The package is in the library: shows it there. */
  packageSaved(saved: PackageResponse): void {
    this.packaging.set(null);
    this.svc.notify(tr('status.package_saved', { name: saved.name, version: saved.version }));
    this.openLibrary();
  }

  /** Closes the package dialog. */
  closePackaging(): void {
    this.packaging.set(null);
    this.focus();
  }

  /** Closes the script settings. */
  closeScriptSettings(): void {
    this.scriptSettings.set(null);
    this.focus();
  }

  // ------------------------------------------------------------------- menus

  /**
   * Opens the context menu for selected items.
   * @param {EntryClick} event The click event containing the entry and event details.
   * @returns void
   */
  openItemMenu({ entry, event }: EntryClick): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.svc.selection().has(AssetTree.key(entry))) this.svc.select(AssetTree.key(entry));
    const targets = this.svc.selectedEntries();
    this.showMenu(event, this.itemActions(targets), targets, AssetPaths.parent(entry.path));
  }

  /**
   * Opens the context menu for the background area of the explorer.
   * @param {MouseEvent} event The mouse event where the background was clicked.
   * @returns void
   */
  openBackgroundMenu(event: MouseEvent): void {
    event.preventDefault();
    if (this.svc.showTrash()) {
      this.showMenu(event, [{ id: 'emptyTrash', label: tr('status.empty_trash'), icon: 'fa-trash', danger: true, disabled: !this.svc.trash().length }], [], '');
      return;
    }
    this.svc.clearSelection();
    this.showMenu(event, this.backgroundActions(), [], this.svc.currentFolder());
  }

  /**
   * Opens the context menu specific to a folder in the tree view.
   * @param {{ path: string; event: MouseEvent }} params Object containing the path and mouse event.
   * @returns void
   */
  openTreeMenu({ path, event }: { path: string; event: MouseEvent }): void {
    event.preventDefault();
    event.stopPropagation();
    if (path === '') {
      this.showMenu(event, this.backgroundActions(), [], '');
      return;
    }
    const entry: AssetEntry = { kind: 'folder', name: path.split('/').pop()!, path };
    this.showMenu(event, this.itemActions([entry]), [entry], AssetPaths.parent(path));
  }

  /**
   * Displays the context menu at the given coordinates with specified actions and targets.
   * @param {MouseEvent} event The mouse event providing coordinates.
   * @param {MenuAction[]} actions The list of actions available in the menu.
   * @param {AssetEntry[]} targets The entries the menu applies to.
   * @param {string} folder The folder context for the menu.
   * @returns void
   */
  private showMenu(event: MouseEvent, actions: MenuAction[], targets: AssetEntry[], folder: string): void {
    const box = this.root?.nativeElement.getBoundingClientRect();
    this.newMenuOpen.set(false);
    this.menu.set({ x: event.clientX - (box?.left ?? 0), y: event.clientY - (box?.top ?? 0), actions, targets, folder });
  }

  /**
   * Gets the default actions available when clicking on the background of the explorer.
   * @returns {MenuAction[]} An array of background menu actions.
   */
  private backgroundActions(): MenuAction[] {
    return [
      { id: 'newFolder', label: tr('menu.new_folder'), icon: 'fa-folder-plus' },
      { id: 'newScene', label: tr('menu.new_scene'), icon: 'fa-film' },
      { id: 'newScript', label: tr('menu.new_script'), icon: 'fa-file-code' },
      { id: 'newVisualScript', label: tr('menu.new_visual_script'), icon: 'fa-code-branch' },
      {
        id: 'newProp',
        label: tr('menu.new_prop'),
        icon: 'fa-tree',
        children: [
          { id: 'newPropTree', label: tr('menu.new_prop_tree'), icon: 'fa-tree' },
          { id: 'newPropGrass', label: tr('menu.new_prop_grass'), icon: 'fa-seedling' },
          { id: 'newPropStone', label: tr('menu.new_prop_stone'), icon: 'fa-circle' },
          { id: 'newPropRock', label: tr('menu.new_prop_rock'), icon: 'fa-mountain' },
        ],
      },
      {
        id: 'newShader',
        label: tr('menu.new_shader'),
        icon: 'fa-wand-magic-sparkles',
        children: [
          { id: 'newShaderGraph', label: tr('list.new_shader_graph'), icon: 'fa-diagram-project' },
          { id: 'newShaderSubgraph', label: tr('list.new_shader_subgraph'), icon: 'fa-cubes' },
          { id: 'newShaderNode', label: tr('list.new_shader_node'), icon: 'fa-puzzle-piece' },
        ],
      },
      { id: 'newMaterial', label: tr('menu.new_material'), icon: 'fa-palette' },
      { id: 'newCubemap', label: tr('menu.new_cubemap'), icon: 'fa-dice-d6' },
      { id: 'qualityProfiles', label: tr('menu.quality_profiles'), icon: 'fa-gauge-high' },
      { id: 'upload', label: tr('menu.upload_files'), icon: 'fa-upload', separator: true },
      { id: 'importAll', label: tr('menu.create_prefabs_for_3d_models'), icon: 'fa-cubes', disabled: !this.svc.files().some((f) => ModelImportService.isImportable(f.name)) },
      { id: 'refresh', label: tr('menu.refresh'), icon: 'fa-rotate', separator: true },
    ];
  }

  /**
   * Gets the context-specific actions available for selected asset entries.
   * @param {AssetEntry[]} targets The entries to which actions apply.
   * @returns {MenuAction[]} An array of item menu actions.
   */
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
    if (file && (file.type === 'prefab' || AudioEntities.isAudioFile(file))) actions.push({ id: 'place', label: tr('menu.add_to_scene'), icon: 'fa-plus' });
    if (single && this.svc.searching()) actions.push({ id: 'reveal', label: tr('menu.show_in_folder'), icon: 'fa-folder-open' });
    if (single?.kind === 'folder') {
      actions.push({ id: 'uploadHere', label: tr('menu.upload_here'), icon: 'fa-upload' });
    }
    if (file?.type === 'shadergraph') {
      actions.push({ id: 'newMaterialFromGraph', label: tr('menu.new_material_from_graph'), icon: 'fa-palette' });
    }
    if (file?.type === 'prop') actions.push({ id: 'prefabOfProp', label: tr('menu.create_prefab'), icon: 'fa-cube' });
    if (file && ModelImportService.isImportable(file.name)) {
      actions.push({ id: 'importModel', label: tr('menu.import_as_prefab'), icon: 'fa-cubes' });
    }
    if (file && ScriptSettingsService.applies(file)) {
      // The code editor has its own copy of the scripts: it would save over the settings.
      actions.push({ id: 'scriptSettings', label: tr('menu.script_settings'), icon: 'fa-sliders', disabled: this.editorState.centralView() === 'code' });
    }
    actions.push({ id: 'rename', label: tr('menu.rename'), icon: 'fa-pen', shortcut: 'F2', disabled: !single || anyLocked, separator: true });
    if (file) {
      actions.push({ id: 'duplicate', label: tr('menu.duplicate'), icon: 'fa-clone', shortcut: 'Ctrl+D', disabled: anyLocked });
      actions.push({ id: 'download', label: tr('menu.download'), icon: 'fa-download' });
      actions.push({ id: 'copyRef', label: tr('menu.copy_reference'), icon: 'fa-link' });
      actions.push({ id: 'usages', label: tr('menu.where_is_it_used'), icon: 'fa-diagram-project' });
    }
    actions.push({ id: 'createPackage', label: tr('menu.create_package'), icon: 'fa-box', disabled: anyLocked, separator: true });
    actions.push({ id: 'trash', label: tr('menu.move_to_trash'), icon: 'fa-trash', shortcut: 'Del', danger: true, disabled: anyLocked, separator: true });
    return actions;
  }

  /**
   * Provides a user-friendly label for an asset entry based on its type.
   * @param {AssetEntry} entry The asset entry.
   * @returns {string} The localized label.
   */
  private openLabel(entry: AssetEntry): string {
    if (entry.kind === 'folder') return tr('menu.open_folder');
    switch (AssetKinds.ofType(entry.type).open) {
      case 'scene': return tr('menu.open_scene');
      case 'prefab': return tr('menu.open_prefab_edit');
      case 'code': return tr('menu.open_code_editor');
      case 'preview': return tr('menu.preview');
      case 'listen': return tr('menu.listen');
      case 'terrain': return tr('menu.open_in_terrain');
      case 'prop': return tr('menu.open_in_prop_creator');
      case 'quality': return tr('menu.open_quality_profiles');
      case 'project': return tr('menu.open_project_settings');
      case 'shadergraph': return tr('menu.open_shader_graph');
      case 'vscript': return tr('menu.open_visual_script');
      case 'animation': return tr('menu.open_animation');
      case 'shadernode': return tr('menu.open_shader_node');
      case 'cubemap': return tr('menu.open_cubemap');
    }
    if (AssetPlacementService.isPlaceable(entry)) return tr('menu.add_to_scene');
    return tr('menu.download');
  }

  /**
   * Executes the action selected from the context menu.
   * @param {string} id The ID of the action to perform.
   * @returns {Promise<void>}
   */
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
          this.svc.navigate(AssetPaths.parent(first.path));
          this.svc.select(AssetTree.key(first));
        }
        break;
      case 'scriptSettings':
        if (first?.kind === 'file') await this.openScriptSettings(first);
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
      case 'createPackage':
        this.packaging.set(state.targets);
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
      case 'newVisualScript':
        this.goTo(state.folder);
        await this.newVisualScript();
        break;
      case 'newPropTree':
      case 'newPropGrass':
      case 'newPropStone':
      case 'newPropRock':
        this.goTo(state.folder);
        await this.svc.newProp(PROP_MENU[id]);
        break;
      case 'newShaderGraph':
      case 'newShaderSubgraph':
      case 'newShaderNode':
        this.goTo(state.folder);
        await this.newShader(SHADER_MENU[id]);
        break;
      case 'newMaterial':
        this.goTo(state.folder);
        await this.newMaterial();
        break;
      case 'newCubemap':
        this.goTo(state.folder);
        await this.newCubemap();
        break;
      case 'newMaterialFromGraph':
        if (first?.kind === 'file') await this.newMaterialFromGraph({ id: first.id, path: first.path });
        break;
      case 'qualityProfiles':
        this.openQualityProfiles();
        break;
      case 'upload':
        this.openUpload(undefined, state.folder);
        break;
      case 'uploadHere':
        if (first) this.openUpload(undefined, first.path);
        break;
      case 'refresh':
        await this.svc.refresh();
        break;
      case 'prefabOfProp':
        if (first?.kind === 'file') await this.prefabOfProp({ id: first.id, path: first.path });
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

  /**
   * Navigates the explorer to a specific folder, respecting current state constraints.
   * @param {string} folder The target folder path.
   * @returns void
   */
  private goTo(folder: string): void {
    if (this.svc.currentFolder() !== folder || this.svc.searching() || this.svc.showTrash()) this.svc.navigate(folder);
  }

  /**
   * Loads and notifies the user about the usage of a specific file.
   * @param {FileEntry} file The file whose usages are to be checked.
   * @returns {Promise<void>}
   */
  async showUsages(file: FileEntry): Promise<void> {
    const users = await this.svc.loadUsages(file);
    this.svc.notify(users.length ? tr('status.used_by', { name: file.name, value1: users.map((u) => u.path).join(', ') }) : tr('status.not_used_by_any_scene_2', { name: file.name }));
  }

  /**
   * Creates a new asset (folder, scene, script or prop) in the current directory.
   * @param {'folder' | 'scene' | 'script' | PropCategory} kind The type of asset to create.
   * @returns {Promise<void>}
   */
  async onNew(kind: 'folder' | 'scene' | 'script' | 'vscript' | ShaderKind | 'material' | 'cubemap' | PropCategory): Promise<void> {
    this.newMenuOpen.set(false);
    if (this.svc.searching() || this.svc.showTrash()) this.svc.navigate(this.svc.currentFolder());
    if (kind === 'folder') await this.svc.newFolder();
    if (kind === 'scene') await this.svc.newScene();
    if (kind === 'script') await this.svc.newScript();
    if (kind === 'vscript') await this.newVisualScript();
    if (kind === 'tree' || kind === 'grass' || kind === 'stone' || kind === 'rock') await this.svc.newProp(kind);
    if (kind === 'shadergraph' || kind === 'shadernode' || kind === 'shadersubgraph') await this.newShader(kind);
    if (kind === 'material') await this.newMaterial();
    if (kind === 'cubemap') await this.newCubemap();
  }

  /** Makes a visual script in the current folder (or Scripts/), and opens it. */
  private async newVisualScript(): Promise<void> {
    const created = await this.svc.newVisualScript();
    if (created) this.openVisualScript(created);
  }

  /** Opens a visual script in its window. */
  private openVisualScript(file: { id: string; path: string }): void {
    const project = this.svc.projectId();
    if (project) VisualScriptWindow.open(this.windows, project, file);
  }

  /** Makes a shader graph, or a node for them, in the current folder, and opens it. */
  private async newShader(kind: ShaderKind): Promise<void> {
    if (kind === 'shadergraph') {
      const created = await this.svc.newShaderGraph();
      if (created) this.openShaderGraph(created);
      return;
    }
    const created = await this.svc.newShaderNode(kind === 'shadersubgraph');
    if (created) await this.openShaderNode(created);
  }

  /** Makes a cubemap in the current folder (or the textures' folder), and opens it. */
  private async newCubemap(): Promise<void> {
    const projectId = this.svc.projectId();
    if (!projectId) return;
    const name = tr('list.new_cubemap');
    try {
      const created = await this.cubemapFiles.create(projectId, this.svc.currentFolder(), name);
      this.svc.navigate(AssetPaths.parent(created.path));
      this.svc.select(created.id);
      this.openCubemap(created);
    } catch (err) {
      this.svc.notify(tr('error.create_asset_failed', { name: `${name}.cubemap` }), 'error');
      console.error(err);
    }
  }

  /** Makes a lit material file in the current folder (or the materials' folder). */
  private async newMaterial(): Promise<void> {
    await this.makeMaterial(this.svc.currentFolder(), tr('list.new_material'), new LitMaterial());
  }

  /** Makes a prefab of a terrain detail, beside it. */
  private async prefabOfProp(file: PropFile): Promise<void> {
    const projectId = this.svc.projectId();
    if (!projectId) return;
    try {
      const made = await this.propPrefabs.create(projectId, file);
      if (!made) return this.svc.notify(tr('error.prop_not_baked', { name: file.path.split('/').pop() ?? file.path }), 'error');
      await this.svc.refresh();
      this.svc.select(made.id);
      this.svc.notify(tr('status.prefab_created', { path: made.path }));
    } catch (err) {
      this.svc.notify(ErrorText.of(err, tr('error.prefab_not_created', { name: file.path })), 'error');
    }
  }

  /** Makes a material file drawn by a shader graph, beside the graph. */
  private async newMaterialFromGraph(graph: { id: string; path: string }): Promise<void> {
    const projectId = this.svc.projectId();
    if (!projectId) return;
    const compiled = await this.shaderGraphFiles.compiledOf(projectId, graph.path).catch(() => null);
    if (!compiled) {
      this.svc.notify(tr('error.graph_not_compiled', { name: graph.path.split('/').pop() ?? graph.path }), 'error');
      return;
    }
    const material = new GraphMaterial();
    material.graphUri = compiled.uri;
    const name = (graph.path.split('/').pop() ?? '').replace(/\.shadergraph$/i, '');
    await this.makeMaterial(AssetPaths.parent(graph.path), name, material);
  }

  private async makeMaterial(folder: string, name: string, material: LitMaterial): Promise<void> {
    const projectId = this.svc.projectId();
    if (!projectId) return;
    try {
      const created = await this.materialFiles.create(projectId, folder, name, material);
      this.svc.navigate(AssetPaths.parent(created.path));
      this.svc.select(created.id);
    } catch (err) {
      this.svc.notify(tr('error.create_asset_failed', { name: `${name}.mat` }), 'error');
      console.error(err);
    }
  }

  // ------------------------------------------------------------------ upload

  /**
   * Opens the file upload dialog, either for the current folder or a specified one.
   * @param {Promise<DroppedFiles>} files Dropped files to start with, if any.
   * @param {string} folder The target folder path for the upload.
   * @returns {void}
   */
  openUpload(files?: Promise<DroppedFiles>, folder = this.svc.currentFolder()): void {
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
        const models = uploaded.filter((f) => ModelImportService.isImportable(f.name));
        if (summary.importModels && models.length) await this.importModels(models);
        if (uploaded.some((f) => ScriptPaths.isScript({ virtualPath: f.path }))) await this.svc.buildScripts();
      });
  }

  // ----------------------------------------------------------- drag and drop

  /**
   * Sets up drag data when an item starts being dragged.
   * @param {{ entry: AssetEntry; event: DragEvent }} params Drag start event details.
   * @returns void
   */
  onItemDragStart({ entry, event }: { entry: AssetEntry; event: DragEvent }): void {
    if (!this.svc.selection().has(AssetTree.key(entry))) this.svc.select(AssetTree.key(entry));
    AssetDrag.set(event, this.svc.selectedEntries());
  }

  /**
   * Handles dropping items onto a folder (tile, tree row or breadcrumb).
   * @param {{ folder: string; event: DragEvent }} params Drop event details.
   * @returns {Promise<void>}
   */
  async onDropOnFolder({ folder, event }: { folder: string; event: DragEvent }): Promise<void> {
    this.resetDesktopDrag();
    const entityId = AssetDrag.entityId(event);
    if (entityId) {
      await this.createPrefabFromEntity(entityId, folder);
      return;
    }
    if (AssetDrag.hasFiles(event) && !AssetDrag.hasEntries(event)) {
      this.openUpload(DroppedFilesReader.read(event.dataTransfer), folder);
      return;
    }
    const keys = new Set(AssetDrag.keys(event));
    if (!keys.size) return;
    const entries = this.svc.entries().filter((e) => keys.has(AssetTree.key(e)));
    await this.svc.move(entries, folder);
  }

  /**
   * Handles drag over events on the breadcrumb navigation.
   * @param {DragEvent} event The drag event.
   * @returns void
   */
  onCrumbDragOver(event: DragEvent): void {
    if (!AssetDrag.folderAccepts(event)) return;
    event.preventDefault();
    event.stopPropagation();
  }

  /**
   * Handles drag enter event on the root area (used to track desktop drag).
   * @param {DragEvent} event The drag event.
   * @returns void
   */
  onRootDragEnter(event: DragEvent): void {
    if (!AssetDrag.hasFiles(event)) return;
    this.dragDepth++;
    this.desktopDrag.set(true);
  }

  /**
   * Handles drag leave event on the root area (used to track desktop drag).
   * @param {DragEvent} event The drag event.
   * @returns void
   */
  onRootDragLeave(event: DragEvent): void {
    if (!AssetDrag.hasFiles(event)) return;
    this.dragDepth = Math.max(0, this.dragDepth - 1);
    if (!this.dragDepth) this.desktopDrag.set(false);
  }

  /**
   * Handles drag over event on the root area, setting the drop effect.
   * @param {DragEvent} event The drag event.
   * @returns void
   */
  onRootDragOver(event: DragEvent): void {
    if ((!AssetDrag.hasFiles(event) && !AssetDrag.hasEntity(event)) || this.svc.showTrash()) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
  }

  /**
   * Handles dropping items onto the root area of the explorer.
   * @param {DragEvent} event The drag event.
   * @returns {void}
   */
  onRootDrop(event: DragEvent): void {
    const entityId = AssetDrag.entityId(event);
    if (entityId && !this.svc.showTrash()) {
      event.preventDefault();
      this.createPrefabFromEntity(entityId, this.svc.searching() ? '' : this.svc.currentFolder());
      return;
    }
    if (!AssetDrag.hasFiles(event)) return;
    event.preventDefault();
    this.resetDesktopDrag();
    if (AssetDrag.hasEntries(event) || this.svc.showTrash()) return;
    this.openUpload(DroppedFilesReader.read(event.dataTransfer), this.svc.searching() ? '' : this.svc.currentFolder());
  }

  /**
   * Resets the internal drag tracking state.
   * @returns void
   */
  private resetDesktopDrag(): void {
    this.dragDepth = 0;
    this.desktopDrag.set(false);
  }

  // ---------------------------------------------------------------- keyboard

  /**
   * Focuses the root element of the explorer.
   * @returns void
   */
  focus(): void {
    this.root?.nativeElement.focus({ preventScroll: true });
  }

  /**
   * Handles keyboard input events within the explorer.
   * @param {KeyboardEvent} event The keyboard event.
   * @returns void
   */
  onKeydown(event: KeyboardEvent): void {
    if (this.svc.renaming() || this.preview() || this.importReports()) {
      // The preview handles its own keys (Escape closes it).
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
      // Keep editor shortcuts (play, gizmos...) from seeing keys meant for the explorer.
      event.stopPropagation();
    }
  }

  /**
   * Calculates the number of columns in the grid view based on tile positioning.
   * @returns {number} The calculated number of columns, minimum 1.
   */
  private gridColumns(): number {
    const tiles = this.root?.nativeElement.querySelectorAll<HTMLElement>('.tile');
    if (!tiles?.length) return 1;
    const top = tiles[0].offsetTop;
    let cols = 0;
    while (cols < tiles.length && tiles[cols].offsetTop === top) cols++;
    return Math.max(1, cols);
  }

  /**
   * Scrolls the currently selected element into the viewport.
   * @returns void
   */
  private scrollSelectionIntoView(): void {
    setTimeout(() => this.root?.nativeElement.querySelector('.selected')?.scrollIntoView({ block: 'nearest' }));
  }

  // ------------------------------------------------------------------ toolbar

  /**
   * Sets the search query in the explorer service.
   * @param {string} value The search string.
   * @returns void
   */
  onSearch(value: string): void {
    this.svc.query.set(value);
    if (value) this.svc.showTrash.set(false);
    this.svc.clearSelection();
  }

  /**
   * Toggles the visibility of the "New Asset" menu.
   * @param {MouseEvent} event The mouse event.
   * @returns void
   */
  toggleNewMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.menu.set(null);
    this.newMenuOpen.update((v) => !v);
  }

  /**
   * Toggles the view between the docked footer panel and a floating window.
   * @returns void
   */
  toggleDock(): void {
    if (this.docked()) {
      this.settings.settings.workspace.footerTab = 'console';
      this.settings.saveSettings();
      this.editorState.footerTab.set('console');
      this.windows.openOnce({ component: AssetsExplorerComponent, kind: 'assets', title: tr('title.asset_explorer'), iconName: 'fa-folder', footer: '' });
    } else {
      AssetsExplorerComponent.showDocked(this.settings, this.windows, this.editor, this.editorState);
    }
  }

  /**
   * Handles a click on the background area of the explorer panel.
   * @returns void
   */
  onBackgroundClick(): void {
    this.focus();
    this.svc.clearSelection();
    this.newMenuOpen.set(false);
  }

  /**
   * Starts the resizing interaction for the asset tree panel.
   * @param {MouseEvent} event The mouse event initiating the drag.
   * @returns void
   */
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

  /**
   * Utility function to join paths.
   * @type {Function}
   */
  readonly joinPath = AssetPaths.join;

  /**
   * Opens the Asset Explorer docked in the footer (View → Asset Explorer).
   * @param settings The service managing editor settings.
   * @param windows The service managing application windows.
   * @param editor The main editor service instance.
   * @param state The service managing the global editor state.
   * @returns void
   */
  static showDocked(settings: EditorSettingsService, windows: WindowService, editor: EditorService, state: EditorStateService): void {
    settings.settings.workspace.showFooter = true;
    settings.settings.workspace.footerTab = 'assets';
    settings.saveSettings();
    state.footerTab.set('assets');
    windows.closeByComponent(AssetsExplorerComponent);
    setTimeout(() => editor.requestCanvasResize(), 30);
  }
}