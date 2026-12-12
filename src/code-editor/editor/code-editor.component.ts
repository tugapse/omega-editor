import {
  Component,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  inject,
  effect,
  untracked,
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
import {
  ENTRY_SCRIPT,
  SCRIPTS_DIR,
  buildWorkspaceTree,
  classNameFor,
  normalizeScriptPath,
} from "../script-workspace";
import { scriptTemplate } from "../script-templates";
import { EditorStateService } from "@editor/services/editor-state.service";
import { Subscription } from "rxjs";
import { LoadingService } from "src/app/services/loading.service";
import { ActivatedRoute, Router } from "@angular/router";
import { MonacoService } from "../monaco.service";
import { WorkspaceComponent } from "@editor/components/workspace/workspace";
import { scoped } from '../../i18n/i18n';

const tr = scoped('code_editor.editor.code_editor');

export interface EditorTab {
  file: FileContentResult;
  isDirty: boolean;
  model: any;
  listener: any;
}

export interface ToastMessage {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

@Component({
  selector: "app-omega-code-workspace",
  standalone: true,
  imports: [CommonModule, Icon],
  templateUrl: "./code-editor.component.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ["./code-editor.component.scss"],
})
export class CodeWorkspaceComponent
  implements AfterViewInit, OnInit, OnDestroy
{
  protected readonly tr = tr;

  /**
   * Shown inside a scene's editor (not on its own /code route): Go Back then
   * returns to that scene instead of the project page.
   */
  @Input() embedded = false;

  @ViewChild("monacoContainer") monacoContainer!: ElementRef;

  private codeService = inject(AssetCodeService);
  private monacoService = inject(MonacoService);
  private compiler = inject(BrowserCompilerService);
  private editorState = inject(EditorStateService);
  private cdr = inject(ChangeDetectorRef);
  private loadingService = inject(LoadingService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  private subscriptions = new Subscription();
  public projectId!: string;
  public rootNode: WorkspaceNode | null = null;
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

  @HostListener("contextmenu", ["$event"])
  onGlobalContextMenu(event: MouseEvent): void {
    event.preventDefault();
  }

  @HostListener("document:click")
  closeContextMenu(): void {
    this.contextMenuVisible = false;
  }

  @HostListener("window:beforeunload", ["$event"])
  unloadNotification(event: BeforeUnloadEvent): void {
    if (this.hasUnsavedChanges()) {
      event.preventDefault();
    }
  }

  constructor() {
    // Asked to open a script while the workspace is already loaded.
    effect(() => {
      if (this.editorState.requestedScript() && this.scripts.length && this.monacoService.isEditorReady()) {
        untracked(() => {
          this.openRequestedScript();
          this.cdr.detectChanges();
        });
      }
    });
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

  ngOnInit(): void {
    this.loadingService.show();

    // Opened directly at /code/:project (e.g. from the project page): the
    // active project is otherwise only set by the scene editor.
    const routeProjectId = this.route.snapshot.paramMap.get("project");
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

  ngAfterViewInit(): void {
    this.monacoService.loadDependencies(() => {
      this.initMonacoInstance();
    });
  }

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

  /** Engine typings come with the editor build (assets/engine), so they match the running engine. */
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

  public async loadWorkspaceTree(): Promise<void> {
    if (!this.projectId) return;
    const projectId = this.projectId;
    try {
      const scripts = await this.codeService.loadWorkspace(projectId);
      if (projectId !== this.projectId) return;
      this.scripts = scripts;
      for (const script of scripts) {
        this.monacoService.createOrGetModel(SCRIPTS_DIR + script.path, script.content, "typescript");
      }
      this.refreshTree();

      if (!this.openRequestedScript() && this.tabs.length === 0) {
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

  /** Opens the script the Asset Explorer asked for, if it is loaded. Returns true when it did. */
  private openRequestedScript(): boolean {
    const requested = this.editorState.requestedScript();
    const script = requested ? this.scripts.find((f) => f.path === requested) : undefined;
    if (!script) return false;
    this.editorState.requestedScript.set(null);
    this.openScript(script);
    return true;
  }

  private refreshTree(): void {
    this.rootNode = buildWorkspaceTree(this.scripts.map((f) => f.path));
    this.cdr.detectChanges();
  }

  public handleNodeClick(node: WorkspaceNode): void {
    if (node.isDirectory || !this.projectId) return;
    const script = this.scripts.find((f) => f.path === node.relativePath);
    if (script) this.openScript(script);
    this.cdr.detectChanges();
  }

  private openScript(script: ScriptFile): void {
    const existingTab = this.tabs.find((t) => t.file.path === script.path);
    if (existingTab) {
      this.selectTab(existingTab);
      return;
    }
    this.createNewTab({ path: script.path, content: script.content, language: "typescript" });
  }

  private createNewTab(fileResult: FileContentResult): void {
    const targetModel = this.monacoService.createOrGetModel(
      SCRIPTS_DIR + fileResult.path,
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

  public selectTab(tab: EditorTab): void {
    this.activeTab = tab;
    this.monacoService.setModel(tab.model);
  }

  public closeTab(event: MouseEvent, tabToClose: EditorTab): void {
    event.stopPropagation();

    if (tabToClose.isDirty) {
      const confirmClose = confirm(
        tr('question.discard_changes', { path: tabToClose.file.path }),
      );
      if (!confirmClose) return;
    }

    this.forceCloseTab(tabToClose);
  }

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

  private closeAllTabsWithoutCheck(): void {
    this.tabs.forEach((t) => t.listener?.dispose());
    this.tabs = [];
    this.activeTab = null;
  }

  private disposeWorkspaceModels(): void {
    this.scripts.forEach((f) => this.monacoService.disposeModel(SCRIPTS_DIR + f.path));
    this.scripts = [];
  }

  public hasUnsavedChanges(): boolean {
    return this.tabs.some((t) => t.isDirty);
  }

  public triggerGoBack(): void {
    if (this.hasUnsavedChanges()) {
      const leave = confirm(
        tr('question.unsaved_changes_go_back'),
      );
      if (!leave) return;
    }
    this.editorState.centralView.set("canvas");
    if (this.embedded) return;
    this.router.navigate(["/home", this.editorState.activeProject()?.id]);
  }

  public openContextMenu(event: MouseEvent, node: WorkspaceNode): void {
    event.preventDefault();
    event.stopPropagation();

    this.contextMenuVisible = true;
    this.contextMenuX = event.clientX;
    this.contextMenuY = event.clientY;
    this.selectedContextMenuNode = node;
  }

  public triggerCreateFileAtRoot(): void {
    const fileName = prompt(tr('prompt.new_script_name_root'));
    if (fileName) this.createScript(fileName);
  }

  public triggerCreateFileInFolder(): void {
    const node = this.selectedContextMenuNode;
    if (!node) return;
    const fileName = prompt(tr('prompt.new_script_name_folder'));
    if (!fileName) return;
    const folder = node.isDirectory ? node.relativePath : node.relativePath.split("/").slice(0, -1).join("/");
    this.createScript(folder ? `${folder}/${fileName}` : fileName);
  }

  private async createScript(input: string): Promise<void> {
    if (!this.projectId) return;
    const path = normalizeScriptPath(input);
    if (!path) {
      this.showToast(tr('error.invalid_script_name', { input: input }), "error");
      return;
    }
    if (this.scripts.some((f) => f.path === path)) {
      this.showToast(tr('error.script_already_exists', { path: path }), "error");
      return;
    }
    try {
      const content = scriptTemplate(path === ENTRY_SCRIPT ? "game" : "behaviour", classNameFor(path));
      const script = await this.codeService.createScript(this.projectId, path, content);
      this.scripts.push(script);
      this.monacoService.createOrGetModel(SCRIPTS_DIR + path, content, "typescript");
      this.refreshTree();
      this.openScript(script);
    } catch (err) {
      console.error(err);
      this.showToast(tr('error.could_not_create_script', { path: path }), "error");
    }
  }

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
    if (!confirm(tr('question.delete_node_confirmation', { value1: doomed.length === 1 ? `Scripts/${doomed[0].path}` : `${doomed.length} scripts in ${node.name}` }))) return;

    try {
      for (const script of doomed) {
        await this.codeService.deleteScript(this.projectId, script);
        const deadTab = this.tabs.find((t) => t.file.path === script.path);
        if (deadTab) this.forceCloseTab(deadTab);
        this.monacoService.disposeModel(SCRIPTS_DIR + script.path);
        this.scripts = this.scripts.filter((f) => f !== script);
      }
    } catch (err) {
      console.error(err);
      this.showToast(tr('error.could_not_delete_script'), "error");
    }
    this.refreshTree();
  }

  public triggerDeleteNodeFromMenu(): void {
    if (this.selectedContextMenuNode) {
      this.triggerDeleteNode(null, this.selectedContextMenuNode);
    }
  }

  /** Ctrl+S: saves every changed script, then compiles. */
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
   * Type-checks every script with Monaco's TS worker, bundles them with
   * esbuild-wasm and saves the bundle as Build/scripts.js.
   */
  private async executeWorkspaceCompilation(): Promise<void> {
    if (!this.projectId || this.isCompiling) return;
    const projectId = this.projectId;
    this.isCompiling = true;
    this.cdr.detectChanges();
    const scriptPaths = this.scripts.map((f) => f.path);
    scriptPaths.forEach((p) => this.monacoService.setMarkersFor(SCRIPTS_DIR + p, "compiler", []));

    try {
      const typeErrors = await this.monacoService.typeErrors(scriptPaths.map((p) => SCRIPTS_DIR + p));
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
            SCRIPTS_DIR + path,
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

  public calculatePadding(path: string): number {
    return path.split("/").length * 12;
  }

  ngOnDestroy(): void {
    this.closeAllTabsWithoutCheck();
    this.disposeWorkspaceModels();
    this.subscriptions.unsubscribe();
    this.monacoService.disposeEditor();
  }
}
