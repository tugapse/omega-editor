import { SceneLoadWatchdog } from "./scene-load-watchdog";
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

import { firstValueFrom, Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { AssetService } from "src/app/api/services/asset.service";
import { ProjectService } from "src/app/api/services/project.service";
import { EntityPicker as EditorEntityPicker } from "./behaviours/scene-editor/entitypick.behaviour";
import { SceneIcons } from "./behaviours/scene-editor/scene-icons";
import { TerrainOverlay } from "./behaviours/scene-editor/terrain-overlay";
import { GizmosBoxBehaviour } from "./behaviours/scene-editor/gizmos-behaviour";
import { EditorGridBehaviour } from "./behaviours/scene-editor/grid-behaviour";
import { ToastService } from "./services/toast.service";
import { TerrainEditBehaviour } from "./behaviours/scene-editor/terrain-edit.behaviour";
import { ColliderGizmo } from "./behaviours/scene-editor/collider-gizmo";
import { EngineQualityService } from "./services/engine-quality.service";
import { AssetsExplorerComponent } from "./components/asset-explorer/assets-explorer.component";
import { Canvas, EngineStats } from "./components/canvas/canvas";
import { EngineStatsComponent } from "./components/engine-stats/engine-stats";
import { SceneTree } from "./components/scene-tree/scene-tree";
import { TopBar } from "./components/top-bar/top-bar";
import { AssetExplorerWindow } from "./components/window/window";
import { WorkspaceComponent } from "./components/workspace/workspace";
import { EditorInpector } from "./inspectors/inpector-window/inpector";
import { EditorStateService } from "./services/editor-state.service";
import { EditorService } from "./services/editor.service";
import { EditorSettingsService } from "./services/editor.settings";
import { SceneTreeService } from "./services/scene-tree.service";
import { WindowService } from "./services/window.service";
import { EditorMainMenu } from "./components/editor-main-menu/editor-main-menu";
import { NewTerrainDialog } from "./components/new-terrain-dialog/new-terrain-dialog";
import { HeightmapTerrainDialog } from "./components/heightmap-terrain-dialog/heightmap-terrain-dialog";
import { CodeWorkspaceComponent } from "../code-editor/editor/code-editor.component";
import {
  Scene,
  SceneEntity,
  JsonSerializedData,
  SceneManager,
  isPrefabData,
  instantiatePrefab,
  prefabFromEntity,
  PrefabData,
  Resources,
  Colors,
  Engine,
  ColliderBehaviour,
  PhysicsWorld,
  RapierBackend,
  RigidBodyBehaviour,
  TerrainBehaviour,
  prefabInstanceRoot,
} from "omega-game-engine";
import { LoadingService } from "src/app/services/loading.service";
import { EngineLogger } from "src/engine/logger";
import { EditorFooterPanelComponent } from "./components/footer-panel/footer-panel";
import { vec2, vec3 } from "gl-matrix";
import { dropPoint, raycastScene } from "./components/asset-explorer/drop-raycast";
import { captureCanvas } from "./scene/thumbnail-capture";
import { GAME_ASPECTS, type ViewMode } from "./scene/game-view";
import { CameraPreview } from "./behaviours/scene-editor/camera-preview";
import { newerView, readStoredView, storeView } from "./scene/editor-view";
import { AssetPlacementService, isPlaceable } from "./components/asset-explorer/asset-placement.service";
import { AssetsExplorerService } from "./components/asset-explorer/assets-explorer.service";
import { draggedAsset } from "./components/asset-explorer/asset-drag";
import { OMEGA_ASSET_DRAG_TYPE } from "./scene/texture-refs";
import { PrefabLinkService } from "./components/asset-explorer/prefab-link.service";
import { EditorVisibilityService } from "@editor/services/editor-visibility.service";
import { SceneHistoryService } from "@editor/services/scene-history.service";
import { SceneDirtyService } from "@editor/services/scene-dirty.service";
import { createDefaultScene } from "./scene/default-scene";
import { ConfirmationService } from "src/app/services/confirmation.service";
import { EditorSettings } from "./interfaces/editor-settings";
import { appUrl } from "src/app/app-url";
import { scoped } from '../i18n/i18n';

const tr = scoped('editor');

/** How long a scene may take to load before the editor offers a way out. */
const SCENE_LOAD_TIMEOUT_MS = 60_000;

@Component({
  selector: "app-editor",
  imports: [
    CommonModule,
    EditorInpector,
    TopBar,
    SceneTree,
    NewTerrainDialog,
    HeightmapTerrainDialog,
    AssetExplorerWindow,
    EngineStatsComponent,
    WorkspaceComponent,
    EditorMainMenu,
    CodeWorkspaceComponent,
    Canvas,
    EditorFooterPanelComponent,
  ],
  templateUrl: "./editor.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: "./editor.scss",
})
export class Editor implements OnDestroy, AfterViewInit, OnInit {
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
  private readonly loadWatchdog = new SceneLoadWatchdog(SCENE_LOAD_TIMEOUT_MS, () => this.onLoadTimeout());
  private placement = inject(AssetPlacementService);
  private explorer = inject(AssetsExplorerService);
  private prefabLinks = inject(PrefabLinkService);
  private visibility = inject(EditorVisibilityService);
  private sceneHistory = inject(SceneHistoryService);
  private sceneDirty = inject(SceneDirtyService);
  private confirmation = inject(ConfirmationService);
  /** Set while a prefab is open on its own (prefab mode) instead of a scene. */
  editingPrefab: { id: string; name: string; data: PrefabData } | null = null;
  isFullScreen: boolean = false;
  stats!: EngineStats;

  protected gl!: WebGL2RenderingContext;
  protected sceneState?: JsonSerializedData | null = null;
  protected editorGridBehaviour!: EditorGridBehaviour;
  protected gizmosBehaviour!: GizmosBoxBehaviour;
  protected editorPickerBehaviour!: EditorEntityPicker;
  protected terrainEditBehaviour?: TerrainEditBehaviour;
  protected colliderGizmo?: ColliderGizmo;
  protected sceneIcons?: SceneIcons;
  protected cameraPreview?: CameraPreview;
  /** The physics of the scene while it plays (made on Play when the scene has physics, gone on Stop). */
  private physics: PhysicsWorld | null = null;
  /** Rapier, loaded the first time a scene with physics plays. */
  private static rapier: Promise<RapierBackend> | null = null;

  private settings!: EditorSettings;
  private destroy$ = new Subject<void>();
  private projectService = inject(ProjectService);
  /** Saves waiting for the next frame's picture (taken before gizmos and the grid are drawn). */
  private thumbnailWaiters: ((picture: Blob | null) => void)[] = [];
  /** The scene or prefab whose camera view is remembered. */
  private viewAssetId: string | null = null;

  public get isLeftVisible() {
    return this.editorSettings.settings.workspace.showLeftpanel;
  }
  public get isRightVisible() {
    return this.editorSettings.settings.workspace.showRightpanel;
  }
  public get isFooterVisible() {
    return this.editorSettings.settings.workspace.showFooter;
  }
  public get isInspectorFloating() {
    return !!this.editorSettings.settings.workspace.inspectorFloating;
  }

  public get isEngineStatsVisible() {
    return this.editorSettings.settings.viewport.isEngineStatsVisible;
  }
  public set isEngineStatsVisible(value: boolean) {
    this.editorSettings.settings.viewport.isEngineStatsVisible = value;
    this.editorSettings.saveSettings();
  }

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
    (window as any)["omegaEditor"] = this;
    // The code view replaces the viewport: what was drawn over it goes too.
    // Back from it, the scripts may have changed: reload them and the scene.
    let previousView = this.editorState.centralView();
    effect(() => {
      const view = this.editorState.centralView();
      if (view !== "canvas") TerrainOverlay.releaseAll();
      if (previousView === "code" && view === "canvas") untracked(() => void this.reloadAfterCode());
      previousView = view;
    });
    // The 2D view faces the XY plane: the grid lies there instead of on the ground.
    effect(() => {
      const plane = this.editorService.viewport2D() ? "xy" : "xz";
      if (this.editorGridBehaviour) this.editorGridBehaviour.plane = plane;
    });
  }

  ngOnInit(): void {
    this.loadingservice.show();
    window.addEventListener("keydown", this.onSaveKey, true);
  }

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
        .then((engine) =>
          this.handleEngineReloaded(projectId, sceneId, engine),
        )
        .catch((error) => {
          EngineLogger.error(tr('error.engine_start_failed'), error);
          this.showLoadError(tr('error.engine_start_failed_details', { value1: ((error as Error)?.message ?? error) }));
        });
    } else {
      this.router.navigate(["/invalid-project"]);
    }
  }

  handleEngineReloaded(
    projectId: string,
    sceneId: string,
    engine: Engine | null,
  ) {
    this.assetService
      .getTextAssetContent(projectId, sceneId)
      .subscribe({
        next: (textContent) => {
          try {
            const sceneData = JSON.parse(textContent) as JsonSerializedData;
            if (isPrefabData(sceneData)) {
              this.openPrefabMode(projectId, sceneId, sceneData).catch((error) => {
                EngineLogger.error(tr('error.opening_prefab'), error);
                this.showLoadError(tr('error.prefab_open_failed', { value1: ((error as Error)?.message ?? error) }));
              });
              return;
            }
            Editor.rememberScene(projectId, sceneId);
            // The projects hub's "Continue" and "Open in editor" go back to it.
            this.projectService.markOpened(projectId, sceneId).subscribe({ error: (err) => console.warn("Could not record the opened scene", err) });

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
                EngineLogger.error(tr('error.loading_scene'), error);
                this.showLoadError(tr('error.scene_read_failed', { value1: ((error as Error)?.message ?? error) }));
              });
          } catch (error) {
            EngineLogger.error(tr('error.generic'), error);
            this.showLoadError(tr('error.invalid_json'));
          }
        },
        error: (error) => {
          EngineLogger.error(tr('error.download_scene_failed'), error);
          this.showLoadError(
            error?.status === 404
              ? tr('error.scene_missing')
              : tr('error.download_scene_generic'),
          );
        },
      });
  }

  /**
   * What follows a loaded scene. The scene is already up: a failure here is
   * told in a toast, never by the load error panel over a working scene.
   */
  private async afterSceneLoaded(scene: Scene, sceneId: string, sceneData: JsonSerializedData): Promise<void> {
    try {
      // Back where you were: the newer of the view saved with the scene and this browser's.
      this.restoreView(sceneId, newerView(readStoredView(sceneId), sceneData["editorView"]));
    } catch (error) {
      console.warn("Could not restore the editor view", error);
    }
    try {
      // Prefabs edited since this scene was saved: bring their instances up to date.
      const updated = await this.prefabLinks.refreshScene(scene);
      if (updated) this.explorer.notify(tr('status.prefab_updated', { updated: updated, value1: updated > 1 ? "s" : "" }));
    } catch (error) {
      EngineLogger.error(tr('error.prefab_refresh_failed'), error);
      this.showToast(tr('error.prefab_refresh_failed'));
    }
  }

  /** The load went past its time: the loading screen gives way to a choice. */
  private onLoadTimeout(): void {
    if (this.scene || this.loadError) return;
    this.loadSlow = true;
    this.showLoadError(tr('error.load_timeout'));
  }

  /** Keep waiting for a slow load: the loading screen again, and the clock restarts. */
  keepWaiting(): void {
    this.loadError = null;
    this.loadSlow = false;
    this.loadingservice.show();
    this.loadWatchdog.arm();
    this.cdr.markForCheck();
  }

  /** The last scene opened in a project, to go back to from prefab mode. */
  private static rememberScene(projectId: string, sceneId: string): void {
    try {
      sessionStorage.setItem(`omega.lastScene.${projectId}`, sceneId);
    } catch {
      /* not remembered: Back goes to the project page */
    }
  }

  private static lastScene(projectId: string): string | null {
    try {
      return sessionStorage.getItem(`omega.lastScene.${projectId}`);
    } catch {
      return null;
    }
  }

  /**
   * Prefab mode: the prefab alone in a neutral scene (a light; the lights
   * are not part of the prefab). Save writes the prefab back.
   */
  private async openPrefabMode(projectId: string, prefabId: string, data: PrefabData): Promise<void> {
    const neutral = createDefaultScene(tr('title.prefab_mode', { name: data.name })).toJsonObject();
    const scene = await SceneManager.loadScene(this.gl, neutral);
    // The environment is not saved with the prefab, nor listed in the tree.
    for (const entity of scene.objects) entity.transient = true;
    await instantiatePrefab(this.gl, scene, data, { keepIds: true });
    const name = this.explorer.findFile(prefabId)?.name ?? `${data.name}.prefab`;
    this.editingPrefab = { id: prefabId, name, data };
    this.editorService.loadScene(scene);
    this.loadWatchdog.disarm();
    this.sceneHistory.clear();
    this.sceneDirty.markClean();
    this.editorService.requestCanvasResize();
    this.restoreView(prefabId, readStoredView(prefabId));
    this.cdr.markForCheck();
  }

  /** Leaves prefab mode for the last scene of the project (or its page). */
  leavePrefabMode(): void {
    const project = this.editorState.activeProject();
    if (!project) return;
    this.confirmation
      .confirm({ title: tr('title.leave_prefab'), message: tr('question.leave_prefab'), confirmText: tr('button.back_to_scene') })
      .subscribe((ok) => {
        if (!ok) return;
        const last = Editor.lastScene(project.id);
        if (last && last !== project.scene) window.location.assign(appUrl(`editor/${project.id}/${last}`));
        else this.router.navigate(["/home", project.id]);
      });
  }

  /** Saves the open prefab (prefab mode). */
  private savePrefab(): void {
    const project = this.editorState.activeProject();
    const editing = this.editingPrefab;
    if (!project || !editing || !this.scene) return;
    const data = this.currentPrefabData(editing.data);
    if (!data) {
      this.showToast(tr('error.prefab_no_entities'));
      return;
    }
    this.toast.show(tr('status.saving_prefab'), 0);
    this.cdr.detectChanges();
    this.assetService.updateRawAssetContent(project.id, editing.id, { text: JSON.stringify(data) }).subscribe({
      next: () => {
        editing.data = data;
        this.sceneDirty.markClean();
        this.showToast(tr('status.prefab_saved'));
        this.saveThumbnail(project.id, editing.id);
      },
      error: () => this.showToast(tr('error.prefab_save_failed')),
    });
  }

  private showLoadError(message: string): void {
    this.loadWatchdog.disarm();
    this.loadError = message;
    this.loadingservice.hide();
    this.cdr.markForCheck();
  }

  goHome(): void {
    const project = this.editorState.activeProject();
    this.router.navigate(project ? ["/home", project.id] : ["/home"]);
  }

  /** Prefabs and models dragged from the Asset Explorer onto the viewport are added to the scene. */
  onViewportDragOver(event: DragEvent): void {
    if (event.dataTransfer?.types.includes(OMEGA_ASSET_DRAG_TYPE)) {
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    }
  }

  async onViewportDrop(event: DragEvent): Promise<void> {
    const asset = draggedAsset(event);
    if (!asset) return;
    if (this.inGameView) {
      event.preventDefault();
      this.explorer.notify(tr('error.switch_to_scene_view'), "error");
      return;
    }
    event.preventDefault();
    const file = this.explorer.findFile(asset.id);
    if (!file || !isPlaceable(file)) {
      this.explorer.notify(tr('error.invalid_drop_asset'), "error");
      return;
    }
    try {
      await this.placement.place(file, null, this.dropPointAt(event));
      if (!/\.prefab$/i.test(file.name)) await this.explorer.refresh();
    } catch (err) {
      this.explorer.notify(tr('error.asset_open_failed', { name: file.name, value1: (err as Error).message }), "error");
    }
  }

  /**
   * Double-click in the viewport: on a terrain, the camera centres the spot
   * clicked; on an entity, it frames it (as F). Not while a terrain tool
   * uses the mouse (sculpting, painting).
   */
  onViewportDoubleClick(event: MouseEvent): void {
    if (event.button !== 0 || this.inGameView || this.terrainEditBehaviour?.mouseClaimed || !this.scene) return;
    const ray = this.mouseRay(event);
    if (!ray) return;
    const hit = raycastScene(this.scene, ray.origin, ray.direction);
    if (!hit?.entity) return;
    if (hit.entity.getBehaviour(TerrainBehaviour)) this.editorService.focusPoint(hit.point);
    else this.editorService.focusEntity(prefabInstanceRoot(hit.entity) ?? hit.entity);
  }

  /** The world ray under the mouse (null before the canvas has a size). */
  private mouseRay(event: MouseEvent): { origin: vec3; direction: vec3 } | null {
    const camera = this.editorService.camera;
    const canvas = this.gl?.canvas as HTMLCanvasElement | undefined;
    if (!camera || !canvas) return null;
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    const ray = camera.screenToWorldRay(vec2.fromValues(event.clientX - r.x, event.clientY - r.y), r.width, r.height);
    return vec3.length(ray.direction) ? ray : null;
  }

  /**
   * Where an asset dropped at the mouse goes: on the entity (or terrain)
   * under it, else on the ground in front of the camera.
   */
  private dropPointAt(event: DragEvent): vec3 | undefined {
    const ray = this.mouseRay(event);
    if (!ray || !this.scene) return undefined;
    return dropPoint(this.scene, ray.origin, ray.direction).point;
  }

  /**
   * Puts the camera at the saved view, or, with none, frames everything the
   * scene draws (models and terrains may still be loading: tried a few times).
   */
  private restoreView(assetId: string, view: ReturnType<typeof newerView>): void {
    this.viewAssetId = assetId;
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

  /** Remembers in this browser where the camera is in the open scene or prefab. */
  private rememberView(): void {
    const view = this.editorService.currentView();
    if (this.viewAssetId && view && !this.loadError) storeView(this.viewAssetId, view);
  }

  @HostListener("window:beforeunload")
  onBeforeUnload(): void {
    this.rememberView();
  }

  ngOnDestroy(): void {
    window.removeEventListener("keydown", this.onSaveKey, true);
    this.loadWatchdog.disarm();
    this.rememberView();
    this.destroy$.next();
    this.destroy$.complete();
    this.editorService.gameEngine?.destroy();
    this.terrainEditBehaviour?.destroy();
    this.colliderGizmo?.destroy();
    this.sceneIcons?.destroy();
    this.cameraPreview?.destroy();
    // Free the textures/meshes loaded for this view's WebGL context.
    if (this.gl) Resources.releaseContext(this.gl);
  }

  /**
   * Back from the code editor: the project's compiled scripts again (they may
   * have changed) and the scene rebuilt with them, keeping its unsaved edits
   * (or the prefab being edited) and the selection.
   */
  private async reloadAfterCode(): Promise<void> {
    const projectId = this.editorState.activeProject()?.id;
    if (!this.scene || !this.gl || !projectId) return;
    this.loadingservice.show(tr('status.reloading_scripts'));
    try {
      // Playing: back to the scene as it was before Play first.
      if (this.scene.isRunning || this.isPaused) await this.onSceneStop(this.scene);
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
      const selected = selectedId ? this.scene.objects.find((e) => e.uuid === selectedId) : undefined;
      if (selected) this.sceneTreeService.onEntitySelected.emit(selected);
    } catch (error) {
      EngineLogger.error(tr('error.reload_scripts_failed'), error);
      this.showToast(tr('error.reload_scripts_failed'));
      this.loadingservice.hide();
    }
  }

  /** The prefab being edited as it is now in the view (unsaved changes included). */
  private currentPrefabData(saved: PrefabData): PrefabData | null {
    const root =
      this.scene.objects.find((e) => e.uuid === saved.root) ??
      this.scene.objects.find((e) => !e.transient && !e.transform.parent?.parentEntity);
    return root ? this.visibility.withSavedVisibility(() => prefabFromEntity(root, { name: saved.name, source: saved.source })) : null;
  }

  onGlContextCreated(gl: WebGL2RenderingContext): void {
    this.gl = gl;
    // The engine's input is set up by the canvas (outside Angular's zone).
    this.editorService.onRenderingContextCreated.emit(this.gl);
    this.createEditorBehaviours();
  }

  protected onSceneLoaded(scene: Scene): void {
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

  protected async onScenePlay(scene: Scene): Promise<void> {
    if (this.scene.isRunning || this.isPaused) {
      this.scene.isRunning = true;
      this.isPaused = false;
      if (this.physics) this.physics.paused = false;
      return;
    }
    this.viewBeforePlay = this.editorService.viewMode();
    this.editorService.setViewMode("game");
    this.sceneState = SceneManager.creatSceneSnapshot(scene);
    // The world first: bodies and colliders join it when the scene initialises.
    await this.startPhysics(scene);
    this.scene.initialize();
    this.scene.isRunning = true;
    this.isPaused = false;
  }

  /**
   * A physics world for a scene with bodies, colliders or a terrain, before
   * it plays. Rapier is loaded the first time it is needed (it is large).
   */
  private async startPhysics(scene: Scene): Promise<void> {
    this.physics = null;
    const needed = scene.objects.some((e) => e.getBehaviour(RigidBodyBehaviour) || e.getBehaviour(ColliderBehaviour) || e.getBehaviour(TerrainBehaviour));
    if (!needed) return;
    try {
      Editor.rapier ??= import("@dimforge/rapier3d-compat").then((m) => RapierBackend.load(m.default));
      const backend = await Editor.rapier;
      this.physics = new PhysicsWorld(backend);
      PhysicsWorld.main = this.physics;
      scene.addBehaviour(this.physics);
    } catch (err) {
      Editor.rapier = null;
      console.error("[physics] Rapier did not load; the scene plays without physics.", err);
    }
  }

  protected onScenePause(scene: Scene): void {
    if (scene.isRunning == false) return;
    scene.isRunning = false;
    this.isPaused = true;
    // The world steps with the scene's behaviours even while it is stopped.
    if (this.physics) this.physics.paused = true;
  }

  protected async onSceneStop(scene: Scene): Promise<void> {
    if (scene.isRunning == false && this.isPaused == false) return;
    this.loadingservice.show(tr('status.reloading_scene'));
    scene.isRunning = false;
    this.isPaused = false;
    if (this.viewBeforePlay) this.editorService.setViewMode(this.viewBeforePlay);
    this.viewBeforePlay = null;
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
      EngineLogger.error(tr('error.stop_reload_failed'), error);
      this.loadingservice.hide();
      this.showToast(tr('error.stop_reload_failed'));
    }
  }

  protected onSceneTreeEntitySelected(entity: SceneEntity): void {
    this.inspectorSelectedEntity = entity;
    this.gizmosBehaviour.setTargetEntity(entity);
    this.colliderGizmo?.setTarget(entity);
    if (this.sceneIcons) this.sceneIcons.selected = entity ?? null;
  }

  protected subscribeEvents(): void {
    this.sceneTreeService.onEntitySelected
      .pipe(takeUntil(this.destroy$))
      .subscribe(this.onSceneTreeEntitySelected.bind(this));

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

  private onCanvasResize(size: { width: number; height: number }) {
    if (this.scene) {
      this.scene.renderPipeline.resize(size.width, size.height);
    }
  }

  private onRenderFrame(): void {
    // The scene is on the canvas, the editor's overlays are not yet: the moment for a picture.
    if (this.thumbnailWaiters.length && this.gl && !this.editorService.gameCameraMissing()) {
      const picture = captureCanvas(this.gl.canvas);
      for (const resolve of this.thumbnailWaiters.splice(0)) picture.then(resolve, () => resolve(null));
    }
    // The selected camera's picture (not in the thumbnail, taken just before).
    this.cameraPreview?.end();
    // The Game view shows the game alone.
    if (this.inGameView) return;
    if (!this.terrainEditBehaviour?.mouseClaimed) {
      this.gizmosBehaviour?.draw();
      this.editorPickerBehaviour?.draw();
    }
    this.editorGridBehaviour?.draw();
  }

  private onUpdateFrame(ellapsed: number): void {
    if (this.inGameView !== this.wasGameView) this.onViewModeChanged(this.inGameView);
    if (this.inGameView) return;
    this.terrainEditBehaviour?.updateEditor(ellapsed);
    if (!this.terrainEditBehaviour?.mouseClaimed) this.gizmosBehaviour?.updateEditor(ellapsed);
    this.editorPickerBehaviour?.update(ellapsed);
    this.editorGridBehaviour?.update(ellapsed);
    this.colliderGizmo?.update();
    this.sceneIcons?.update(this.scene);
  }

  onEditorSaveInStorage(): void {
    const data = {
      scene: this.visibility.withSavedVisibility(() => this.scene.toJsonObject()),
    };
    const jsonString = JSON.stringify(data);
    sessionStorage.setItem("omg_scene", jsonString);
  }

  loadFromStorage(): void {
    const sceneDataString = sessionStorage.getItem("omg_scene");
    if (sceneDataString) {
      this.sceneState = JSON.parse(sceneDataString);
      this.clearStorage();
    }
  }

  clearStorage(): void {
    sessionStorage.removeItem("omg_scene");
  }

  createEditorBehaviours(): void {
    this.editorGridBehaviour = new EditorGridBehaviour(this.gl);
    this.editorGridBehaviour.plane = this.editorService.viewport2D() ? "xy" : "xz";
    this.gizmosBehaviour = new GizmosBoxBehaviour(this.gl, this.editorService);
    this.editorPickerBehaviour = new EditorEntityPicker(
      this.gl,
      this.sceneTreeService,
    );
    this.editorPickerBehaviour.boundingBehaviour = this.gizmosBehaviour;
    // A new viewport (back from the code view): the old tools and their overlays go.
    this.terrainEditBehaviour?.destroy();
    this.colliderGizmo?.destroy();
    this.terrainEditBehaviour = new TerrainEditBehaviour(this.gl, this.editorService);
    this.colliderGizmo = new ColliderGizmo(this.gl);
    this.sceneIcons?.destroy();
    this.sceneIcons = new SceneIcons(this.gl);
    this.cameraPreview?.destroy();
    this.cameraPreview = new CameraPreview(this.gl);
    this.editorPickerBehaviour.skip = (e) => this.visibility.isLockedEntity(e);
    this.editorPickerBehaviour.iconAt = (x, y) => {
      const entity = this.sceneIcons?.entityAt(x, y) ?? null;
      return entity && entity.show && !this.visibility.isLockedEntity(entity) ? entity : null;
    };

    if (this.settings) {
      this.updateEditorSettings(this.settings);
    }
  }

  addEditorBehaviours(): void {
    this.editorGridBehaviour.parent = this.scene;
    this.gizmosBehaviour.parent = this.scene;
    this.editorPickerBehaviour.parent = this.scene;
  }

  private updateEditorSettings(newSettings: EditorSettings): void {
    if (!newSettings) return;

    this.settings = newSettings;
    if (this.editorGridBehaviour) {
      this.editorGridBehaviour.gridColor = this.settings.gridColor;
    }
    if (this.gizmosBehaviour) {
      this.gizmosBehaviour.selectedBoundingBoxColor =
        this.settings.selectedBoundingBoxColor;
      this.gizmosBehaviour.hoveredBoundingBoxColor =
        this.settings.hoveredBoundingBoxColor;
    }
  }

  onFpsUpdated(stats: EngineStats): void {
    this.stats = stats;
  }

  /** Shift+Space: the viewport alone, or the panels back (as Unity's maximize). */
  @HostListener("document:keydown.shift.space", ["$event"])
  onFullscreenKey(event: Event): void {
    const el = event.target as HTMLElement | null;
    if (el?.closest?.("input, textarea, select, [contenteditable=''], [contenteditable='true'], .monaco-editor")) return;
    if (this.editorState.centralView() === "code") return;
    event.preventDefault();
    this.toggleFullscreen();
  }

  /** F frames the selected entity (not while typing in a field). */
  @HostListener("document:keydown", ["$event"])
  onFocusKey(event: KeyboardEvent): void {
    if (event.key !== "f" && event.key !== "F") return;
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const el = event.target as HTMLElement | null;
    if (el?.closest?.("input, textarea, select, [contenteditable=''], [contenteditable='true'], .monaco-editor")) return;
    if (!this.inspectorSelectedEntity || this.inGameView || this.editorState.centralView() === "code") return;
    event.preventDefault();
    this.editorService.focusEntity(this.inspectorSelectedEntity);
  }

  /**
   * Ctrl+S saves the scene. Listened in the capture phase so that, when the
   * viewport has focus, the key never reaches the engine's canvas listener
   * (the S would otherwise move the editor camera).
   */
  private readonly onSaveKey = (event: KeyboardEvent): void => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.key.toLowerCase() !== "s") return;
    event.preventDefault();
    if ((event.target as HTMLElement | null)?.tagName === "CANVAS") event.stopPropagation();
    if (!event.repeat) this.saveSceneToApi();
  };

  async saveSceneToApi(): Promise<void> {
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

    this.toast.show(tr('status.saving_scene'), 0);
    this.cdr.detectChanges();

    // Prefab instances keep what they change from their prefab, so a newer prefab does not undo it.
    await this.prefabLinks.storeOverrides(this.scene);
    // Hidden in the editor is not hidden in the scene.
    const sceneData = this.visibility.withSavedVisibility(() => this.scene.toJsonObject());
    // Where the editor's camera is: the scene reopens there (the engine ignores it).
    const view = this.editorService.currentView();
    if (view) {
      sceneData["editorView"] = view;
      storeView(project.scene, view);
    }

    this.assetService
      .saveSceneAsset(project.id, project.scene, sceneData)
      .subscribe({
        next: (response) => {
          console.log("Scene saved successfully", response);
          this.sceneDirty.markClean();
          this.showToast(tr('status.scene_saved'));
          this.saveThumbnail(project.id, project.scene);
        },
        error: (err) => {
          console.error("Failed to save scene", err);
          this.showToast(tr('error.scene_save_failed'));
        },
      });
  }

  /** A picture of the next frame (null when no frame comes within a second and a half). */
  private nextFramePicture(): Promise<Blob | null> {
    return new Promise((resolve) => {
      let done = false;
      const finish = (picture: Blob | null) => {
        if (done) return;
        done = true;
        resolve(picture);
      };
      this.thumbnailWaiters.push(finish);
      setTimeout(() => {
        this.thumbnailWaiters = this.thumbnailWaiters.filter((w) => w !== finish);
        finish(null);
      }, 1500);
    });
  }

  /** After a save: the scene's or prefab's picture for the projects hub and the Asset Explorer. */
  private async saveThumbnail(projectId: string, assetId: string): Promise<void> {
    try {
      const picture = await this.nextFramePicture();
      if (!picture) return;
      await firstValueFrom(this.assetService.saveThumbnail(projectId, assetId, picture));
      // The Asset Explorer shows the new picture.
      await this.explorer.refresh();
    } catch (err) {
      console.warn("Could not save the thumbnail", err);
    }
  }

  private showToast(message: string): void {
    this.toast.show(message);
  }

  /** In the Scene view, a selected camera also draws its preview this frame. */
  private onBeforeRender(): void {
    if (this.inGameView || !this.cameraPreview || !this.gl) return;
    const ratio = GAME_ASPECTS.find((a) => a.id === this.editorService.gameAspect())?.ratio || this.gl.drawingBufferWidth / Math.max(this.gl.drawingBufferHeight, 1);
    this.cameraPreview.begin(this.inspectorSelectedEntity, ratio);
  }

  /** The viewport shows the Game view (no editor tools). */
  get inGameView(): boolean {
    return this.editorService.viewMode() === "game";
  }
  private wasGameView = false;
  /** The view mode before Play (Stop goes back to it). */
  private viewBeforePlay: ViewMode | null = null;

  /**
   * Entering the Game view puts the editor's tools away: the terrain tool
   * is dropped and the overlays (brush, colliders) are cleared.
   */
  private onViewModeChanged(game: boolean): void {
    this.wasGameView = game;
    if (game) {
      if (this.editorService.terrainTool.value) this.editorService.terrainTool.next(null);
      this.terrainEditBehaviour?.updateEditor(0);
      this.colliderGizmo?.setTarget(null);
      this.colliderGizmo?.update();
      this.sceneIcons?.clear();
    } else {
      this.colliderGizmo?.setTarget(this.inspectorSelectedEntity ?? null);
    }
  }

  /** The Game view's "Add Camera": a main camera where the editor camera is, selected. */
  addGameCamera(): void {
    const camera = this.editorService.addGameCamera();
    if (camera) this.sceneTreeService.onEntitySelected.emit(camera);
  }

  toggleFullscreen(): void {
    this.isFullScreen = !this.isFullScreen;
    this.cdr.detectChanges();
    this.editorService.requestCanvasResize();
  }
}
