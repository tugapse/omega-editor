import { AnimationSession } from "@editor/animation/animation-session.service";
import { AnimationPreviewService } from "@editor/animation/preview/animation-preview.service";
import { SceneLoadWatchdog } from "@editor/core/scene-load-watchdog";
import { CommonModule } from "@angular/common";
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  ChangeDetectionStrategy,
  inject,
  effect,
  untracked,
} from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { PlayOnOpen } from "src/app/routing/play-on-open";

import { firstValueFrom, Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { AssetService } from "src/app/api/services/asset.service";
import { ProjectService } from "src/app/api/services/project.service";
import { EntityPicker as EditorEntityPicker } from "@editor/viewport/scene-editor/entity-picker";
import { ParticleBar } from "@editor/viewport/particles/particle-bar/particle-bar";
import { ParticlePreviewService } from "@editor/viewport/particles/particle-preview.service";
import { SceneIcons } from "@editor/viewport/scene-editor/scene-icons";
import { SkeletonView } from "./viewport/skeleton/skeleton-view";
import { PoseTools } from "@editor/animation/pose/pose-tools.service";
import { TerrainOverlay } from "@editor/terrain/tools/terrain-overlay";
import { EditorGridBehaviour } from "@editor/viewport/scene-editor/grid-behaviour";
import { ToastService } from "@editor/shell/toast/toast.service";
import { TerrainEditBehaviour } from "@editor/terrain/tools/terrain-edit.behaviour";
import { TilePaintTool } from "@editor/sprites/tile-paint-tool";
import { ParticleShapeTool } from '@editor/viewport/particles/particle-shape-tool';
import { ShapeEditTool } from "@editor/sprites/shape-edit-tool";
import { ColliderGizmo } from "@editor/viewport/scene-editor/collider-gizmo";
import { ScriptGizmos } from "@editor/viewport/scene-editor/script-gizmos";
import { EngineQualityService } from "@editor/quality/engine-quality.service";
import { AssetsExplorerComponent } from "@editor/assets/explorer/assets-explorer.component";
import { Canvas, EngineStats } from "@editor/viewport/canvas/canvas";
import { EngineStatsComponent } from "@editor/viewport/engine-stats/engine-stats";
import { SceneTree } from "@editor/scene/tree/scene-tree";
import { TopBar } from "@editor/shell/top-bar/top-bar";
import { ViewportToolbar } from "@editor/viewport/toolbar/viewport-toolbar";
import { WindowDock } from "@editor/shell/window-dock/window-dock";
import { AssetExplorerWindow } from "@editor/shell/window/window";
import { WorkspaceComponent } from "@editor/shell/workspace/workspace";
import { EditorInpector } from "./inspectors/inpector-window/inpector";
import { EditorStateService } from "@editor/core/editor-state.service";
import { EditorService } from "@editor/core/editor.service";
import { EditorSettingsService } from "@editor/core/editor.settings";
import { SceneTreeService } from "@editor/scene/tree/scene-tree.service";
import { WindowService } from "@editor/shell/window/window.service";
import { EditorMainMenu } from "@editor/shell/editor-main-menu/editor-main-menu";
import { NewTerrainDialog } from "@editor/terrain/creation/new-terrain-dialog/new-terrain-dialog";
import { HeightmapTerrainDialog } from "@editor/terrain/heightmap/heightmap-terrain-dialog/heightmap-terrain-dialog";
import {
  QualityProfiles,
  Scene,
  SceneEntity,
  JsonSerializedData,
  SceneManager,
  PrefabData,
  Resources,
  Colors,
  Engine,
  PhysicsWorld,
  Scenes,
  Sound,
  TerrainBehaviour,
  Prefabs,
  PrefabInstances,
  parseCompiledShaderGraph,
  MeshRendererBehaviour,
} from "omega-game-engine";
import { LoadingService } from "src/app/services/loading.service";
import { EngineLogger } from "src/engine/engine-logger";
import { EditorFooterPanelComponent } from "@editor/shell/footer-panel/footer-panel";
import { vec2, vec3 } from "gl-matrix";
import { GameQuality } from "src/runtime/game-quality";
import { ProjectSettingsService } from "@editor/project/project-settings.service";
import { ProjectQualityService } from "./quality/project-quality.service";
import { ViewQuality } from "./quality/view-quality";
import { PlaySceneHost } from "./scene/play-scene-host";
import { GameScene } from "src/game-build/game-format";
import { GAME_ASPECTS, type ViewMode } from "@editor/viewport/camera/game-view";
import { CameraPreview } from "@editor/viewport/scene-editor/camera-preview";
import { AssetPlacementService } from "@editor/assets/explorer/asset-placement.service";
import { AssetsExplorerService } from "@editor/assets/explorer/assets-explorer.service";
import { OMEGA_ASSET_DRAG_TYPE } from "@editor/assets/texture-refs";
import { PrefabLinkService } from "@editor/assets/explorer/prefab-link.service";
import { ProjectSoundService } from "@editor/audio/project-sound.service";
import { AudioPreviewService } from "@editor/audio/audio-preview.service";
import { EditorVisibilityService } from "@editor/core/editor-visibility.service";
import { TerrainStrokesService } from "@editor/terrain/history/terrain-strokes.service";
import { EntityEditsService } from "@editor/scene/history/entity-edits.service";
import { SceneHistoryService } from "@editor/scene/history/scene-history.service";
import { SceneDirtyService } from "@editor/scene/history/scene-dirty.service";
import { EditorHost, EditorHostService } from "@editor/core/editor-host.service";
import { ProjectSyncService } from "@editor/core/project-sync.service";
import { BuildDialog } from "src/app/components/home/project-dialogs/build-dialog/build-dialog";
import { ConfirmationService } from "src/app/services/confirmation.service";
import { EditorSettings } from "@editor/core/editor-settings";
import { scoped } from "../i18n/i18n";
import { GizmosBoxBehaviour } from "@editor/viewport/gizmos/gizmos-behaviour";
import { AppUrl } from "src/app/app-url";
import { AssetDrag } from "@editor/assets/explorer/asset-drag";
import { ShaderGraphFilesService } from "@editor/shader-graph/files/shader-graph-files.service";
import { FileEntry } from "@editor/assets/explorer/asset-paths";
import { applyShaderGraph } from "@editor/shader-graph/scene/shader-graph-scene";
import { MaterialFilesService } from "@editor/materials/material-files.service";
import { applyMaterialAsset } from "@editor/materials/material-scene";
import { SceneRaycast } from "@editor/assets/explorer/scene-raycast";
import { DefaultScene } from "./scene/default-scene";
import { TerrainGuideService } from "@editor/terrain/guide/terrain-guide.service";
import { EditorViews } from "@editor/viewport/camera/editor-views";
import { ViewportPace } from "@editor/viewport/canvas/viewport-pace.service";
import { ThumbnailCapture } from "@editor/viewport/camera/thumbnail-capture";
import { GameAssets } from "src/game-build/game-assets";
import { GameInput } from "src/runtime/game-input";
import { GameSound } from "src/runtime/game-sound";
import { ScenePhysics } from "src/runtime/scene-physics";

const tr = scoped("editor");

/** How long a scene may take to load before the editor offers a way out. */
const SCENE_LOAD_TIMEOUT_MS = 60_000;

/**
 * @component
 * @description The main editor component responsible for orchestrating the entire editor UI,
 * scene loading, rendering, and interaction logic.
 */
@Component({
  selector: "app-editor",
  imports: [
    CommonModule,
    EditorInpector,
    TopBar,
    SceneTree,
    NewTerrainDialog,
    HeightmapTerrainDialog,
    BuildDialog,
    AssetExplorerWindow,
    WindowDock,
    ViewportToolbar,
    EngineStatsComponent,
    WorkspaceComponent,
    EditorMainMenu,
    Canvas,
    ParticleBar,
    EditorFooterPanelComponent,
  ],
  templateUrl: "./editor.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: "./editor.scss",
})
export class Editor implements OnDestroy, AfterViewInit, OnInit, EditorHost {
  /** Lets the menu bar call the editor. */
  private readonly terrainGuide = inject(TerrainGuideService);
  protected readonly menuHost = inject(EditorHostService);
  protected readonly tr = tr;

  scene!: Scene;
  inspectorSelectedEntity!: SceneEntity;
  isPaused = false;
  canvasVisible = true;
  fpsCounter: number = 0;
  protected readonly toast = inject(ToastService);
  /** Shown instead of the viewport when the scene cannot be opened. */
  loadError: string | null = null;
  /** The load is taking long: the error panel offers to keep waiting. */
  loadSlow = false;
  /** Gives up on the loading screen when the scene does not arrive in time. */
  private readonly loadWatchdog = new SceneLoadWatchdog(
    SCENE_LOAD_TIMEOUT_MS,
    () => this.onLoadTimeout(),
  );
  private projectSound = inject(ProjectSoundService);
  private projectQuality = inject(ProjectQualityService);
  private projectSettings = inject(ProjectSettingsService);
  private audioPreview = inject(AudioPreviewService);
  private placement = inject(AssetPlacementService);
  private explorer = inject(AssetsExplorerService);
  private prefabLinks = inject(PrefabLinkService);
  private visibility = inject(EditorVisibilityService);
  private sceneHistory = inject(SceneHistoryService);
  private entityEdits = inject(EntityEditsService);
  private terrainStrokes = inject(TerrainStrokesService);
  private shaderGraphFiles = inject(ShaderGraphFilesService);
  private materialFiles = inject(MaterialFilesService);
  private sceneDirty = inject(SceneDirtyService);
  private animation = inject(AnimationSession);
  private animationPreview = inject(AnimationPreviewService);
  private poseTools = inject(PoseTools);
  protected particlePreview = inject(ParticlePreviewService);
  private confirmation = inject(ConfirmationService);
  /** Set while a prefab is open on its own (prefab mode) instead of a scene. */
  editingPrefab: { id: string; name: string; data: PrefabData } | null = null;
  isFullScreen: boolean = false;
  /** Opened with Play: the scene plays as soon as it is there, and Stop brings the panels back. */
  private playOnOpen = false;
  stats!: EngineStats;

  protected gl!: WebGL2RenderingContext;
  protected sceneState?: JsonSerializedData | null = null;
  protected editorGridBehaviour!: EditorGridBehaviour;
  protected gizmosBehaviour!: GizmosBoxBehaviour;
  protected editorPickerBehaviour!: EditorEntityPicker;
  protected terrainEditBehaviour?: TerrainEditBehaviour;
  protected tilePaintTool?: TilePaintTool;
  protected shapeEditTool?: ShapeEditTool;
  /** The handles of the selected particle system's shape. */
  protected particleShapeTool?: ParticleShapeTool;

  /** A tool (terrain brush, tile brush, shape points) has the mouse: no gizmo or picking. */
  private get toolHasMouse(): boolean {
    return !!this.terrainEditBehaviour?.mouseClaimed || !!this.tilePaintTool?.mouseClaimed || !!this.shapeEditTool?.mouseClaimed;
  }
  protected colliderGizmo?: ColliderGizmo;
  protected sceneIcons?: SceneIcons;
  protected skeletonView?: SkeletonView;
  /** What the project's scripts draw in the Scene view. */
  protected scriptGizmos?: ScriptGizmos;
  protected cameraPreview?: CameraPreview;
  /** The physics of the scene while it plays (made on Play when the scene has physics, gone on Stop). */
  private physics: PhysicsWorld | null = null;

  /** Stops following whether the tab is hidden. */
  private readonly stopSilencing = GameSound.silenceWhenHidden();
  /** From Play to Stop, paused or not: the scene in the viewport is the game's, not the file's. */
  public playing = false;
  /** The code editor was open in the scene's place. */
  private wasParked = false;
  /** Scripts were compiled while the game played: they are loaded on Stop. */
  private reloadScriptsOnStop = false;
  /** The last reload of the scripts asked for; the next one waits for it. */
  private scriptsReload: Promise<void> = Promise.resolve();

  private settings!: EditorSettings;
  private destroy$ = new Subject<void>();
  private projectService = inject(ProjectService);
  private projectSync = inject(ProjectSyncService);
  private viewportPace = inject(ViewportPace);
  /** Saves waiting for the next frame's picture (taken before gizmos and the grid are drawn). */
  private thumbnailWaiters: ((picture: Blob | null) => void)[] = [];
  /** The scene or prefab whose camera view is remembered. */
  private viewAssetId: string | null = null;

  /**
   * @property {boolean} isLeftVisible
   * @description Getter indicating if the left panel is visible based on editor settings.
   */
  public get isLeftVisible() {
    return this.editorSettings.settings.workspace.showLeftpanel;
  }
  /**
   * @property {boolean} isRightVisible
   * @description Getter indicating if the right panel is visible based on editor settings.
   */
  public get isRightVisible() {
    return this.editorSettings.settings.workspace.showRightpanel;
  }
  /**
   * @property {boolean} isFooterVisible
   * @description Getter indicating if the footer panel is visible based on editor settings.
   */
  public get isFooterVisible() {
    return this.editorSettings.settings.workspace.showFooter;
  }
  /**
   * @property {boolean} isInspectorFloating
   * @description Getter indicating if the inspector panel is floating based on editor settings.
   */
  public get isInspectorFloating() {
    return !!this.editorSettings.settings.workspace.inspectorFloating;
  }

  /**
   * @property {boolean} isEngineStatsVisible
   * @description Getter indicating if the engine statistics panel is visible.
   */
  public get isEngineStatsVisible() {
    return this.editorSettings.settings.viewport.isEngineStatsVisible;
  }
  /**
   * @param {boolean} value - The new visibility state for engine stats.
   * @description Setter for isEngineStatsVisible, which also saves the settings.
   */
  public set isEngineStatsVisible(value: boolean) {
    this.editorSettings.settings.viewport.isEngineStatsVisible = value;
    this.editorSettings.saveSettings();
  }

  /**
   * @constructor
   * @description Initializes the editor component, setting up event subscriptions and initial state.
   * @param {EditorService} editorService - Service managing the core editor logic.
   * @param {SceneTreeService} sceneTreeService - Service managing the scene tree state.
   * @param {EditorSettingsService} editorSettings - Service managing user editor settings.
   * @param {EditorStateService} editorState - Service managing the overall editor state.
   * @param {WindowService} windowService - Service managing window states.
   * @param {AssetService} assetService - Service for asset management and loading.
   * @param {ActivatedRoute} route - Angular router activated route service.
   * @param {Router} router - Angular router service.
   * @param {ChangeDetectorRef} cdr - Angular change detector reference.
   * @param {LoadingService} loadingservice - Service for showing/hiding loading indicators.
   * @param {EngineQualityService} engineQuality - Service tracking engine quality settings.
   */
  constructor(
    protected editorService: EditorService,
    protected sceneTreeService: SceneTreeService,
    protected editorSettings: EditorSettingsService,
    protected editorState: EditorStateService,
    protected windowService: WindowService,
    protected assetService: AssetService,
    protected route: ActivatedRoute,
    protected router: Router,
    protected cdr: ChangeDetectorRef,
    protected loadingservice: LoadingService,
    // Created now, so it notes each scene's quality as it was opened (the Engine Quality window's Reset).
    protected engineQuality: EngineQualityService,
  ) {
    this.subscribeEvents();
    this.playOnOpen = this.isFullScreen = PlayOnOpen.isAsked(router);
    (window as any)["omegaEditor"] = this;
    // What was drawn over the viewport goes with it. Scripts compiled anywhere
    // (a script window, the code editor) are loaded again, with the scene.
    let loadedBuild = this.editorState.scriptBuilds();
    effect(() => {
      const view = this.editorState.centralView();
      const build = this.editorState.scriptBuilds();
      if (view !== "canvas") TerrainOverlay.releaseAll();
      // Out of sight (the code editor is open), the scene waits: one reload when it is back.
      if (view === "code") return;
      const fromCode = this.wasParked;
      this.wasParked = false;
      if (build === loadedBuild) return;
      loadedBuild = build;
      untracked(() => this.requestScriptsReload(fromCode));
    });
    // The 2D view faces the XY plane: the grid lies there instead of on the ground.
    effect(() => {
      const plane = this.editorService.viewport2D() ? "xy" : "xz";
      if (this.editorGridBehaviour) this.editorGridBehaviour.plane = plane;
    });
  }

  /**
   * @method ngOnInit
   * @description Lifecycle hook called after component initialization. Sets up global event listeners.
   */
  ngOnInit(): void {
    this.loadingservice.show();
    this.menuHost.host = this;
    // First: a terrain made anew has its ground before it is read.
    this.terrainStrokes.start();
    this.entityEdits.start();
    this.entityEdits.restored.pipe(takeUntil(this.destroy$)).subscribe((entity) => {
      if (this.inspectorSelectedEntity !== entity) return;
      // The previews and gizmos of the selection hold the behaviours it had.
      this.sceneTreeService.onEntitySelected.emit(entity);
      this.inspectAgain(entity);
    });
    window.addEventListener("keydown", this.onSaveKey, true);
  }

  /**
   * @method ngAfterViewInit
   * @description Lifecycle hook called after the component's view has been initialized.
   * It checks for project and scene IDs from the route and initiates the engine reload and scene loading process.
   */
  ngAfterViewInit(): void {
    const projectId = this.route.snapshot.paramMap.get("project");
    const sceneId = this.route.snapshot.paramMap.get("scene");

    if (projectId && sceneId) {
      this.editorState.setActiveProject({
        id: projectId,
        scene: sceneId,
        config: {},
      });

      this.loadWatchdog.arm();
      this.editorService
        .reloadEngineRuntime()
        .then((engine) => this.handleEngineReloaded(projectId, sceneId, engine))
        .catch((error) => {
          EngineLogger.error(tr("error.engine_start_failed"), error);
          this.showLoadError(
            tr("error.engine_start_failed_details", {
              value1: (error as Error)?.message ?? error,
            }),
          );
        });
    } else {
      this.router.navigate(["/invalid-project"]);
    }
  }

  /**
   * @method handleEngineReloaded
   * @description Handles the successful reload of the engine runtime. It fetches the scene data,
   * checks if it's a prefab, and proceeds to load the scene or open prefab mode.
   * @param {string} projectId - The ID of the project.
   * @param {string} sceneId - The ID of the scene.
   * @param {Engine | null} engine - The reloaded engine instance.
   */
  handleEngineReloaded(
    projectId: string,
    sceneId: string,
    engine: Engine | null,
  ) {
    this.assetService.getTextAssetContent(projectId, sceneId).subscribe({
      next: (textContent) => {
        try {
          const sceneData = JSON.parse(textContent) as JsonSerializedData;
          if (Prefabs.isData(sceneData)) {
            this.openPrefabMode(projectId, sceneId, sceneData).catch(
              (error) => {
                EngineLogger.error(tr("error.opening_prefab"), error);
                this.showLoadError(
                  tr("error.prefab_open_failed", {
                    value1: (error as Error)?.message ?? error,
                  }),
                );
              },
            );
            return;
          }
          Editor.rememberScene(projectId, sceneId);
          // The projects hub's "Continue" and "Open in editor" go back to it.
          this.projectService.markOpened(projectId, sceneId).subscribe({
            error: (err) =>
              console.warn("Could not record the opened scene", err),
          });
          this.projectSync.start(projectId, {
            onExternalChange: () => void this.explorer.refresh(),
            onScriptsRecompiled: () => this.editorState.scriptBuilds.update((n) => n + 1),
          });

          SceneManager.loadScene(this.gl, sceneData)
            .then((scene) => {
              this.editorService.loadScene(scene);
              this.loadWatchdog.disarm();
              // Fresh from the server: nothing to save, nothing to undo.
              this.sceneHistory.clear();
              this.sceneDirty.markClean();
              this.editorService.requestCanvasResize();
              this.afterSceneLoaded(scene, sceneId, sceneData);
            })
            .catch((error) => {
              EngineLogger.error(tr("error.loading_scene"), error);
              this.showLoadError(
                tr("error.scene_read_failed", {
                  value1: (error as Error)?.message ?? error,
                }),
              );
            });
        } catch (error) {
          EngineLogger.error(tr("error.generic"), error);
          this.showLoadError(tr("error.invalid_json"));
        }
      },
      error: (error) => {
        EngineLogger.error(tr("error.download_scene_failed"), error);
        this.showLoadError(
          error?.status === 404
            ? tr("error.scene_missing")
            : tr("error.download_scene_generic"),
        );
      },
    });
  }

  /**
   * @method afterSceneLoaded
   * @description Executes post-loading logic for a successfully loaded scene, such as restoring the view
   * and refreshing prefab links.
   * @param {Scene} scene - The newly loaded scene object.
   * @param {string} sceneId - The ID of the scene.
   * @param {JsonSerializedData} sceneData - The serialized data of the scene.
   */
  private async afterSceneLoaded(
    scene: Scene,
    sceneId: string,
    sceneData: JsonSerializedData,
  ): Promise<void> {
    try {
      // Back where you were: the newer of the view saved with the scene and this browser's.
      this.restoreView(
        sceneId,
        EditorViews.newer(EditorViews.read(sceneId), sceneData["editorView"]),
      );
    } catch (error) {
      console.warn("Could not restore the editor view", error);
    }
    try {
      // Prefabs edited since this scene was saved: bring their instances up to date.
      const updated = await this.prefabLinks.refreshScene(scene);
      if (updated)
        this.explorer.notify(
          tr("status.prefab_updated", {
            updated: updated,
            value1: updated > 1 ? "s" : "",
          }),
        );
    } catch (error) {
      EngineLogger.error(tr("error.prefab_refresh_failed"), error);
      this.showToast(tr("error.prefab_refresh_failed"));
    }
    if (this.playOnOpen && this.scene === scene) this.editorService.requestScenePlay(scene);
  }

  /**
   * @method onLoadTimeout
   * @description Called when the scene loading process exceeds the predefined timeout.
   * It sets the loadSlow flag and displays a timeout error message.
   */
  private onLoadTimeout(): void {
    if (this.scene || this.loadError) return;
    this.loadSlow = true;
    this.showLoadError(tr("error.load_timeout"));
  }

  /**
   * @method keepWaiting
   * @description Allows the user to keep waiting during a slow load. Resets the error state,
   * shows the loading indicator, and restarts the load watchdog.
   */
  keepWaiting(): void {
    this.loadError = null;
    this.loadSlow = false;
    this.loadingservice.show();
    this.loadWatchdog.arm();
    this.cdr.markForCheck();
  }

  /**
   * @static rememberScene
   * @description Stores the last viewed scene ID for a given project in session storage.
   * @param {string} projectId - The ID of the project.
   * @param {string} sceneId - The ID of the scene.
   */
  private static rememberScene(projectId: string, sceneId: string): void {
    try {
      sessionStorage.setItem(`omega.lastScene.${projectId}`, sceneId);
    } catch {
      /* not remembered: Back goes to the project page */
    }
  }

  /**
   * @static lastScene
   * @description Retrieves the last viewed scene ID for a given project from session storage.
   * @param {string} projectId - The ID of the project.
   * @returns {string | null} The last scene ID or null if not found.
   */
  private static lastScene(projectId: string): string | null {
    try {
      return sessionStorage.getItem(`omega.lastScene.${projectId}`);
    } catch {
      return null;
    }
  }

  /**
   * @method openPrefabMode
   * @description Loads a prefab into a neutral scene environment, enabling editing of the prefab instance.
   * @param {string} projectId - The ID of the project.
   * @param {string} prefabId - The ID of the prefab.
   * @param {PrefabData} data - The prefab data to load.
   * @returns {Promise<void>} A promise that resolves when prefab mode is set up.
   */
  private async openPrefabMode(
    projectId: string,
    prefabId: string,
    data: PrefabData,
  ): Promise<void> {
    const neutral = DefaultScene.create(
      tr("title.prefab_mode", { name: data.name }),
    ).toJsonObject();
    const scene = await SceneManager.loadScene(this.gl, neutral);
    // The environment is not saved with the prefab, nor listed in the tree.
    for (const entity of scene.objects) entity.transient = true;
    await Prefabs.instantiate(this.gl, scene, data, { keepIds: true });
    const name =
      this.explorer.findFile(prefabId)?.name ?? `${data.name}.prefab`;
    this.editingPrefab = { id: prefabId, name, data };
    this.editorService.loadScene(scene);
    this.loadWatchdog.disarm();
    this.sceneHistory.clear();
    this.sceneDirty.markClean();
    this.editorService.requestCanvasResize();
    this.restoreView(prefabId, EditorViews.read(prefabId));
    this.cdr.markForCheck();
  }

  /**
   * @method leavePrefabMode
   * @description Exits prefab editing mode, navigating the user back to the last scene of the project or the project home.
   */
  leavePrefabMode(): void {
    const project = this.editorState.activeProject();
    if (!project) return;
    this.confirmation
      .confirm({
        title: tr("title.leave_prefab"),
        message: tr("question.leave_prefab"),
        confirmText: tr("button.back_to_scene"),
      })
      .subscribe((ok) => {
        if (!ok) return;
        const last = Editor.lastScene(project.id);
        if (last && last !== project.scene)
          window.location.assign(AppUrl.to(`editor/${project.id}/${last}`));
        else this.router.navigate(["/home", project.id]);
      });
  }

  /**
   * @method savePrefab
   * @description Saves the current state of the prefab being edited back to its source asset.
   */
  private savePrefab(): void {
    const project = this.editorState.activeProject();
    const editing = this.editingPrefab;
    if (!project || !editing || !this.scene) return;
    const data = this.animationPreview.atRest(() => this.currentPrefabData(editing.data));
    if (!data) {
      this.showToast(tr("error.prefab_no_entities"));
      return;
    }
    this.toast.show(tr("status.saving_prefab"), 0);
    this.cdr.detectChanges();
    this.assetService
      .updateRawAssetContent(project.id, editing.id, {
        text: JSON.stringify(data),
      })
      .subscribe({
        next: () => {
          editing.data = data;
          this.sceneDirty.markClean();
          this.showToast(tr("status.prefab_saved"));
          this.saveThumbnail(project.id, editing.id);
        },
        error: () => this.showToast(tr("error.prefab_save_failed")),
      });
  }

  /**
   * @method showLoadError
   * @description Displays a persistent error message over the loading screen and disarms the watchdog.
   * @param {string} message - The error message to display.
   */
  private showLoadError(message: string): void {
    this.loadWatchdog.disarm();
    this.loadError = message;
    this.loadingservice.hide();
    this.cdr.markForCheck();
  }

  /**
   * @method goHome
   * @description Navigates the user back to the project home page.
   */
  goHome(): void {
    const project = this.editorState.activeProject();
    this.router.navigate(project ? ["/home", project.id] : ["/home"]);
  }

  /**
   * @method onViewportDragOver
   * @description Handles the drag-over event on the viewport, allowing asset dragging.
   * @param {DragEvent} event - The drag event object.
   */
  onViewportDragOver(event: DragEvent): void {
    if (event.dataTransfer?.types.includes(OMEGA_ASSET_DRAG_TYPE)) {
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    }
  }

  /**
   * @method onViewportDrop
   * @description Handles the drop event on the viewport, placing the dragged asset into the scene.
   * @param {DragEvent} event - The drag event object.
   * @returns {Promise<void>} A promise that resolves after placement attempt.
   */
  async onViewportDrop(event: DragEvent): Promise<void> {
    const asset = AssetDrag.asset(event);
    if (!asset) return;
    if (this.outOfSceneView) {
      event.preventDefault();
      this.explorer.notify(tr("error.switch_to_scene_view"), "error");
      return;
    }
    event.preventDefault();
    const file = this.explorer.findFile(asset.id);
    if (file?.type === "shadergraph") {
      await this.dropShaderGraph(file, event);
      return;
    }
    if (file && /\.mat$/i.test(file.name)) {
      await this.dropMaterial(file, event);
      return;
    }
    if (!file || !AssetPlacementService.isPlaceable(file)) {
      this.explorer.notify(tr("error.invalid_drop_asset"), "error");
      return;
    }
    try {
      await this.placement.place(file, null, this.dropPointAt(event));
      if (!/\.prefab$/i.test(file.name)) await this.explorer.refresh();
    } catch (err) {
      this.explorer.notify(
        tr("error.asset_open_failed", {
          name: file.name,
          value1: (err as Error).message,
        }),
        "error",
      );
    }
  }

  /**
   * Gives the mesh under the pointer the shader graph dropped on it (its
   * last saved, compiled version). Undoable.
   * @param file The .shadergraph file.
   * @param event The drop.
   */
  private async dropShaderGraph(file: FileEntry, event: DragEvent): Promise<void> {
    const ray = this.mouseRay(event);
    const hit = ray && this.scene ? SceneRaycast.scene(this.scene, ray.origin, ray.direction) : null;
    const entity = hit?.entity;
    const project = this.explorer.projectId();
    if (!entity || !project) {
      this.explorer.notify(tr("error.drop_shader_graph_on_mesh"), "error");
      return;
    }
    try {
      const saved = await this.shaderGraphFiles.compiledOf(project, file.path);
      if (!saved) {
        this.explorer.notify(tr("error.shader_graph_not_compiled", { name: file.name }), "error");
        return;
      }
      const step = await applyShaderGraph(
        this.editorService.gl, entity, saved.uri, parseCompiledShaderGraph(saved.compiled),
        tr("label.history_shader_graph", { name: entity.name }),
      );
      if (!step) {
        this.explorer.notify(tr("error.drop_shader_graph_on_mesh"), "error");
        return;
      }
      // The inspector reads the renderer's shader once: show the entity again whenever it changes.
      const show = () => this.inspectAgain(entity);
      this.sceneHistory.record({
        label: step.label,
        undo: async () => { await step.undo(); show(); },
        redo: async () => { await step.redo(); show(); },
      });
      this.sceneTreeService.onEntitySelected.emit(entity);
      show();
    } catch (err) {
      this.explorer.notify(tr("error.asset_open_failed", { name: file.name, value1: (err as Error).message }), "error");
    }
  }

  /** The entity with a mesh under the pointer of a drop, or null (after saying why). */
  private meshEntityAt(event: DragEvent): SceneEntity | null {
    const ray = this.mouseRay(event);
    const hit = ray && this.scene ? SceneRaycast.scene(this.scene, ray.origin, ray.direction) : null;
    if (!hit?.entity) this.explorer.notify(tr("error.drop_material_on_mesh"), "error");
    return hit?.entity ?? null;
  }

  /**
   * Draws the mesh under the pointer with the material file dropped on it,
   * shared with every other object drawn with it. Undoable.
   * @param file The .mat file.
   * @param event The drop.
   */
  private async dropMaterial(file: FileEntry, event: DragEvent): Promise<void> {
    const entity = this.meshEntityAt(event);
    if (!entity) return;
    try {
      const step = await applyMaterialAsset(entity, `asset://${file.id}`, tr("label.history_material", { name: entity.name }));
      if (!step) {
        this.explorer.notify(tr("error.drop_material_on_mesh"), "error");
        return;
      }
      const renderer = entity.getBehaviour(MeshRendererBehaviour);
      if (renderer?.shader?.material) this.materialFiles.remember(renderer.shader.material);
      const show = () => this.inspectAgain(entity);
      this.sceneHistory.record({
        label: step.label,
        undo: async () => { await step.undo(); show(); },
        redo: async () => { await step.redo(); show(); },
      });
      this.sceneTreeService.onEntitySelected.emit(entity);
      show();
    } catch (err) {
      this.explorer.notify(tr("error.asset_open_failed", { name: file.name, value1: (err as Error).message }), "error");
    }
  }

  /**
   * Builds the inspector again for an entity whose behaviours changed
   * underneath it, when it is the one shown.
   */
  private inspectAgain(entity: SceneEntity): void {
    if (this.inspectorSelectedEntity !== entity) return;
    this.inspectorSelectedEntity = undefined!;
    this.cdr.detectChanges();
    this.inspectorSelectedEntity = entity;
    this.cdr.detectChanges();
  }

  /**
   * @method onViewportDoubleClick
   * @description Handles double-clicking in the viewport. If on terrain, focuses the point; otherwise, frames the entity.
   * @param {MouseEvent} event - The mouse event object.
   */
  onViewportDoubleClick(event: MouseEvent): void {
    if (
      event.button !== 0 ||
      this.outOfSceneView ||
      this.toolHasMouse ||
      !this.scene
    )
      return;
    const ray = this.mouseRay(event);
    if (!ray) return;
    const hit = SceneRaycast.scene(this.scene, ray.origin, ray.direction);
    if (!hit?.entity) return;
    if (hit.entity.getBehaviour(TerrainBehaviour))
      this.editorService.focusPoint(hit.point);
    else
      this.editorService.focusEntity(
        PrefabInstances.rootOf(hit.entity) ?? hit.entity,
      );
  }

  /**
   * @method mouseRay
   * @description Calculates the world-space ray originating from the mouse coordinates on the canvas.
   * @param {MouseEvent} event - The mouse event object.
   * @returns {{ origin: vec3; direction: vec3 } | null} The ray object or null if context is unavailable.
   */
  private mouseRay(
    event: MouseEvent,
  ): { origin: vec3; direction: vec3 } | null {
    const camera = this.editorService.camera;
    const canvas = this.gl?.canvas as HTMLCanvasElement | undefined;
    if (!camera || !canvas) return null;
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    const ray = camera.screenToWorldRay(
      vec2.fromValues(event.clientX - r.x, event.clientY - r.y),
      r.width,
      r.height,
    );
    return vec3.length(ray.direction) ? ray : null;
  }

  /**
   * @method dropPointAt
   * @description Determines the world coordinates where an asset dropped at the mouse location should be placed.
   * @param {DragEvent} event - The drag event object.
   * @returns {vec3 | undefined} The calculated drop point in world space, or undefined if calculation fails.
   */
  private dropPointAt(event: DragEvent): vec3 | undefined {
    const ray = this.mouseRay(event);
    if (!ray || !this.scene) return undefined;
    return SceneRaycast.dropPoint(this.scene, ray.origin, ray.direction).point;
  }

  /**
   * @method restoreView
   * @description Restores the camera view to a saved state or attempts to frame the entire scene if no view is available.
   * @param {string} assetId - The ID of the asset (scene/prefab) whose view is being restored.
   * @param {ReturnType<typeof EditorViews.newer>} view - The view configuration to apply.
   */
  private restoreView(
    assetId: string,
    view: ReturnType<typeof EditorViews.newer>,
  ): void {
    this.viewAssetId = assetId;
    this.terrainGuide.open(assetId);
    if (view) {
      this.editorService.applyView(view);
      return;
    }
    let tries = 0;
    const frame = () => {
      if (this.viewAssetId !== assetId || !this.scene) return;
      if (this.editorService.frameScene(this.scene) && tries >= 2) return;
      if (++tries < 6) setTimeout(frame, 400);
    };
    frame();
  }

  /**
   * @method rememberView
   * @description Saves the current editor camera view state to session storage, associated with the current asset ID.
   */
  private rememberView(): void {
    const view = this.editorService.currentView();
    if (this.viewAssetId && view && !this.loadError)
      EditorViews.store(this.viewAssetId, view);
  }

  /**
   * @method onBeforeUnload
   * @description Event listener for the window's beforeunload event, ensuring the current view is saved.
   */
  @HostListener("window:beforeunload")
  onBeforeUnload(): void {
    this.rememberView();
  }

  /**
   * @method ngOnDestroy
   * @description Lifecycle hook called when the component is destroyed. Cleans up all event listeners,
   * destroys editor behaviors, and releases the WebGL context.
   */
  ngOnDestroy(): void {
    this.projectSync.stop();
    window.removeEventListener("keydown", this.onSaveKey, true);
    if (this.menuHost.host === this) this.menuHost.host = null;
    this.entityEdits.stop();
    this.terrainStrokes.stop();
    this.menuHost.building.set(null);
    this.loadWatchdog.disarm();
    this.rememberView();
    this.endPlay();
    this.stopSilencing();
    // What the windows show belongs to this project's scene.
    this.windowService.closeAll();
    this.destroy$.next();
    this.destroy$.complete();
    this.editorService.gameEngine?.destroy();
    this.terrainEditBehaviour?.destroy();
    this.tilePaintTool?.destroy();
    this.editorService.tilePaint.next(null);
    this.shapeEditTool?.destroy();
    this.particleShapeTool?.destroy();
    this.editorService.shapeEdit.next(null);
    this.colliderGizmo?.destroy();
    this.skeletonView?.destroy();
    this.scriptGizmos?.destroy();
    this.particlePreview.stop();
    this.sceneIcons?.destroy();
    this.cameraPreview?.destroy();
    // Free the textures/meshes loaded for this view's WebGL context.
    if (this.gl) Resources.releaseContext(this.gl);
  }

  /** Leaves the screen to the code editor, still alive (see EditorReuseStrategy). */
  onParked(): void {
    this.wasParked = true;
    TerrainOverlay.releaseAll();
  }

  /**
   * @method requestScriptsReload
   * @description Reloads the scripts and the scene, one reload at a time. A game that is playing is
   * left alone until Stop, unless it must give way.
   * @param {boolean} stopGame - Whether a playing game is stopped for it.
   */
  private requestScriptsReload(stopGame: boolean): void {
    if (this.playing && !stopGame) {
      this.reloadScriptsOnStop = true;
      return;
    }
    this.scriptsReload = this.scriptsReload.then(() => this.reloadAfterCode());
  }

  /**
   * @method reloadAfterCode
   * @description Reloads the editor state after returning from the code editor view. It reloads the engine runtime
   * and attempts to restore the scene or prefab state, preserving unsaved edits.
   * @returns {Promise<void>} A promise that resolves when the editor is fully reloaded.
   */
  private async reloadAfterCode(): Promise<void> {
    const projectId = this.editorState.activeProject()?.id;
    if (!this.scene || !this.gl || !projectId) return;
    this.reloadScriptsOnStop = false;
    this.loadingservice.show(tr("status.reloading_scripts"));
    try {
      // Playing: back to the scene as it was before Play first.
      if (this.playing)
        await this.onSceneStop(this.scene);
      this.animation.stopPreview();
      const selectedId = this.inspectorSelectedEntity?.uuid ?? null;
      const editing = this.editingPrefab;
      const prefabData = editing ? this.currentPrefabData(editing.data) : null;
      const snapshot = SceneManager.creatSceneSnapshot(this.scene);

      await this.editorService.reloadEngineRuntime();

      if (editing && prefabData) {
        await this.openPrefabMode(projectId, editing.id, prefabData);
      } else {
        const scene = await SceneManager.loadScene(this.gl, snapshot);
        this.editorService.loadScene(scene);
        this.editorService.requestCanvasResize();
      }
      const selected = selectedId
        ? this.scene.objects.find((e) => e.uuid === selectedId)
        : undefined;
      if (selected) this.sceneTreeService.onEntitySelected.emit(selected);
    } catch (error) {
      EngineLogger.error(tr("error.reload_scripts_failed"), error);
      this.showToast(tr("error.reload_scripts_failed"));
      this.loadingservice.hide();
    }
  }

  /**
   * @method currentPrefabData
   * @description Generates the current state of the prefab being edited, including any unsaved changes made in the scene.
   * @param {PrefabData} saved - The original saved prefab data.
   * @returns {PrefabData | null} The current, potentially modified, prefab data, or null if no root entity is found.
   */
  private currentPrefabData(saved: PrefabData): PrefabData | null {
    const root =
      this.scene.objects.find((e) => e.uuid === saved.root) ??
      this.scene.objects.find(
        (e) => !e.transient && !e.transform.parent?.parentEntity,
      );
    return root
      ? this.visibility.withSavedVisibility(() =>
          Prefabs.fromEntity(root, { name: saved.name, source: saved.source }),
        )
      : null;
  }

  /**
   * @method onGlContextCreated
   * @description Callback fired when the WebGL2 rendering context is ready. Initializes the editor behaviors.
   * @param {WebGL2RenderingContext} gl - The initialized WebGL context.
   */
  onGlContextCreated(gl: WebGL2RenderingContext): void {
    this.gl = gl;
    // The engine's input is set up by the canvas (outside Angular's zone).
    this.editorService.onRenderingContextCreated.emit(this.gl);
    this.createEditorBehaviours();
  }

  /**
   * @method onSceneLoaded
   * @description Handles the successful loading of a scene. Sets up the scene, initializes editor behaviors,
   * and hides the loading indicator.
   * @param {Scene} scene - The loaded scene object.
   */
  protected onSceneLoaded(scene: Scene): void {
    this.particlePreview.stop();
    if (this.scene) {
      this.scene.destroy();
    }
    this.scene = scene;
    // A load that arrived late (after "keep waiting" or the timeout): the scene is here.
    if (this.loadSlow) {
      this.loadSlow = false;
      this.loadError = null;
    }
    try {
      this.scene.clearColor = Colors.cornflowerBlue;
      this.scene.setGlRenderingContext(this.gl);
      this.scene.inEditMode = true;
      this.addEditorBehaviours();
      this.editorService.requestCanvasResize();
    } finally {
      setTimeout(() => this.loadingservice.hide(), 1000);
    }
  }

  /**
   * @method onScenePlay
   * @description Handles the transition to game view. Initializes physics, sets the view mode, and starts the scene.
   * @param {Scene} scene - The scene being played.
   */
  protected async onScenePlay(scene: Scene): Promise<void> {
    if (this.playing && !this.isPaused) return;
    if (this.isPaused) {
      this.scene.isRunning = true;
      this.isPaused = false;
      if (this.physics) this.physics.paused = false;
      return;
    }
    // The scene as it is saved, without the clip being edited; its file is written before the game reads it.
    const animationSaved = this.animation.beforePlay();
    this.viewBeforePlay = this.editorService.viewMode();
    this.editorService.setViewMode("game");
    this.particlePreview.stop();
    this.sceneState = SceneManager.creatSceneSnapshot(scene);
    this.playing = true;
    // The world first: bodies and colliders join it when the scene initialises.
    this.physics = await ScenePhysics.start(scene);
    await Promise.all([animationSaved, this.hostGameScenes(), this.projectSound.whenReady(), this.projectQuality.reload()]);
    // Stopped, or left the editor, while it was getting ready.
    if (!this.playing || this.scene !== scene) return;
    // Files may have been replaced since the last Play.
    this.audioPreview.stop();
    Sound.clips.clear();
    // Also undoes what scripts did to the volumes in the last Play.
    GameSound.apply(this.projectSound.settings());
    GameSound.start(scene, this.projectSound.settings());
    GameSound.hear(scene);
    GameInput.start(this.projectSettings.settings().input);
    // The editor's own preview, when there is one, is what the user wants to see.
    if (ViewQuality.previewing) QualityProfiles.load(this.projectQuality.set());
    else GameQuality.start(this.projectQuality.set(), this.gl);
    this.scene.initialize();
    this.scene.isRunning = true;
    this.isPaused = false;
  }

  /**
   * Lets the game's scripts change scene (Scenes.load) while it plays here.
   */
  private async hostGameScenes(): Promise<void> {
    const projectId = this.editorState.activeProject()?.id;
    if (!projectId) return;
    let scenes: GameScene[] = [];
    try {
      const index = await firstValueFrom(this.assetService.listAssets(projectId));
      scenes = GameAssets.scenes(index.assets.filter(GameAssets.isScene));
    } catch (error) {
      console.error("Could not list the project's scenes; scripts cannot change scene.", error);
    }
    if (!this.playing) return;
    const openId = this.editingPrefab ? null : this.editorState.activeProject()?.scene;
    Scenes.setHost(
      new PlaySceneHost({
        gl: this.gl,
        scenes,
        loadScene: async (id) =>
          JSON.parse(await firstValueFrom(this.assetService.getTextAssetContent(projectId, id))),
        loadPrefab: (uri) => this.prefabLinks.read(uri),
        sound: () => this.projectSound.settings(),
        loading: () => this.projectSettings.settings().loading,
        current: () => this.scene,
        show: (scene, physics) => this.showGameScene(scene, physics),
      }),
      scenes.find((s) => s.id === openId)?.name ?? null,
    );
  }

  /**
   * The game changed scene: its new one takes the viewport (onSceneLoaded destroys the one before).
   * @param scene The new scene, with its physics made.
   * @param physics Its physics world, if it has one.
   */
  private showGameScene(scene: Scene, physics: PhysicsWorld | null): void {
    GameSound.hear(scene);
    this.editorService.loadScene(scene);
    this.physics = physics;
    scene.isRunning = true;
  }

  /** The game no longer runs: scripts cannot change scene, and one still loading is dropped. */
  private endPlay(): void {
    this.playing = false;
    GameInput.stop();
    Scenes.setHost(null);
    ViewQuality.endPlay();
  }

  /**
   * @method onScenePause
   * @description Handles pausing the scene, stopping its execution and pausing the physics world.
   * @param {Scene} scene - The scene being paused.
   */
  protected onScenePause(scene: Scene): void {
    if (scene.isRunning == false) return;
    scene.isRunning = false;
    this.isPaused = true;
    // The world steps with the scene's behaviours even while it is stopped.
    if (this.physics) this.physics.paused = true;
  }

  /**
   * @method onSceneStop
   * @description Handles stopping the scene, saving the current state, and reloading the scene from the saved state.
   * @param {Scene} scene - The scene being stopped.
   * @returns {Promise<void>} A promise that resolves when the scene has been successfully reloaded.
   */
  protected async onSceneStop(scene: Scene): Promise<void> {
    if (!this.playing) return;
    this.endPlay();
    this.loadingservice.show(tr("status.reloading_scene"));
    scene.isRunning = false;
    this.isPaused = false;
    if (this.viewBeforePlay)
      this.editorService.setViewMode(this.viewBeforePlay);
    this.viewBeforePlay = null;
    if (this.playOnOpen && this.isFullScreen) this.toggleFullscreen();
    this.playOnOpen = false;
    scene.destroy();
    // The world went with the scene's behaviours.
    this.physics = null;

    if (!this.sceneState) {
      this.loadingservice.hide();
      return;
    }
    try {
      const newScene = await SceneManager.loadScene(this.gl, this.sceneState);
      this.editorService.loadScene(newScene);
      this.sceneState = null;
    } catch (error) {
      EngineLogger.error(tr("error.stop_reload_failed"), error);
      this.loadingservice.hide();
      this.showToast(tr("error.stop_reload_failed"));
    }
    if (this.reloadScriptsOnStop) this.requestScriptsReload(false);
  }

  /**
   * @method onSceneTreeEntitySelected
   * @description Callback when an entity is selected in the scene tree. Updates the inspector, gizmos, and icons.
   * @param {SceneEntity} entity - The entity selected from the scene tree.
   */
  protected onSceneTreeEntitySelected(entity: SceneEntity): void {
    this.inspectorSelectedEntity = entity;
    if (!this.playing) this.particlePreview.select(entity);
    this.gizmosBehaviour.setTargetEntity(entity);
    this.colliderGizmo?.setTarget(entity);
    this.particleShapeTool?.setTarget(entity);
    if (this.sceneIcons) this.sceneIcons.selected = entity ?? null;
  }

  /**
   * @method subscribeEvents
   * @description Sets up all necessary RxJS subscriptions to listen to internal editor service events.
   */
  protected subscribeEvents(): void {
    this.sceneTreeService.onEntitySelected
      .pipe(takeUntil(this.destroy$))
      .subscribe(this.onSceneTreeEntitySelected.bind(this));
    this.editorService.inspectAgain
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.inspectorSelectedEntity && this.inspectAgain(this.inspectorSelectedEntity));

    this.editorService.onSceneLoaded
      .pipe(takeUntil(this.destroy$))
      .subscribe(this.onSceneLoaded.bind(this));

    this.editorService.onScenePlay
      .pipe(takeUntil(this.destroy$))
      .subscribe(this.onScenePlay.bind(this));

    this.editorService.onScenePause
      .pipe(takeUntil(this.destroy$))
      .subscribe(this.onScenePause.bind(this));

    this.editorService.onSceneStop
      .pipe(takeUntil(this.destroy$))
      .subscribe(this.onSceneStop.bind(this));

    this.editorSettings.onSettingsChanged
      .pipe(takeUntil(this.destroy$))
      .subscribe(this.updateEditorSettings.bind(this));

    this.editorService.onRenderFrame
      .pipe(takeUntil(this.destroy$))
      .subscribe(this.onRenderFrame.bind(this));

    this.editorService.onUpdateFrame
      .pipe(takeUntil(this.destroy$))
      .subscribe(this.onUpdateFrame.bind(this));

    this.editorService.onBeforeRender
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.onBeforeRender());

    this.editorService.onCanvasRequestResize
      .pipe(takeUntil(this.destroy$))
      .subscribe(this.onCanvasResize.bind(this));
  }

  /**
   * @method onCanvasResize
   * @description Handles canvas resizing events by notifying the scene's render pipeline.
   * @param {{ width: number; height: number }} size - The new dimensions of the canvas.
   */
  private onCanvasResize(size: { width: number; height: number }) {
    if (this.scene) {
      this.scene.renderPipeline.resize(size.width, size.height);
    }
  }

  /**
   * @method onRenderFrame
   * @description Executes logic for each rendering frame, such as capturing thumbnails or drawing editor overlays.
   */
  private onRenderFrame(): void {
    // The scene is on the canvas, the editor's overlays are not yet: the moment for a picture.
    if (
      this.thumbnailWaiters.length &&
      this.gl &&
      !this.editorService.gameCameraMissing()
    ) {
      const picture = ThumbnailCapture.capture(this.gl.canvas);
      for (const resolve of this.thumbnailWaiters.splice(0))
        picture.then(resolve, () => resolve(null));
    }
    // The selected camera's picture (not in the thumbnail, taken just before).
    this.cameraPreview?.end();
    // The Game view shows the game alone.
    if (this.outOfSceneView) return;
    // Before the gizmo of the selection, which clears the depth.
    this.skeletonView?.paint();
    if (this.editorSettings.settings.viewport.isGizmosVisible) this.scriptGizmos?.draw(this.scene, this.inspectorSelectedEntity ?? null);
    else this.scriptGizmos?.clear();
    if (!this.toolHasMouse) {
      this.gizmosBehaviour?.draw();
      if (this.particleShapeTool?.mouseClaimed) this.editorPickerBehaviour?.dropPress();
      else this.editorPickerBehaviour?.draw();
    }
    this.editorGridBehaviour?.draw();
  }

  /**
   * @method onUpdateFrame
   * @description Executes logic for each update frame, handling view mode changes, tool updates, and gizmo movements.
   * @param {number} ellapsed - The time elapsed since the last frame in milliseconds.
   */
  private onUpdateFrame(ellapsed: number): void {
    this.terrainGuide.apply(this.scene, !this.outOfSceneView);
    ViewQuality.hideEffects(!this.outOfSceneView && !this.editorSettings.settings.viewport.isPostEffectsVisible);
    if (this.outOfSceneView !== this.wasOutOfSceneView)
      this.onViewModeChanged(this.outOfSceneView);
    if (this.outOfSceneView) return;
    this.particlePreview.update(ellapsed);
    this.terrainEditBehaviour?.updateEditor(ellapsed);
    this.tilePaintTool?.updateEditor();
    this.shapeEditTool?.updateEditor();
    if (this.toolHasMouse || this.gizmosBehaviour?.mouseClaimed) this.particleShapeTool?.rest();
    else this.particleShapeTool?.updateEditor();
    if (!this.toolHasMouse && !this.particleShapeTool?.mouseClaimed)
      this.gizmosBehaviour?.updateEditor(ellapsed);
    this.editorPickerBehaviour?.update(ellapsed);
    this.editorGridBehaviour?.update(ellapsed);
    this.colliderGizmo?.update();
    this.sceneIcons?.update(this.scene);
    this.skeletonView?.update(this.poseTools.skeleton(), this.inspectorSelectedEntity ?? null, this.editorSettings.settings.viewport.isSkeletonVisible);
  }

  /**
   * @method onEditorSaveInStorage
   * @description Saves the current scene state to local session storage for quick recovery.
   */
  onEditorSaveInStorage(): void {
    const data = {
      scene: this.visibility.withSavedVisibility(() =>
        this.animationPreview.atRest(() => this.scene.toJsonObject()),
      ),
    };
    const jsonString = JSON.stringify(data);
    sessionStorage.setItem("omg_scene", jsonString);
  }

  /**
   * @method loadFromStorage
   * @description Loads the scene state from session storage if available.
   */
  loadFromStorage(): void {
    const sceneDataString = sessionStorage.getItem("omg_scene");
    if (sceneDataString) {
      this.sceneState = JSON.parse(sceneDataString);
      this.clearStorage();
    }
  }

  /**
   * @method clearStorage
   * @description Removes the saved scene data from session storage.
   */
  clearStorage(): void {
    sessionStorage.removeItem("omg_scene");
  }

  /**
   * @method createEditorBehaviours
   * @description Initializes or re-initializes all editor-specific visual and interaction behaviors (Grid, Gizmos, Pickers, etc.).
   */
  createEditorBehaviours(): void {
    this.editorGridBehaviour = new EditorGridBehaviour(this.gl);
    this.editorGridBehaviour.plane = this.editorService.viewport2D()
      ? "xy"
      : "xz";
    this.gizmosBehaviour = new GizmosBoxBehaviour(this.gl, this.editorService);
    this.editorPickerBehaviour = new EditorEntityPicker(
      this.gl,
      this.sceneTreeService,
    );
    this.editorPickerBehaviour.boundingBehaviour = this.gizmosBehaviour;
    // A new viewport (back from the code view): the old tools and their overlays go.
    this.terrainEditBehaviour?.destroy();
    this.tilePaintTool?.destroy();
    this.shapeEditTool?.destroy();
    this.particleShapeTool?.destroy();
    this.colliderGizmo?.destroy();
    this.terrainEditBehaviour = new TerrainEditBehaviour(
      this.gl,
      this.editorService,
    );
    this.tilePaintTool = new TilePaintTool(this.gl, this.editorService);
    this.shapeEditTool = new ShapeEditTool(this.gl, this.editorService);
    this.particleShapeTool = new ParticleShapeTool(this.gl, this.editorService);
    this.particleShapeTool.setTarget(this.inspectorSelectedEntity);
    this.colliderGizmo = new ColliderGizmo(this.gl);
    this.sceneIcons?.destroy();
    this.sceneIcons = new SceneIcons(this.gl);
    this.skeletonView?.destroy();
    this.skeletonView = new SkeletonView(this.gl);
    this.scriptGizmos?.destroy();
    this.scriptGizmos = new ScriptGizmos(this.gl);
    this.gizmosBehaviour.place = (bone, position) => this.poseTools.pull(bone, position);
    this.gizmosBehaviour.clicked = ({ x, y }) => {
      const bone = this.skeletonView?.boneAt(x, y);
      if (bone && bone !== this.inspectorSelectedEntity) this.sceneTreeService.onEntitySelected.emit(bone);
    };
    this.cameraPreview?.destroy();
    this.cameraPreview = new CameraPreview(this.gl);
    this.editorPickerBehaviour.skip = (e) => this.visibility.isLockedEntity(e);
    this.editorPickerBehaviour.gizmos = () => this.scriptGizmos?.pickable() ?? [];
    this.editorPickerBehaviour.iconAt = (x, y) => {
      const bone = this.skeletonView?.boneAt(x, y);
      if (bone) return bone;
      const entity = this.sceneIcons?.entityAt(x, y) ?? null;
      return entity && entity.show && !this.visibility.isLockedEntity(entity)
        ? entity
        : null;
    };

    if (this.settings) {
      this.updateEditorSettings(this.settings);
    }
  }

  /**
   * @method addEditorBehaviours
   * @description Attaches the editor behaviors to the scene object to ensure they are managed by the scene lifecycle.
   */
  addEditorBehaviours(): void {
    this.editorGridBehaviour.parent = this.scene;
    this.gizmosBehaviour.parent = this.scene;
    this.editorPickerBehaviour.parent = this.scene;
  }

  /**
   * @method updateEditorSettings
   * @description Applies the current editor settings to the relevant editor behaviors (Grid, Gizmos).
   * @param {EditorSettings} newSettings - The latest editor settings object.
   */
  private updateEditorSettings(newSettings: EditorSettings): void {
    if (!newSettings) return;

    this.settings = newSettings;
    if (this.editorGridBehaviour) {
      this.editorGridBehaviour.gridColor = this.settings.gridColor;
    }
    if (this.gizmosBehaviour) {
      this.gizmosBehaviour.snapSteps = this.settings.snap;
      this.gizmosBehaviour.selectedBoundingBoxColor =
        this.settings.selectedBoundingBoxColor;
      this.gizmosBehaviour.hoveredBoundingBoxColor =
        this.settings.hoveredBoundingBoxColor;
    }
  }

  /**
   * @method onFpsUpdated
   * @description Callback to receive and store the latest engine statistics.
   * @param {EngineStats} stats - The current engine statistics.
   */
  onFpsUpdated(stats: EngineStats): void {
    this.stats = stats;
  }

  /**
   * @method onFullscreenKey
   * @description Handles the Shift+Space key press to toggle fullscreen mode, preventing interference from input fields.
   * @param {Event} event - The keyboard event.
   */
  @HostListener("document:keydown.shift.space", ["$event"])
  onFullscreenKey(event: Event): void {
    const el = event.target as HTMLElement | null;
    if (
      el?.closest?.(
        "input, textarea, select, [contenteditable=''], [contenteditable='true'], .monaco-editor",
      )
    )
      return;
    if (this.editorState.centralView() === "code") return;
    // The game has the keys while it plays: running (Shift) and jumping (Space).
    if (this.playing && !this.isPaused && el?.tagName === "CANVAS") return;
    event.preventDefault();
    this.toggleFullscreen();
  }

  /**
   * @method onFocusKey
   * @description Handles the 'F' key press to focus the currently selected entity in the viewport, preventing interference from input fields.
   * @param {KeyboardEvent} event - The keyboard event.
   */
  @HostListener("document:keydown", ["$event"])
  onFocusKey(event: KeyboardEvent): void {
    if (event.key !== "f" && event.key !== "F") return;
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const el = event.target as HTMLElement | null;
    if (
      el?.closest?.(
        "input, textarea, select, [contenteditable=''], [contenteditable='true'], .monaco-editor",
      )
    )
      return;
    if (
      !this.inspectorSelectedEntity ||
      this.outOfSceneView ||
      this.editorState.centralView() === "code"
    )
      return;
    event.preventDefault();
    this.editorService.focusEntity(this.inspectorSelectedEntity);
  }

  /**
   * @method onSaveKey
   * @description Handles the Ctrl+S (or Cmd+S) key press to trigger scene saving, stopping propagation if the canvas has focus.
   * @param {KeyboardEvent} event - The keyboard event.
   */
  private readonly onSaveKey = (event: KeyboardEvent): void => {
    if (
      !(event.ctrlKey || event.metaKey) ||
      event.altKey ||
      event.key.toLowerCase() !== "s"
    )
      return;
    // The code editor has its own Save, and the scene is not on screen.
    if (this.editorState.centralView() === "code") return;
    // Windows with a file of their own save it themselves (a shader graph, a prop).
    if ((event.target as Element | null)?.closest?.("[data-saves-itself]")) return;
    event.preventDefault();
    if ((event.target as HTMLElement | null)?.tagName === "CANVAS")
      event.stopPropagation();
    if (!event.repeat) this.saveSceneToApi();
  };

  /** The scene as its file has it: its prefab instances' changes noted and its material files written. */
  private async readSceneToSave(projectId: string): Promise<JsonSerializedData> {
    // Prefab instances keep what they change from their prefab, so a newer prefab does not undo it.
    await this.prefabLinks.storeOverrides(this.scene);
    // Material files edited in the inspector are saved with the scene that shows them.
    try {
      await this.materialFiles.saveChanged(projectId, this.scene);
    } catch (error) {
      console.error("Failed to save material files", error);
      this.showToast(tr("error.material_files_save_failed"));
    }
    // Hidden in the editor is not hidden in the scene.
    return this.visibility.withSavedVisibility(() =>
      this.scene.toJsonObject(),
    );
  }

  /**
   * @method saveSceneToApi
   * @description Orchestrates the saving of the current scene or prefab to the backend API.
   * @returns {Promise<void>} A promise that resolves when the save operation is initiated.
   */
  async saveSceneToApi(): Promise<void> {
    // What is in the viewport is the game as it stands, maybe in another scene: not what the file should hold.
    if (this.playing) {
      this.showToast(tr("warn.stop_to_save"));
      return;
    }
    if (this.editingPrefab) {
      this.savePrefab();
      return;
    }
    const project = this.editorState.activeProject();
    if (!project || !project.id || !project.scene) {
      console.error("No active project or scene to save.");
      return;
    }

    if (!this.scene) {
      console.error("Scene is not loaded, cannot save.");
      return;
    }

    this.toast.show(tr("status.saving_scene"), 0);
    this.cdr.detectChanges();

    // The scene is read as it is without the clip in the Animation panel, shown again afterwards.
    const showAnimation = this.animationPreview.suspend();
    let sceneData: JsonSerializedData;
    try {
      sceneData = await this.readSceneToSave(project.id);
    } finally {
      showAnimation();
    }
    // Where the editor's camera is: the scene reopens there (the engine ignores it).
    const view = this.editorService.currentView();
    if (view) {
      sceneData["editorView"] = view;
      EditorViews.store(project.scene, view);
    }

    this.assetService
      .saveSceneAsset(project.id, project.scene, sceneData)
      .subscribe({
        next: (response) => {
          console.log("Scene saved successfully", response);
          this.sceneDirty.markClean();
          this.showToast(tr("status.scene_saved"));
          this.saveThumbnail(project.id, project.scene);
        },
        error: (err) => {
          console.error("Failed to save scene", err);
          this.showToast(tr("error.scene_save_failed"));
        },
      });
  }

  /**
   * @method nextFramePicture
   * @description Creates a promise that resolves with the next frame's picture (Blob) or null after a timeout.
   * @returns {Promise<Blob | null>} A promise resolving to the captured image or null.
   */
  private nextFramePicture(): Promise<Blob | null> {
    return new Promise((resolve) => {
      let done = false;
      const finish = (picture: Blob | null) => {
        if (done) return;
        done = true;
        resolve(picture);
      };
      this.thumbnailWaiters.push(finish);
      this.viewportPace.wake();
      setTimeout(() => {
        this.thumbnailWaiters = this.thumbnailWaiters.filter(
          (w) => w !== finish,
        );
        finish(null);
      }, 1500);
    });
  }

  /**
   * @method saveThumbnail
   * @description Captures the current frame and uploads it to the asset service to update the project thumbnail.
   * @param {string} projectId - The ID of the project.
   * @param {string} assetId - The ID of the asset (scene or prefab).
   * @returns {Promise<void>} A promise that resolves after the thumbnail is saved and the explorer is refreshed.
   */
  private async saveThumbnail(
    projectId: string,
    assetId: string,
  ): Promise<void> {
    try {
      const picture = await this.nextFramePicture();
      if (!picture) return;
      await firstValueFrom(
        this.assetService.saveThumbnail(projectId, assetId, picture),
      );
      // The Asset Explorer shows the new picture.
      await this.explorer.refresh();
    } catch (err) {
      console.warn("Could not save the thumbnail", err);
    }
  }

  /**
   * @method showToast
   * @description Displays a temporary notification toast message to the user.
   * @param {string} message - The message content for the toast.
   */
  private showToast(message: string): void {
    this.toast.show(message);
  }

  /**
   * @method onBeforeRender
   * @description Executes logic just before rendering, primarily used to start the camera preview for the selected entity.
   */
  private onBeforeRender(): void {
    if (this.outOfSceneView || !this.cameraPreview || !this.gl) return;
    const ratio =
      GAME_ASPECTS.find((a) => a.id === this.editorService.gameAspect())
        ?.ratio ||
      this.gl.drawingBufferWidth / Math.max(this.gl.drawingBufferHeight, 1);
    this.cameraPreview.begin(this.inspectorSelectedEntity, ratio);
  }

  /**
   * @property {boolean} outOfSceneView
   * @description Getter indicating if the Scene view is not the one shown: the Game and UI views have none of its tools.
   */
  get outOfSceneView(): boolean {
    return this.editorService.viewMode() !== "scene";
  }
  private wasOutOfSceneView = false;
  /**
   * @property {ViewMode | null} viewBeforePlay
   * @description Stores the view mode active before the user enters game mode, used for returning after stopping playback.
   */
  private viewBeforePlay: ViewMode | null = null;

  /**
   * @method onViewModeChanged
   * @description Updates editor tools and gizmos when the view mode transitions between editor and game.
   * @param {boolean} game - True if the view is now in game mode.
   */
  private onViewModeChanged(game: boolean): void {
    this.wasOutOfSceneView = game;
    if (game) {
      if (this.editorService.terrainTool.value)
        this.editorService.terrainTool.next(null);
      if (this.editorService.tilePaint.value)
        this.editorService.tilePaint.next(null);
      if (this.editorService.shapeEdit.value)
        this.editorService.shapeEdit.next(null);
      this.tilePaintTool?.updateEditor();
      this.shapeEditTool?.updateEditor();
      this.terrainEditBehaviour?.updateEditor(0);
      this.colliderGizmo?.setTarget(null);
      this.particleShapeTool?.rest();
      this.colliderGizmo?.update();
      this.sceneIcons?.clear();
      this.skeletonView?.clear();
      this.scriptGizmos?.clear();
    } else {
      this.colliderGizmo?.setTarget(this.inspectorSelectedEntity ?? null);
    }
  }

  /**
   * @method addGameCamera
   * @description Adds a new camera entity to the scene, positioned at the current editor camera location, and selects it.
   */
  addGameCamera(): void {
    const camera = this.editorService.addGameCamera();
    if (camera) this.sceneTreeService.onEntitySelected.emit(camera);
  }

  /**
   * @method toggleFullscreen
   * @description Toggles the fullscreen state of the editor canvas and requests a resize.
   */
  toggleFullscreen(): void {
    this.isFullScreen = !this.isFullScreen;
    this.cdr.detectChanges();
    this.editorService.requestCanvasResize();
  }
}
