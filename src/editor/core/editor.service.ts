import type { TilePaintState } from '@editor/sprites/tile-paint-state';
import type { ShapeEditState } from '@editor/sprites/shape-edit-state';
import { ProjectSettingsService } from '@editor/project/project-settings.service';
import { effect, EventEmitter, inject, Injectable, signal, untracked } from "@angular/core";
import {
  DependencyManager,
  Camera,
  CameraFlyBehaviour,
  CanvasViewport,
  Engine,
  QualityOverrides,
  Scene,
  SceneEntity,
  Sound,
} from "omega-game-engine";
import { BehaviorSubject, Subject } from "rxjs";
import type { TerrainToolState } from "@editor/terrain/tools/terrain-edit.behaviour";
import { TransformSpace } from "@editor/viewport/scene-editor/transform-space.enum";
import { EditorStateService } from "./editor-state.service";
import { ViewQuality } from '@editor/quality/view-quality';
import { EditorSettingsService } from "./editor.settings";
import type { ViewportCameraSettings } from "@editor/core/editor-settings";
import { EditorResourceLoader } from "@editor/assets/editor-resource-loader.service";
import { API_URL } from "src/app/api/api-url.token";
import { AuthService } from "src/app/api/services/auth.service";
import { AssetCodeService } from "src/code-editor/asset-code.service";
import { ScriptBuildService } from "src/code-editor/script-build.service";
import { quat, vec3 } from "gl-matrix";
import { GameAspectId, ViewMode, GameView } from "@editor/viewport/camera/game-view";
import { EditorView, FRAME_DIRECTION, MAX_FRAME_RADIUS, EditorViews } from "@editor/viewport/camera/editor-views";
import { Viewport2DController } from "@editor/viewport/camera/viewport-2d-controller";
import { EditorCameraBehaviour } from "@editor/viewport/scene-editor/editor-camera-behaviour";
import { scoped } from "../../i18n/i18n";
import { GizmoMode } from "@editor/viewport/gizmos/gizmo-mode.enum";
import { CameraFocus } from "@editor/viewport/camera/camera-focus";
import { EntityTree } from "@editor/scene/entities/entity-tree";
import { GameCamera } from "src/runtime/game-camera";
import { ScriptRegistryService } from "./script-registry.service";

const tr = scoped("editor.services.editor");

/**
 * @class EditorService
 * @description Manages the core state, rendering context, and interaction logic for the editor environment.
 * It handles scene loading, camera manipulation (3D/2D), engine lifecycle, and synchronization with editor settings.
 * @injectable()
 */
@Injectable({ providedIn: "root" })
export class EditorService {
  private _gameEngine!: Engine | null;
  private editorStateService: EditorStateService = inject(EditorStateService);
  apiUrl = inject(API_URL);
  private authService = inject(AuthService);
  private codeService = inject(AssetCodeService);
  private scriptBuild = inject(ScriptBuildService);
  private scriptRegistry = inject(ScriptRegistryService);
  public readonly resourceLoader = inject(EditorResourceLoader);

  /** Emitted when a scene is successfully loaded into the editor. */
  public onSceneLoaded = new EventEmitter<Scene>();
  /** Emitted when the scene is set to play mode. */
  public onScenePlay = new EventEmitter<Scene>();
  /** Emitted when the scene is set to pause mode. */
  public onScenePause = new EventEmitter<Scene>();
  /** Emitted when the scene is set to stop mode. */
  public onSceneStop = new EventEmitter<Scene>();
  /** Emitted whenever the scene state is updated (e.g., entity added/modified). */
  public onSceneUpdated = new EventEmitter<Scene>();
  /** Emitted when the scene has been edited in place (e.g., gizmo drag, terrain stroke), indicating unsaved changes. */
  public sceneEdited = new EventEmitter<void>();
  /** Asks for the inspector to be built again: what it shows changed underneath it (a renderer's shader). */
  public inspectAgain = new EventEmitter<void>();
  /** Emitted when the user requests the editor to save the current state. */
  public onEditorSaveStateRequest = new EventEmitter();
  /** Emitted to signal the current running state of the editor/scene. */
  public editorRunningState = new EventEmitter<boolean>();

  /** Emitted when the WebGL2RenderingContext is successfully created. */
  public onRenderingContextCreated = new EventEmitter<WebGL2RenderingContext>();
  /** BehaviorSubject notifying subscribers of requested canvas resize dimensions. */
  public onCanvasRequestResize = new BehaviorSubject<{
    width: number;
    height: number;
  }>({ width: 0, height: 0 });
  /** Emitted when the canvas needs to be reset (e.g., after a resize event). */
  public onCanvasRequestReset = new EventEmitter();

  /** BehaviorSubject providing the current GL context for rendering. */
  public onRenderFrame = new BehaviorSubject<WebGL2RenderingContext | null>(
    null,
  );
  /** BehaviorSubject providing the current frame count. */
  public onUpdateFrame = new BehaviorSubject<number>(0);
  /** Subject emitting the GL context just before a rendering frame begins. */
  public onBeforeRender = new Subject<WebGL2RenderingContext>();

  /** BehaviorSubject controlling the active gizmo mode. */
  public gizmoMode = new BehaviorSubject<GizmoMode>(GizmoMode.Translate);
  /** BehaviorSubject holding the currently selected terrain tool state. */
  public terrainTool = new BehaviorSubject<TerrainToolState | null>(null);
  /** The tile brush, while a tilemap inspector has it on. */
  public tilePaint = new BehaviorSubject<TilePaintState | null>(null);
  /** The sprite shape whose points the Scene view edits, while its inspector has that on. */
  public shapeEdit = new BehaviorSubject<ShapeEditState | null>(null);
  /** Emitted when the terrain history (undo/redo) has changed. */
  public terrainHistoryChanged = new EventEmitter<void>();
  /** BehaviorSubject controlling the current transformation space (Local/World). */
  public transformSpace = new BehaviorSubject<TransformSpace>(
    TransformSpace.Local,
  );
  private _canvas!: HTMLCanvasElement | null;
  /**
   * Sets the underlying HTMLCanvasElement used for rendering.
   * @param canvas The canvas element.
   */
  public setCanvas(canvas: HTMLCanvasElement) {
    this._canvas = canvas;
  }

  private _gl!: WebGL2RenderingContext;

  /**
   * Gets the currently loaded Scene object.
   * @returns {Scene} The current scene.
   */
  public get scene(): Scene {
    return this.currentScene;
  }

  /**
   * Gets the current editor camera instance.
   * @returns {Camera} The editor camera.
   */
  public get camera(): Camera {
    return this._camera;
  }

  /**
   * Gets the active WebGL2RenderingContext.
   * @returns {WebGL2RenderingContext} The GL context.
   */
  public get gl(): WebGL2RenderingContext {
    return this._gl;
  }

  /**
   * Gets or creates the main Game Engine instance.
   * @returns {Engine | null} The game engine instance.
   */
  public get gameEngine(): Engine | null {
    if (!this._gameEngine) {
      this._gameEngine = new Engine();
    }
    return this._gameEngine;
  }

  private currentScene!: Scene;
  private _camera!: Camera;
  private readonly editorSettings = inject(EditorSettingsService);
  private readonly projectSettings = inject(ProjectSettingsService);
  constructor() {
    // Register the engine's core classes up front. Loading a saved scene
    // needs them, and they were otherwise only registered when a project's
    // compiled bundle loaded, so projects without scripts could not load scenes.
    new DependencyManager().registerDependencies();
    // Lets the engine load project files stored as asset://<id> (with the JWT).
    this.resourceLoader.register();
    this.initializeEditorCamera();
    this.editorSettings.onSettingsChanged.subscribe((settings) => {
      this.applyViewportCamera(settings.viewportCamera);
      this.applyPreviewQuality(settings.preview);
      this.setViewport2D(!!settings.viewport.is2D || this.projectSettings.is2D(), false);
      this.setViewportOrbit(settings.viewport.isOrbit ?? true, false);
    });
    // A 2D project opens in the 2D view (the toggle still peeks at it in 3D).
    effect(() => {
      if (this.projectSettings.ready() && this.projectSettings.is2D()) untracked(() => this.setViewport2D(true, false));
    });
    this.onRenderingContextCreated.subscribe(
      this.onGlContextCreated.bind(this),
    );
  }

  /**
   * Callback executed when the rendering context is available.
   * @param gl The WebGL2RenderingContext.
   */
  onGlContextCreated(gl: WebGL2RenderingContext) {
    console.log("onGlContextCreated");
    this._gl = gl;
  }

  /**
   * Loads a new scene into the editor.
   * @param scene The scene object to load.
   */
  loadScene(scene: Scene) {
    this.currentScene = scene;
    this.gameEngine?.loadScene(scene);
    this.onSceneLoaded.emit(scene);
  }

  /**
   * Requests a resize of the rendering canvas based on current viewport dimensions.
   */
  requestCanvasResize() {
    this.onCanvasRequestResize.next({
      width: CanvasViewport.rendererWidth,
      height: CanvasViewport.rendererHeight,
    });
  }

  /**
   * Requests the scene to enter play mode.
   * @param scene Optional scene to play.
   */
  requestScenePlay(scene?: Scene) {
    this.onScenePlay.emit(scene);
  }

  /**
   * Requests the scene to enter pause mode.
   * @param scene Optional scene to pause.
   */
  requestScenePause(scene?: Scene) {
    this.onScenePause.emit(scene);
  }

  /**
   * Requests the scene to stop playback.
   * @param scene Optional scene to stop.
   */
  requestSceneStop(scene?: Scene) {
    this.onSceneStop.emit(scene);
  }

  /**
   * Sets the active gizmo mode for editor interactions.
   * @param mode The desired GizmoMode.
   */
  public setGizmoMode(mode: GizmoMode) {
    this.gizmoMode.next(mode);
  }

  /**
   * Sets the active transformation space for editor operations.
   * @param space The desired TransformSpace.
   */
  public setTransformSpace(space: TransformSpace) {
    this.transformSpace.next(space);
  }

  /**
   * Toggles the visibility of specific workspace panels.
   * @param panel The panel to toggle ("left", "right", or "footer").
   * @param visible Whether the panel should be visible.
   */
  public setToggleWorkspacePanel(
    panel: "left" | "right" | "footer",
    visible: boolean,
  ) {}

  /**
   * Initializes the default editor camera settings.
   * Sets up the camera, applies the EditorCameraBehaviour, and sets it as the main camera.
   */
  protected initializeEditorCamera() {
    this._camera = new Camera();
    this._camera.name = tr("label.editor_camera");
    this._camera.fieldOfView = 65;
    this._camera.transform.translate(2, 3, 10);
    this._camera.transform.rotate(0, 180, 0);
    this._camera.initialize();
    this._camera.addBehaviour(new EditorCameraBehaviour(() => this.scene));
    Camera.setMainCamera(this._camera);
    this._camera.updateInEditor = true;
  }

  private readonly view2D = new Viewport2DController(
    () => this._camera,
    (position, forward) => this.placeCamera(position, forward, false),
  );
  /**
   * Signal indicating whether the editor is currently in 2D orthographic view mode.
   */
  public readonly viewport2D = signal(false);

  /**
   * Signal indicating whether the editor camera is in orbit mode (around its view centre)
   * instead of free fly mode.
   */
  public readonly viewportOrbit = signal(false);

  /** What the Scene view's 2D mode clears to (sRGB): a neutral grey, not the game's colour. */
  static readonly BACKGROUND_2D: readonly [number, number, number, number] = [0.19, 0.19, 0.2, 1];

  /**
   * Switches the editor camera between fly and orbit modes, remembering the
   * choice in the editor settings unless `persist` is false.
   * @param on True for orbit mode, false for fly mode.
   * @param persist If true, updates and saves the setting; otherwise, the change is local.
   */
  public setViewportOrbit(on: boolean, persist = true): void {
    if (this.viewportOrbit() === on) return;
    this._camera.getBehaviour(EditorCameraBehaviour)?.setOrbitMode(on);
    this.viewportOrbit.set(on);
    if (!persist) return;
    this.editorSettings.settings.viewport.isOrbit = on;
    this.editorSettings.saveSettings();
  }

  /**
   * Switches the editor camera (never a scene's) between the 3D and the 2D
   * view, remembering the choice in the editor settings unless `persist` is false.
   * @param on True to switch to 2D view, false to switch to 3D view.
   * @param persist If true, updates and saves the setting; otherwise, the change is local.
   */
  public setViewport2D(on: boolean, persist = true): void {
    if (this.viewport2D() === on) return;
    cancelAnimationFrame(this.focusFrame);
    if (on) this.view2D.enter();
    else this.view2D.exit();
    // The 2D view looks at the XY plane over a plain colour, as Unity's does: a sky seen side on is a band.
    this._camera.drawSkybox = !on;
    this._camera.background = on ? [...EditorService.BACKGROUND_2D] : null;
    this.viewport2D.set(on);
    if (!persist) return;
    this.editorSettings.settings.viewport.is2D = on;
    this.editorSettings.saveSettings();
  }

  /**
   * Signal indicating the current view mode ("scene", "ui" or "game").
   */
  public readonly viewMode = signal<ViewMode>("scene");
  /**
   * Signal indicating if the active scene lacks a camera for the Game view.
   */
  public readonly gameCameraMissing = signal(false);

  /**
   * Signal holding the current aspect ratio ID for the Game view, persisted in the browser.
   */
  public readonly gameAspect = signal<GameAspectId>(GameView.readAspect());

  /** The game is silent in the editor; this is not saved with the project. */
  public readonly gameMuted = signal(Sound.muted);

  /** Silences the game, or lets it be heard again. */
  public setGameMuted(muted: boolean): void {
    Sound.muted = muted;
    this.gameMuted.set(muted);
  }

  /**
   * Sets the active game aspect ID and persists it.
   * @param id The GameAspectId to set.
   */
  public setGameAspect(id: GameAspectId): void {
    this.gameAspect.set(id);
    GameView.storeAspect(id);
  }

  /**
   * Switches the editor's view mode between "scene" and "game".
   * @param mode The target ViewMode.
   */
  public setViewMode(mode: ViewMode): void {
    if (this.viewMode() === mode) return;
    this.viewMode.set(mode);
    this.prepareFrame();
  }

  /**
   * Zooms the Scene view to what is under the mouse.
   * @param event The wheel event on the viewport's canvas.
   */
  public zoomViewport(event: WheelEvent): void {
    if (this.viewMode() !== "scene") return;
    this._camera
      .getBehaviour(EditorCameraBehaviour)
      ?.wheel(event, { x: event.offsetX, y: event.offsetY });
  }

  /**
   * Before each frame: ensures the correct camera is set as the main camera
   * and updates the camera's aspect ratio based on the canvas dimensions.
   * This logic adapts based on whether the view is "scene" or "game".
   */
  public prepareFrame(): void {
    const scene = this.currentScene;
    let camera = this._camera;
    let missing = false;
    if (this.viewMode() === "game" && scene) {
      const game = GameView.camera(
        scene.objects,
        Camera.mainCamera,
        this._camera,
        scene.isRunning,
      );
      if (game) camera = game;
      else missing = true;
    }
    if (this.gameCameraMissing() !== missing)
      this.gameCameraMissing.set(missing);
    if (Camera.mainCamera !== camera) Camera.setMainCamera(camera);
    // The interface lies over the game, not over the editor's view of the world.
    if (scene) scene.renderPipeline.ui.enabled = this.viewMode() === "game";
    GameCamera.fit(camera, CanvasViewport.rendererWidth, CanvasViewport.rendererHeight);
  }

  /**
   * Creates and adds a new camera entity to the scene, positioning it where the editor camera is,
   * and sets it as the scene's main camera (useful for "Add Camera" functionality).
   * @returns {Camera | null} The newly created camera, or null if no scene is loaded.
   */
  public addGameCamera(): Camera | null {
    const scene = this.currentScene;
    if (!scene) return null;
    const camera = new Camera();
    camera.name = this.uniqueName(scene, tr("label.main_camera"));
    camera.fieldOfView = this._camera.fieldOfView;
    const p = this._camera.transform.worldPosition;
    camera.transform.setLocalPosition(p[0], p[1], p[2]);
    const f = this._camera.transform.forward;
    camera.transform.lookAt(vec3.add(vec3.create(), p, f));
    scene.addEntity(camera);
    GameView.makeMainCamera(scene.objects, camera);
    this.onSceneUpdated.emit(scene);
    this.prepareFrame();
    return camera;
  }

  /**
   * Generates a unique name for an entity within a specific scene context.
   * @param scene The scene context.
   * @param base The base name string.
   * @returns {string} The unique entity name.
   */
  private uniqueName(scene: Scene, base: string): string {
    return EntityTree.uniqueName(
      scene.objects.map((e) => e.name),
      base,
    );
  }

  private focusFrame = 0;

  /**
   * Frames an entity (Unity's F): smoothly moves the camera to center the entity in the view,
   * adjusting distance based on the entity's size.
   * @param entity The entity to focus on, or undefined if none is selected.
   */
  public focusEntity(entity: SceneEntity | null | undefined): void {
    const camera = this._camera;
    if (!camera || !entity) return;
    const target = vec3.clone(entity.transform.worldPosition);
    const radius = CameraFocus.radius(this.scene, entity);
    if (this.view2D.active) {
      this.slideCamera(this.view2D.framePoint(target, radius));
      return;
    }
    const to = CameraFocus.position(
      target,
      camera.transform.forward,
      radius,
      camera.fieldOfView,
    );
    if (this.viewportOrbit()) {
      camera.getBehaviour(EditorCameraBehaviour)?.orbit.setPivot(camera, target, vec3.distance(to, target));
    }
    this.slideCamera(to);
  }

  /**
   * Centres a specific world point (e.g., a terrain spot) without changing the camera's orientation.
   * The camera slides along its current view direction to frame the point at a standard distance.
   * @param point The world position to focus on.
   */
  public focusPoint(point: vec3): void {
    const camera = this._camera;
    if (!camera) return;
    if (this.view2D.active) {
      this.slideCamera(this.view2D.framePoint(point));
      return;
    }
    const distance = CameraFocus.pointDistance(
      vec3.distance(camera.transform.worldPosition, point),
    );
    const forward = vec3.normalize(vec3.create(), camera.transform.forward);
    if (this.viewportOrbit()) {
      camera.getBehaviour(EditorCameraBehaviour)?.orbit.setPivot(camera, point, distance);
    }
    this.slideCamera(
      vec3.scaleAndAdd(vec3.create(), point, forward, -distance),
    );
  }

  /**
   * Animates the camera smoothly from its current position to a target position using requestAnimationFrame.
   * @param to The target world position vector.
   */
  private slideCamera(to: vec3): void {
    const camera = this._camera;
    const from = vec3.clone(camera.transform.worldPosition);
    cancelAnimationFrame(this.focusFrame);
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 250);
      const k = 1 - Math.pow(1 - t, 3);
      const p = vec3.lerp(vec3.create(), from, to, k);
      camera.transform.setWorldPosition(p[0], p[1], p[2]);
      if (t < 1) this.focusFrame = requestAnimationFrame(step);
    };
    this.focusFrame = requestAnimationFrame(step);
  }

  /**
   * Aligns a target entity's position and rotation to match the current editor camera's pose.
   * This effectively "snaps" the entity to the camera's view.
   * @param entity The entity whose transform should be updated.
   */
  public alignWithView(entity: SceneEntity): void {
    const camera = this._camera;
    if (!camera) return;
    const p = camera.transform.worldPosition;
    entity.transform.setWorldPosition(p[0], p[1], p[2]);
    entity.transform.worldRotationQuat = quat.clone(
      camera.transform.worldRotationQuat,
    );
    entity.transform.updateMatrices();
  }

  /**
   * Retrieves the current camera pose as an EditorView object, which can be saved with a scene.
   * @returns {EditorView | null} The current view state, or null if no camera is available.
   */
  public currentView(): EditorView | null {
    const camera = this._camera;
    if (!camera) return null;
    // In 2D the scene keeps its 3D view: the one the camera goes back to.
    const pose = this.view2D.returnPose;
    if (pose) return EditorViews.create(pose.position, pose.forward);
    return EditorViews.create(camera.transform.worldPosition, camera.transform.forward);
  }

  /**
   * Applies a previously saved EditorView state to the current editor camera.
   * @param view The EditorView object containing the desired position and forward vector.
   */
  public applyView(view: EditorView): void {
    this.placeCamera(
      vec3.fromValues(...view.position),
      vec3.fromValues(...view.forward),
    );
  }

  /**
   * Calculates the optimal camera position and orientation to frame the entire scene bounds.
   * This is used when a scene is opened without a saved view.
   * @param scene The scene whose bounds are to be framed.
   * @returns {boolean} True if framing was successful, false otherwise.
   */
  public frameScene(scene: Scene): boolean {
    const camera = this._camera;
    const bounds = EditorViews.sceneBounds(scene);
    if (!camera || !bounds) return false;
    // A big world is not shown whole (it would be tiny and in the fog): its middle, from nearby.
    const radius = Math.min(
      bounds.radius,
      MAX_FRAME_RADIUS,
      camera.farPlane * 0.25,
    );
    const forward = vec3.normalize(vec3.create(), FRAME_DIRECTION);
    this.placeCamera(
      CameraFocus.position(
        EditorViews.frameTarget(scene, bounds.center),
        forward,
        radius,
        camera.fieldOfView,
      ),
      forward,
    );
    return true;
  }

  /**
   * Moves and orients the editor camera to a specified position and direction.
   * If adapt2D is true, the position/forward vectors are adjusted for 2D mode.
   * @param position The target world position.
   * @param forward The target forward direction vector.
   * @param adapt2D If true, applies 2D view transformations.
   */
  private placeCamera(position: vec3, forward: vec3, adapt2D = true): void {
    if (adapt2D)
      ({ position, forward } = this.view2D.adaptView(position, forward));
    const camera = this._camera;
    cancelAnimationFrame(this.focusFrame);
    camera.transform.setWorldPosition(position[0], position[1], position[2]);
    camera.transform.lookAt(vec3.add(vec3.create(), position, forward));
    // The fly controller keeps its own yaw and pitch: take them from the new direction.
    camera.getBehaviour(CameraFlyBehaviour)?.initialize();
  }

  /**
   * Applies camera settings from the ViewportCameraSettings object to the editor camera.
   * @param c The camera settings object.
   */
  public applyViewportCamera(c: ViewportCameraSettings) {
    const camera = this._camera;
    camera.fieldOfView = c.fieldOfView;
    camera.nearPlane = Math.max(c.nearPlane, 0.001);
    camera.farPlane = Math.max(c.farPlane, camera.nearPlane + 1);
    camera.updateProjectionMatrix();
    const fly = camera.getBehaviour(CameraFlyBehaviour);
    if (!fly) return;
    fly.moveSpeed = c.moveSpeed;
    fly.boostMultiplier = c.boostMultiplier;
    fly.rotationSpeed = c.rotationSpeed;
    fly.scrollSpeed = c.scrollSpeed;
    fly.moveDampening = c.moveDampening;
    fly.rotationDampening = c.rotationDampening;
    fly.lookMouseButtons = { look: c.lookButton, pan: c.panButton };
  }

  /**
   * Applies rendering quality overrides for the editor preview layer.
   * This only affects the editor's view, not the saved scene data.
   * @param preview The quality overrides object.
   */
  public applyPreviewQuality(preview: QualityOverrides) {
    ViewQuality.setPreview(preview);
  }

  /**
   * Reloads the entire game engine runtime by fetching the latest compiled scripts
   * for the active project from the backend.
   * @returns {Promise<Engine | null>} A promise that resolves to the new Engine instance, or null on failure.
   */
  public async reloadEngineRuntime(): Promise<Engine | null> {
    const project = this.editorStateService.activeProject();
    if (!project?.id) {
      if (this._gameEngine) {
        this._gameEngine.destroy();
        this._gameEngine = null;
      }
      return null;
    }

    if (this._gameEngine) {
      this._gameEngine.destroy();
      this._gameEngine = null;
    }

    // The compiled scripts are the asset Build/scripts.js (written by the code
    // editor's in-browser compiler). Fetched with the JWT in the header (never in
    // the URL), then imported from a blob URL. No asset: the scripts of a project
    // just made from a template are not compiled yet, or it has none.
    let bundleAssetId: string | null;
    try {
      bundleAssetId = await this.codeService.findBundleAssetId(project.id);
      const build = !bundleAssetId || (await this.codeService.lacksPackages(project.id, bundleAssetId));
      if (build && (await this.scriptBuild.buildMissing(project.id)))
        bundleAssetId = await this.codeService.findBundleAssetId(project.id);
    } catch (err) {
      console.error(`Could not read the scripts of project ${project.id}.`, err);
      return null;
    }
    if (!bundleAssetId) {
      console.info(`Project ${project.id} has no compiled scripts yet.`);
      return null;
    }
    const baseGateway = this.apiUrl.endsWith("/api")
      ? this.apiUrl
      : `${this.apiUrl}/api`;
    const response = await fetch(
      `${baseGateway}/projects/${project.id}/assets/${bundleAssetId}`,
      {
        headers: {
          Authorization: `Bearer ${this.authService.getToken() ?? ""}`,
        },
        cache: "no-store",
      },
    );
    if (!response.ok) {
      console.error(
        `Could not load the scripts of project ${project.id} (HTTP ${response.status}).`,
      );
      return null;
    }

    const moduleUrl = URL.createObjectURL(
      new Blob([await response.text()], { type: "text/javascript" }),
    );
    try {
      const gameModule = await import(/* @vite-ignore */ moduleUrl);
      if (!gameModule.Game) {
        console.error("The project's scripts don't export a 'Game' class.");
        return null;
      }

      const engine = new gameModule.Game();
      if (!(engine instanceof Engine)) {
        console.error(
          "The project's exported 'Game' class does not extend Engine.",
        );
        return null;
      }

      engine.registerDependencies();
      this.scriptRegistry.loaded(gameModule.scriptNames ?? []);
      this._gameEngine = engine;
      return engine;
    } catch (error) {
      console.error(
        `The scripts of project ${project.id} failed to run:`,
        error,
      );
      return null;
    } finally {
      URL.revokeObjectURL(moduleUrl);
    }
  }
}
