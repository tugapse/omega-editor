import {
  Component,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  inject,
  effect,
  HostListener,
  signal,
  ChangeDetectorRef,
  OnInit,
  ChangeDetectionStrategy,
  Input,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { Icon } from "src/app/components/icon/icon";
import { AssetCodeService, ScriptFile } from "../asset-code.service";
import { WorkspaceNode, FileContentResult } from "../asset-code.models";
import { BrowserCompilerService } from "../browser-compiler.service";
import { ENTRY_SCRIPT, ScriptPaths } from "../script-paths";
import { EditorStateService } from "@editor/core/editor-state.service";
import { Subscription } from "rxjs";
import { LoadingService } from "src/app/services/loading.service";
import { ActivatedRoute, Router } from "@angular/router";
import { EditorReuseStrategy } from "src/app/routing/editor-reuse.strategy";
import { WindowService } from "@editor/shell/window/window.service";
import { ConfirmationService } from "src/app/services/confirmation.service";
import { PopOutService } from "@editor/shell/pop-out/pop-out.service";
import { WorkspaceLayoutService } from "@editor/shell/docking/workspace-layout.service";
import { PaneResizer } from "@editor/shell/workspace/pane-resizer";
import { CODE_WINDOW_KIND } from "../code-window.guard";
import { MonacoService } from "../monaco.service";
import { scoped } from '../../i18n/i18n';
import { ScriptTemplates } from "../script-templates";

const tr = scoped('code_editor.editor.code_editor');

/**
 * @interface EditorTab
 * @description Defines the structure for a single tab within the code editor workspace.
 */
export interface EditorTab {
  file: FileContentResult;
  isDirty: boolean;
  model: any;
  listener: any;
}

/**
 * @interface ToastMessage
 * @description Defines the structure for a transient notification message displayed to the user.
 */
export interface ToastMessage {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

/**
 * @component CodeWorkspaceComponent
 * @description Manages the entire code editing environment, including file loading, tab management,
 * Monaco editor integration, and workspace compilation/saving for a given project.
 * @author JARVIS
 */
@Component({
  selector: "app-omega-code-workspace",
  standalone: true,
  imports: [CommonModule, Icon, PaneResizer],
  templateUrl: "./code-editor.component.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ["./code-editor.component.scss"],
})
export class CodeWorkspaceComponent
  implements AfterViewInit, OnInit, OnDestroy
{
  protected readonly tr = tr;

  /** In a window of the editor instead of on its own page. */
  @Input() windowed = false;
  /** The scene the code editor was opened from; null when opened from the project's page. */
  protected returnScene: string | null = null;

  @ViewChild("monacoContainer") monacoContainer!: ElementRef;

  private codeService = inject(AssetCodeService);
  private monacoService = inject(MonacoService);
  private compiler = inject(BrowserCompilerService);
  private editorState = inject(EditorStateService);
  private cdr = inject(ChangeDetectorRef);
  private loadingService = inject(LoadingService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private windows = inject(WindowService);
  private confirmation = inject(ConfirmationService);
  private popOut = inject(PopOutService);
  protected layout = inject(WorkspaceLayoutService);
  private parkedEditor = inject(EditorReuseStrategy);

  private subscriptions = new Subscription();
  public projectId!: string;
  public rootNode: WorkspaceNode | null = null;
  /** Paths of the folders the user closed in the tree; kept across tree rebuilds. */
  private collapsedFolders = new Set<string>();
  /** Every script of the project; each has a Monaco model so imports between files type-check. */
  private scripts: ScriptFile[] = [];
  private engineTypingsLoaded = false;

  public tabs: EditorTab[] = [];
  public activeTab: EditorTab | null = null;

  public isSaving = false;
  public isCompiling = false;
  public compileStatus: "idle" | "success" | "error" = "idle";
  public toasts = signal<ToastMessage[]>([]);
  private nextToastId = 0;

  public errorCount = 0;
  public warningCount = 0;

  public contextMenuVisible = false;
  public contextMenuX = 0;
  public contextMenuY = 0;
  public selectedContextMenuNode: WorkspaceNode | null = null;

  /**
   * @hostListener contextmenu
   * @description Prevents the default context menu from appearing on the entire document.
   * @param event The mouse event object.
   */
  @HostListener("contextmenu", ["$event"])
  onGlobalContextMenu(event: MouseEvent): void {
    event.preventDefault();
  }

  /**
   * @hostListener document:click
   * @description Closes the context menu when the user clicks anywhere on the document.
   */
  @HostListener("document:click")
  closeContextMenu(): void {
    this.contextMenuVisible = false;
  }

  /**
   * @hostListener window:beforeunload
   * @description Displays a confirmation prompt if there are unsaved changes before the user navigates away.
   * @param event The beforeunload event object.
   */
  @HostListener("window:beforeunload", ["$event"])
  unloadNotification(event: BeforeUnloadEvent): void {
    if (this.hasUnsavedChanges()) {
      event.preventDefault();
    }
  }

  constructor() {
    effect(() => {
      const project = this.editorState.activeProject();
      if (project?.id) {
        this.projectId = project.id;
        if (this.monacoService.isEditorReady()) {
          this.closeAllTabsWithoutCheck();
          this.disposeWorkspaceModels();
          this.loadWorkspaceTree();
          this.loadIntelliSenseDefinitions();
        }
      } else {
        this.projectId = "";
        this.rootNode = null;
        this.closeAllTabsWithoutCheck();
        this.disposeWorkspaceModels();
        this.monacoService.setModel(null);
      }
    });
  }

  /**
   * @method ngOnInit
   * @description Initializes the component, checks route parameters for project ID, and sets up the initial state.
   */
  ngOnInit(): void {
    // In a window, the scene stays usable meanwhile.
    if (!this.windowed) this.loadingService.show();

    // Opened directly at /code/:project (e.g. from the project page): the
    // active project is otherwise only set by the scene editor.
    const routeProjectId = this.route.snapshot.paramMap.get("project");
    if (this.windowed) return;
    this.returnScene = this.route.snapshot.queryParamMap.get("scene") ?? (routeProjectId ? this.parkedEditor.sceneOf(routeProjectId) : null);
    this.editorState.setCentralView("code");
    const active = this.editorState.activeProject();
    if (routeProjectId && active?.id !== routeProjectId) {
      this.editorState.setActiveProject({
        id: routeProjectId,
        scene: "",
        config: {},
      });
    } else if (!routeProjectId && !active?.id) {
      this.loadingService.hide();
    }
  }

  /**
   * @method ngAfterViewInit
   * @description Called after the component's view has been initialized. Loads necessary Monaco dependencies.
   */
  ngAfterViewInit(): void {
    this.monacoService.loadDependencies(() => {
      this.initMonacoInstance();
    });
  }

  /**
   * @method showToast
   * @description Displays a temporary notification toast message to the user.
   * @param message The content of the toast message.
   * @param type The type of the toast ("success", "error", or "info"). Defaults to "info".
   */
  private showToast(
    message: string,
    type: "success" | "error" | "info" = "info",
  ): void {
    const id = this.nextToastId++;
    this.toasts.update((current) => [...current, { id, message, type }]);
    setTimeout(
      () => {
        this.toasts.update((current) => current.filter((t) => t.id !== id));
      },
      type === "error" ? 6000 : 4000,
    );
  }

  /**
   * @method initMonacoInstance
   * @description Sets up the Monaco editor instance, registers content change listeners, and loads the workspace if a project is active.
   */
  private initMonacoInstance(): void {
    this.monacoService.createEditor(
      this.monacoContainer.nativeElement,
      () => {
        this.saveCurrentChanges();
      },
      (errors, warnings) => {
        this.errorCount = errors;
        this.warningCount = warnings;
        this.cdr.detectChanges();
      },
    );

    if (this.projectId) {
      this.loadWorkspaceTree();
      this.loadIntelliSenseDefinitions();
    }
  }

  /**
   * @method loadIntelliSenseDefinitions
   * @description Fetches engine typings from the code service and updates Monaco's IntelliSense definitions for the engine module.
   * @returns {Promise<void>} A promise that resolves when typings are loaded or an error occurs.
   */
  public async loadIntelliSenseDefinitions(): Promise<void> {
    if (this.engineTypingsLoaded) return;
    try {
      const rawDeclarations = await this.codeService.engineTypings();
      this.monacoService.updateIntelliSenseDefinitions(
        "file:///node_modules/@types/omega-game-engine/index.d.ts",
        `declare module 'omega-game-engine' {\n${rawDeclarations}\n}`,
      );
      this.engineTypingsLoaded = true;
    } catch (err) {
      console.error("Failed to load the engine typings:", err);
    }
  }

  /**
   * @method loadWorkspaceTree
   * @description Loads the entire project structure (scripts) from the code service, initializes Monaco models for each script, and refreshes the workspace tree view.
   * @returns {Promise<void>} A promise that resolves when the workspace tree is loaded.
   */
  public async loadWorkspaceTree(): Promise<void> {
    if (!this.projectId) return;
    const projectId = this.projectId;
    try {
      const scripts = await this.codeService.loadWorkspace(projectId);
      if (projectId !== this.projectId) return;
      this.scripts = scripts;
      for (const script of scripts) {
        this.monacoService.createOrGetModel(ScriptPaths.toVirtual(script.path), script.content, "typescript");
      }
      this.refreshTree();

      if (this.tabs.length === 0) {
        const first = this.scripts.find((f) => f.path === ENTRY_SCRIPT) ?? this.scripts[0];
        if (first) this.openScript(first);
      }
    } catch (err) {
      console.error(err);
      this.showToast(tr('status.could_not_load_scripts'), "error");
    } finally {
      this.loadingService.hide();
      this.cdr.detectChanges();
    }
  }

  /**
   * @method refreshTree
   * @description Rebuilds the hierarchical workspace tree structure based on the current list of loaded scripts.
   */
  private refreshTree(): void {
    this.rootNode = ScriptPaths.tree(this.scripts.map((f) => f.path));
    this.cdr.detectChanges();
  }

  /** Whether a folder of the tree shows its children. */
  public isFolderOpen(node: WorkspaceNode): boolean {
    return !node.relativePath || !this.collapsedFolders.has(node.relativePath);
  }

  /** Opens a closed folder of the tree, or closes an open one. */
  public toggleFolder(node: WorkspaceNode): void {
    if (!node.relativePath) return;
    if (this.collapsedFolders.has(node.relativePath)) this.collapsedFolders.delete(node.relativePath);
    else this.collapsedFolders.add(node.relativePath);
    this.cdr.detectChanges();
  }

  /**
   * @method handleNodeClick
   * @description Handles a click event on a node in the workspace tree, opening the corresponding script if it is a file.
   * @param node The WorkspaceNode clicked.
   */
  public handleNodeClick(node: WorkspaceNode): void {
    if (node.isDirectory) {
      this.toggleFolder(node);
      return;
    }
    if (!this.projectId) return;
    const script = this.scripts.find((f) => f.path === node.relativePath);
    if (script) this.openScript(script);
    this.cdr.detectChanges();
  }

  /**
   * @method openScript
   * @description Opens a specific script file in the editor. If a tab for the file already exists, it selects that tab; otherwise, it creates a new one.
   * @param script The ScriptFile object to open.
   */
  private openScript(script: ScriptFile): void {
    const existingTab = this.tabs.find((t) => t.file.path === script.path);
    if (existingTab) {
      this.selectTab(existingTab);
      return;
    }
    this.createNewTab({ path: script.path, content: script.content, language: "typescript" });
  }

  /**
   * @method createNewTab
   * @description Creates a new editor tab for a given file content result, initializes the Monaco model, and sets up content change listeners.
   * @param fileResult The FileContentResult containing path, content, and language.
   */
  private createNewTab(fileResult: FileContentResult): void {
    const targetModel = this.monacoService.createOrGetModel(
      ScriptPaths.toVirtual(fileResult.path),
      fileResult.content,
      fileResult.language,
    );

    const newTab: EditorTab = {
      file: fileResult,
      isDirty: false,
      model: targetModel,
      listener: null,
    };

    newTab.listener = targetModel.onDidChangeContent(() => {
      if (!newTab.isDirty) {
        newTab.isDirty = true;
        this.cdr.detectChanges();
      }
    });

    this.tabs.push(newTab);
    this.selectTab(newTab);
  }

  /**
   * @method selectTab
   * @description Switches the active editor tab and updates the Monaco editor view to display the selected tab's model.
   * @param tab The EditorTab to make active.
   */
  public selectTab(tab: EditorTab): void {
    this.activeTab = tab;
    this.monacoService.setModel(tab.model);
  }

  /**
   * @method closeTab
   * @description Closes a specific tab after prompting the user if there are unsaved changes.
   * @param event The mouse event to stop propagation.
   * @param tabToClose The tab instance to close.
   */
  public async closeTab(event: MouseEvent, tabToClose: EditorTab): Promise<void> {
    event.stopPropagation();

    if (tabToClose.isDirty) {
      const confirmClose = await this.confirmation.confirmDiscard(
        tr('question.discard_changes', { path: tabToClose.file.path }),
      );
      if (!confirmClose) return;
    }

    this.forceCloseTab(tabToClose);
    this.cdr.markForCheck();
  }

  /**
   * @method forceCloseTab
   * @description Performs the actual closing of a tab, disposing of its listener and reverting content if it was dirty.
   * @param tabToClose The tab instance to close.
   */
  private forceCloseTab(tabToClose: EditorTab): void {
    tabToClose.listener?.dispose();
    // The model stays (other scripts may import it); discarded edits are reverted.
    if (tabToClose.isDirty && !tabToClose.model?.isDisposed()) {
      tabToClose.model.setValue(tabToClose.file.content);
    }

    const index = this.tabs.indexOf(tabToClose);
    this.tabs = this.tabs.filter((t) => t !== tabToClose);

    if (this.activeTab === tabToClose) {
      if (this.tabs.length > 0) {
        const nextTab = this.tabs[Math.min(index, this.tabs.length - 1)];
        this.selectTab(nextTab);
      } else {
        this.activeTab = null;
        this.monacoService.setModel(null);
      }
    }
  }

  /**
   * @method closeAllTabsWithoutCheck
   * @description Clears all open tabs and disposes of their associated listeners and models.
   */
  private closeAllTabsWithoutCheck(): void {
    this.tabs.forEach((t) => t.listener?.dispose());
    this.tabs = [];
    this.activeTab = null;
  }

  /**
   * @method disposeWorkspaceModels
   * @description Disposes of all Monaco models associated with the current scripts and clears the script list.
   */
  private disposeWorkspaceModels(): void {
    this.scripts.forEach((f) => this.monacoService.disposeModel(ScriptPaths.toVirtual(f.path)));
    this.scripts = [];
  }

  /**
   * @method hasUnsavedChanges
   * @description Checks if any currently open tabs have unsaved modifications.
   * @returns {boolean} True if at least one tab is dirty.
   */
  public hasUnsavedChanges(): boolean {
    return this.tabs.some((t) => t.isDirty);
  }

  /** Whether the page may be left; asks first when there are unsaved scripts. */
  public canLeave(): boolean | Promise<boolean> {
    return !this.hasUnsavedChanges() || this.confirmation.confirmDiscard(tr('question.unsaved_changes_go_back'));
  }

  /** A window asks before it closes. */
  public canClose(): boolean | Promise<boolean> {
    return !this.hasUnsavedChanges() || this.confirmation.confirmDiscard(tr('question.unsaved_changes_close'));
  }

  /** Opens the code editor in a browser window of its own, beside the scene. Call it from a click. */
  static async openWindow(windows: WindowService, popOut: PopOutService): Promise<void> {
    if (windows.focusKind(CODE_WINDOW_KIND)) return;
    const id = windows.open({
      component: CodeWorkspaceComponent, kind: CODE_WINDOW_KIND, title: tr('title.window'), iconName: 'fa-code', footer: '', inputs: { windowed: true },
    });
    await popOut.open(id);
  }

  /** Leaves this page for the scene, with the code in a window of its own. */
  protected async moveToWindow(): Promise<void> {
    if (await this.goBack()) await CodeWorkspaceComponent.openWindow(this.windows, this.popOut);
  }

  /** Goes back to the scene it was opened from, or to the project's page. */
  public triggerGoBack(): void {
    void this.goBack();
  }

  private goBack(): Promise<boolean> {
    const project = this.editorState.activeProject()?.id;
    return this.router.navigate(this.returnScene ? ["/editor", project, this.returnScene] : ["/home", project]);
  }

  /**
   * @method openContextMenu
   * @description Opens the context menu at the specified coordinates for a given workspace node.
   * @param event The mouse event object.
   * @param node The WorkspaceNode that triggered the context menu.
   */
  public openContextMenu(event: MouseEvent, node: WorkspaceNode): void {
    event.preventDefault();
    event.stopPropagation();

    this.contextMenuVisible = true;
    // From the workspace's corner: in a window it is not the page's.
    const root = (event.currentTarget as HTMLElement).closest(".workspace-root")!.getBoundingClientRect();
    this.contextMenuX = event.clientX - root.left;
    this.contextMenuY = event.clientY - root.top;
    this.selectedContextMenuNode = node;
  }

  /**
   * @method triggerCreateFileAtRoot
   * @description Prompts the user for a name and creates a new script file directly at the root of the project.
   */
  public triggerCreateFileAtRoot(): void {
    const fileName = prompt(tr('prompt.new_script_name_root'));
    if (fileName) this.createScript(fileName);
  }

  /**
   * @method triggerCreateFileInFolder
   * @description Prompts the user for a name and creates a new script file within the directory of the selected node.
   */
  public triggerCreateFileInFolder(): void {
    const node = this.selectedContextMenuNode;
    if (!node) return;
    const fileName = prompt(tr('prompt.new_script_name_folder'));
    if (!fileName) return;
    const folder = node.isDirectory ? node.relativePath : node.relativePath.split("/").slice(0, -1).join("/");
    this.createScript(folder ? `${folder}/${fileName}` : fileName);
  }

  /**
   * @method createScript
   * @description Creates a new script file in the project, saves it to the backend, updates the local state, and opens the new tab.
   * @param input The full path/name of the script to create.
   * @returns {Promise<void>}
   */
  private async createScript(input: string): Promise<void> {
    if (!this.projectId) return;
    const path = ScriptPaths.normalize(input);
    if (!path) {
      this.showToast(tr('error.invalid_script_name', { input: input }), "error");
      return;
    }
    if (this.scripts.some((f) => f.path === path)) {
      this.showToast(tr('error.script_already_exists', { path: ScriptPaths.toVirtual(path) }), "error");
      return;
    }
    try {
      const content = ScriptTemplates.create(path === ENTRY_SCRIPT ? "game" : "behaviour", ScriptPaths.className(path));
      const script = await this.codeService.createScript(this.projectId, path, content);
      this.scripts.push(script);
      this.monacoService.createOrGetModel(ScriptPaths.toVirtual(path), content, "typescript");
      this.refreshTree();
      this.openScript(script);
    } catch (err) {
      console.error(err);
      this.showToast(tr('error.could_not_create_script', { path: path }), "error");
    }
  }

  /**
   * @method triggerDeleteNode
   * @description Deletes a script or a folder structure (and all contained scripts) from the project, after confirmation.
   * @param event The mouse event, if provided.
   * @param node The WorkspaceNode to delete.
   * @returns {Promise<void>}
   */
  public async triggerDeleteNode(event: MouseEvent | null, node: WorkspaceNode): Promise<void> {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (!this.projectId) return;

    const doomed = node.isDirectory
      ? this.scripts.filter((f) => f.path.startsWith(node.relativePath ? `${node.relativePath}/` : ""))
      : this.scripts.filter((f) => f.path === node.relativePath);
    if (doomed.length === 0) return;
    if (!(await this.confirmation.confirmAction(tr('question.delete_node_confirmation', { value1: doomed.length === 1 ? ScriptPaths.toVirtual(doomed[0].path) : `${doomed.length} scripts in ${node.name}` })))) return;

    try {
      for (const script of doomed) {
        await this.codeService.deleteScript(this.projectId, script);
        const deadTab = this.tabs.find((t) => t.file.path === script.path);
        if (deadTab) this.forceCloseTab(deadTab);
        this.monacoService.disposeModel(ScriptPaths.toVirtual(script.path));
        this.scripts = this.scripts.filter((f) => f !== script);
      }
    } catch (err) {
      console.error(err);
      this.showToast(tr('error.could_not_delete_script'), "error");
    }
    this.refreshTree();
  }

  /**
   * @method triggerDeleteNodeFromMenu
   * @description Triggers the deletion process using the currently selected context menu node.
   */
  public triggerDeleteNodeFromMenu(): void {
    if (this.selectedContextMenuNode) {
      this.triggerDeleteNode(null, this.selectedContextMenuNode);
    }
  }

  /**
   * @method saveCurrentChanges
   * @description Iterates over all dirty tabs, saves their current content to the backend, and then triggers a full workspace compilation.
   * @returns {Promise<void>}
   */
  public async saveCurrentChanges(): Promise<void> {
    if (!this.monacoService.isEditorReady() || !this.projectId || this.isSaving) return;

    this.isSaving = true;
    this.compileStatus = "idle";
    try {
      for (const tab of this.tabs.filter((t) => t.isDirty)) {
        const script = this.scripts.find((f) => f.path === tab.file.path);
        if (!script) continue;
        const text = tab.model.getValue();
        try {
          await this.codeService.saveScript(this.projectId, script, text);
          tab.file.content = text;
          tab.isDirty = false;
        } catch (err) {
          console.error(err);
          this.showToast(tr('error.could_not_save_script', { path: tab.file.path }), "error");
          return;
        }
      }
    } finally {
      this.isSaving = false;
      this.cdr.detectChanges();
    }
    await this.executeWorkspaceCompilation();
  }

  /**
   * @method executeWorkspaceCompilation
   * @description Performs type checking across all scripts using Monaco's TS worker, and then bundles the code using the compiler service.
   * @returns {Promise<void>}
   */
  private async executeWorkspaceCompilation(): Promise<void> {
    if (!this.projectId || this.isCompiling) return;
    const projectId = this.projectId;
    this.isCompiling = true;
    this.cdr.detectChanges();
    const scriptPaths = this.scripts.map((f) => f.path);
    scriptPaths.forEach((p) => this.monacoService.setMarkersFor(ScriptPaths.toVirtual(p), "compiler", []));

    try {
      const typeErrors = await this.monacoService.typeErrors(ScriptPaths.toCheck(scriptPaths, this.tabs.map((t) => t.file.path)).map((p) => ScriptPaths.toVirtual(p)));
      if (typeErrors.length > 0) {
        const first = typeErrors[0];
        this.compileStatus = "error";
        this.showToast(
          tr('error.type_errors', { length: typeErrors.length, path: first.path, line: first.line, text: first.text }),
          "error",
        );
        return;
      }

      const files = new Map(this.scripts.map((f) => [f.path, f.content] as [string, string]));
      const result = await this.compiler.bundle(files, ENTRY_SCRIPT);
      if (result.errors.length > 0 || result.code === null) {
        this.compileStatus = "error";
        const monaco = (window as any).monaco;
        for (const path of new Set(result.errors.map((e) => e.path ?? ENTRY_SCRIPT))) {
          this.monacoService.setMarkersFor(
            ScriptPaths.toVirtual(path),
            "compiler",
            result.errors
              .filter((e) => (e.path ?? ENTRY_SCRIPT) === path)
              .map((e) => ({
                severity: monaco.MarkerSeverity.Error,
                message: e.text,
                startLineNumber: e.line,
                startColumn: e.column,
                endLineNumber: e.line,
                endColumn: e.column + 1,
              })),
          );
        }
        this.showToast(tr('error.build_failed', { value1: result.errors[0]?.text ?? "unknown error" }), "error");
        return;
      }

      await this.codeService.publishBundle(projectId, result.code);
      // The scene is out of sight: its editor loads the scripts once, when it is back on screen.
      this.editorState.scriptBuilds.update((n) => n + 1);
      this.compileStatus = "success";
      this.showToast(tr('status.scripts_compiled_and_saved'), "success");
    } catch (err) {
      console.error(err);
      this.compileStatus = "error";
      this.showToast(tr('error.compilation_failed_unexpectedly'), "error");
    } finally {
      this.isCompiling = false;
      this.cdr.detectChanges();
    }
  }

  /**
   * @method calculatePadding
   * @description Calculates the indentation padding based on the depth of a file path.
   * @param path The file path string.
   * @returns {number} The calculated padding in pixels.
   */
  public calculatePadding(path: string): number {
    return path.replace(/^\//, "").split("/").length * 12;
  }

  /**
   * @method ngOnDestroy
   * @description Cleans up all resources when the component is destroyed, including tabs, models, and subscriptions.
   */
  ngOnDestroy(): void {
    if (!this.windowed) this.editorState.setCentralView("canvas");
    this.closeAllTabsWithoutCheck();
    this.disposeWorkspaceModels();
    this.subscriptions.unsubscribe();
    this.monacoService.disposeEditor();
  }
}