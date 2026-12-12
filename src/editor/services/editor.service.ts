import { EventEmitter, inject, Injectable, signal } from "@angular/core";
import {
  DependencyManager,
  Camera,
  CameraFlyBehaviour,
  CanvasViewport,
  Engine,
  EngineQuality,
  QualityOverrides,
  Scene,
  SceneEntity,
} from "omega-game-engine";
import { BehaviorSubject, Subject } from "rxjs";
import type { TerrainToolState } from "@editor/behaviours/scene-editor/terrain-edit.behaviour";
import { GizmoMode } from "../behaviours/scene-editor/gizmo-mode.enum";
import { TransformSpace } from "../behaviours/scene-editor/transform-space.enum";
import { EditorStateService } from "./editor-state.service";
import { EditorSettingsService } from "./editor.settings";
import type { ViewportCameraSettings } from "@editor/interfaces/editor-settings";
import { EditorResourceLoader } from "./editor-resource-loader.service";
import { API_URL } from "src/app/api/api-url.token";
import { AuthService } from "src/app/api/services/auth.service";
import { AssetCodeService } from "src/code-editor/asset-code.service";
import { quat, vec3 } from "gl-matrix";
import { entityRadius, focusPointDistance, focusPosition } from "../scene/camera-focus";
import { GameAspectId, gameViewCamera, makeMainCamera, readGameAspect, storeGameAspect, ViewMode } from "../scene/game-view";
import { EditorView, FRAME_DIRECTION, frameTarget, makeView, MAX_FRAME_RADIUS, sceneBounds } from "../scene/editor-view";
import { Viewport2DController } from "../scene/viewport-2d-controller";
import { uniqueEntityName } from "../scene/entity-tree";
import { EditorCameraBehaviour } from "../behaviours/scene-editor/editor-camera-behaviour";
import { scoped } from '../../i18n/i18n';

const tr = scoped('editor.services.editor');

@Injectable({ providedIn: "root" })
export class EditorService {
  private _gameEngine!: Engine | null;
  private editorStateService: EditorStateService = inject(EditorStateService);
  apiUrl = inject(API_URL);
  private authService = inject(AuthService);
  private codeService = inject(AssetCodeService);
  public readonly resourceLoader = inject(EditorResourceLoader);

  public onSceneLoaded = new EventEmitter<Scene>();
  public onScenePlay = new EventEmitter<Scene>();
  public onScenePause = new EventEmitter<Scene>();
  public onSceneStop = new EventEmitter<Scene>();
  public onSceneUpdated = new EventEmitter<Scene>();
  /** The scene was edited in place (a gizmo drag, a terrain stroke): it has unsaved changes. */
  public sceneEdited = new EventEmitter<void>();
  public onEditorSaveStateRequest = new EventEmitter();
  public editorRunningState = new EventEmitter<boolean>();

  public onRenderingContextCreated = new EventEmitter<WebGL2RenderingContext>();
  public onCanvasRequestResize = new BehaviorSubject<{
    width: number;
    height: number;
  }>({ width: 0, height: 0 });
  public onCanvasRequestReset = new EventEmitter();

  public onRenderFrame = new BehaviorSubject<WebGL2RenderingContext | null>(
    null,
  );
  public onUpdateFrame = new BehaviorSubject<number>(0);
  /** Just before the scene renders (the canvas's GL context). */
  public onBeforeRender = new Subject<WebGL2RenderingContext>();

  public gizmoMode = new BehaviorSubject<GizmoMode>(GizmoMode.Translate);
  /** The terrain tool picked in the terrain inspector (null: none, the mouse selects as usual). */
  public terrainTool = new BehaviorSubject<TerrainToolState | null>(null);
  /** A terrain stroke ended (undo and redo can change). */
  public terrainHistoryChanged = new EventEmitter<void>();
  public transformSpace = new BehaviorSubject<TransformSpace>(
    TransformSpace.Local,
  );
  private _canvas!: HTMLCanvasElement | null;
  public setCanvas(canvas: HTMLCanvasElement) {
    this._canvas = canvas;
  }

  private _gl!: WebGL2RenderingContext;

  public get scene(): Scene {
    return this.currentScene;
  }

  public get camera(): Camera {
    return this._camera;
  }

  public get gl(): WebGL2RenderingContext {
    return this._gl;
  }

  public get gameEngine(): Engine | null {
    if (!this._gameEngine) {
      this._gameEngine = new Engine();
    }
    return this._gameEngine;
  }

  private currentScene!: Scene;
  private _camera!: Camera;
  private readonly editorSettings = inject(EditorSettingsService);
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
      this.setViewport2D(!!settings.viewport.is2D, false);
    });
    this.onRenderingContextCreated.subscribe(
      this.onGlContextCreated.bind(this),
    );
  }

  onGlContextCreated(gl: WebGL2RenderingContext) {
    console.log("onGlContextCreated");
    this._gl = gl;
  }

  loadScene(scene: Scene) {
    this.currentScene = scene;
    this.gameEngine?.loadScene(scene);
    this.onSceneLoaded.emit(scene);
  }

  requestCanvasResize() {
    this.onCanvasRequestResize.next({
      width: CanvasViewport.rendererWidth,
      height: CanvasViewport.rendererHeight,
    });
  }

  requestScenePlay(scene?: Scene) {
    this.onScenePlay.emit(scene);
  }

  requestScenePause(scene?: Scene) {
    this.onScenePause.emit(scene);
  }

  requestSceneStop(scene?: Scene) {
    this.onSceneStop.emit(scene);
  }

  public setGizmoMode(mode: GizmoMode) {
    this.gizmoMode.next(mode);
  }

  public setTransformSpace(space: TransformSpace) {
    this.transformSpace.next(space);
  }

  public setToggleWorkspacePanel(
    panel: "left" | "right" | "footer",
    visible: boolean,
  ) {}

  protected initializeEditorCamera() {
    this._camera = new Camera();
    this._camera.name = tr('label.editor_camera');
    this._camera.fieldOfView = 65;
    this._camera.transform.translate(2, 3, 10);
    this._camera.transform.rotate(0, 180, 0);
    this._camera.initialize();
    this._camera.addBehaviour(new EditorCameraBehaviour());
    Camera.setMainCamera(this._camera);
    this._camera.updateInEditor = true;
  }

  private readonly view2D = new Viewport2DController(
    () => this._camera,
    (position, forward) => this.placeCamera(position, forward, false),
  );
  /** The Scene view's 2D mode: the editor camera is orthographic and faces the XY plane. */
  public readonly viewport2D = signal(false);

  /**
   * Switches the editor camera (never a scene's) between the 3D and the 2D
   * view, remembering the choice in the editor settings unless `persist` is false.
   */
  public setViewport2D(on: boolean, persist = true): void {
    if (this.viewport2D() === on) return;
    cancelAnimationFrame(this.focusFrame);
    if (on) this.view2D.enter();
    else this.view2D.exit();
    this.viewport2D.set(on);
    if (!persist) return;
    this.editorSettings.settings.viewport.is2D = on;
    this.editorSettings.saveSettings();
  }

  /** Scene: the editor camera and its tools. Game: what the scene's camera sees. */
  public readonly viewMode = signal<ViewMode>("scene");
  /** In the Game view, whether the scene has a camera to look through. */
  public readonly gameCameraMissing = signal(false);

  /** The Game view's screen shape (remembered in this browser). */
  public readonly gameAspect = signal<GameAspectId>(readGameAspect());

  public setGameAspect(id: GameAspectId): void {
    this.gameAspect.set(id);
    storeGameAspect(id);
  }

  public setViewMode(mode: ViewMode): void {
    if (this.viewMode() === mode) return;
    this.viewMode.set(mode);
    this.prepareFrame();
  }

  /**
   * Before each frame: the camera the viewport draws through becomes
   * Camera.mainCamera (shaders, LOD and the sky read it) and takes the
   * canvas's aspect ratio. In the Game view without a scene camera the
   * editor camera stays, behind the "no camera" notice.
   */
  public prepareFrame(): void {
    const scene = this.currentScene;
    let camera = this._camera;
    let missing = false;
    if (this.viewMode() === "game" && scene) {
      const game = gameViewCamera(scene.objects, Camera.mainCamera, this._camera, scene.isRunning);
      if (game) camera = game;
      else missing = true;
    }
    if (this.gameCameraMissing() !== missing) this.gameCameraMissing.set(missing);
    if (Camera.mainCamera !== camera) Camera.setMainCamera(camera);
    const w = CanvasViewport.rendererWidth, h = CanvasViewport.rendererHeight;
    if (w > 0 && h > 0 && Math.abs(camera.aspectRatio - w / h) > 1e-6) {
      camera.aspectRatio = w / h;
      camera.updateProjectionMatrix();
    }
  }

  /**
   * A camera where the editor camera is, marked as the scene's main one
   * (the Game view's "Add Camera").
   */
  public addGameCamera(): Camera | null {
    const scene = this.currentScene;
    if (!scene) return null;
    const camera = new Camera();
    camera.name = this.uniqueName(scene, tr('label.main_camera'));
    camera.fieldOfView = this._camera.fieldOfView;
    const p = this._camera.transform.worldPosition;
    camera.transform.setLocalPosition(p[0], p[1], p[2]);
    const f = this._camera.transform.forward;
    camera.transform.lookAt(vec3.add(vec3.create(), p, f));
    scene.addEntity(camera);
    makeMainCamera(scene.objects, camera);
    this.onSceneUpdated.emit(scene);
    this.prepareFrame();
    return camera;
  }

  private uniqueName(scene: Scene, base: string): string {
    return uniqueEntityName(scene.objects.map((e) => e.name), base);
  }

  private focusFrame = 0;

  /**
   * Frames an entity (Unity's F): the camera slides, without turning, until
   * the entity's origin is in the middle of the view, as far as its size needs.
   */
  public focusEntity(entity: SceneEntity | null | undefined): void {
    const camera = this._camera;
    if (!camera || !entity) return;
    const target = vec3.clone(entity.transform.worldPosition);
    const radius = entityRadius(this.scene, entity);
    if (this.view2D.active) {
      this.slideCamera(this.view2D.framePoint(target, radius));
      return;
    }
    this.slideCamera(focusPosition(target, camera.transform.forward, radius, camera.fieldOfView));
  }

  /**
   * Centres a point (a spot on the terrain) without turning: the camera
   * slides along its view direction, keeping about the distance it had
   * (between 8 and 80 m).
   */
  public focusPoint(point: vec3): void {
    const camera = this._camera;
    if (!camera) return;
    if (this.view2D.active) {
      this.slideCamera(this.view2D.framePoint(point));
      return;
    }
    const distance = focusPointDistance(vec3.distance(camera.transform.worldPosition, point));
    const forward = vec3.normalize(vec3.create(), camera.transform.forward);
    this.slideCamera(vec3.scaleAndAdd(vec3.create(), point, forward, -distance));
  }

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

  /** Puts an entity (a scene camera) where the editor's camera is, looking the same way (Unity's Align With View). */
  public alignWithView(entity: SceneEntity): void {
    const camera = this._camera;
    if (!camera) return;
    const p = camera.transform.worldPosition;
    entity.transform.setWorldPosition(p[0], p[1], p[2]);
    entity.transform.worldRotationQuat = quat.clone(camera.transform.worldRotationQuat);
    entity.transform.updateMatrices();
  }

  /** Where the editor's camera is and looks (to save with the scene). */
  public currentView(): EditorView | null {
    const camera = this._camera;
    if (!camera) return null;
    // In 2D the scene keeps its 3D view: the one the camera goes back to.
    const pose = this.view2D.returnPose;
    if (pose) return makeView(pose.position, pose.forward);
    return makeView(camera.transform.worldPosition, camera.transform.forward);
  }

  /** Puts the editor's camera at a saved view. */
  public applyView(view: EditorView): void {
    this.placeCamera(vec3.fromValues(...view.position), vec3.fromValues(...view.forward));
  }

  /**
   * A scene opened with no saved view: the camera looks at everything it
   * draws (from the front, a little above), as far as it needs to see it all.
   * False when the scene draws nothing yet.
   */
  public frameScene(scene: Scene): boolean {
    const camera = this._camera;
    const bounds = sceneBounds(scene);
    if (!camera || !bounds) return false;
    // A big world is not shown whole (it would be tiny and in the fog): its middle, from nearby.
    const radius = Math.min(bounds.radius, MAX_FRAME_RADIUS, camera.farPlane * 0.25);
    const forward = vec3.normalize(vec3.create(), FRAME_DIRECTION);
    this.placeCamera(focusPosition(frameTarget(scene, bounds.center), forward, radius, camera.fieldOfView), forward);
    return true;
  }

  private placeCamera(position: vec3, forward: vec3, adapt2D = true): void {
    if (adapt2D) ({ position, forward } = this.view2D.adaptView(position, forward));
    const camera = this._camera;
    cancelAnimationFrame(this.focusFrame);
    camera.transform.setWorldPosition(position[0], position[1], position[2]);
    camera.transform.lookAt(vec3.add(vec3.create(), position, forward));
    // The fly controller keeps its own yaw and pitch: take them from the new direction.
    camera.getBehaviour(CameraFlyBehaviour)?.initialize();
  }

  /** The settings window's camera options on the editor's camera (not a scene's). */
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
   * The Engine Quality window's preview on the engine's host layer: only the
   * editor's view changes, the scenes are never touched and never save it.
   */
  public applyPreviewQuality(preview: QualityOverrides) {
    EngineQuality.host = { ...preview };
  }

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
    // the URL), then imported from a blob URL. No asset: no scripts compiled yet.
    let bundleAssetId: string | null;
    try {
      bundleAssetId = await this.codeService.findBundleAssetId(project.id);
    } catch (err) {
      console.error(`Could not list the assets of project ${project.id}.`, err);
      return null;
    }
    if (!bundleAssetId) {
      console.info(`Project ${project.id} has no compiled scripts yet.`);
      return null;
    }
    const baseGateway = this.apiUrl.endsWith("/api")
      ? this.apiUrl
      : `${this.apiUrl}/api`;
    const response = await fetch(`${baseGateway}/projects/${project.id}/assets/${bundleAssetId}`, {
      headers: { Authorization: `Bearer ${this.authService.getToken() ?? ""}` },
      cache: "no-store",
    });
    if (!response.ok) {
      console.error(`Could not load the scripts of project ${project.id} (HTTP ${response.status}).`);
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
        console.error("The project's exported 'Game' class does not extend Engine.");
        return null;
      }

      engine.registerDependencies();
      this._gameEngine = engine;
      return engine;
    } catch (error) {
      console.error(`The scripts of project ${project.id} failed to run:`, error);
      return null;
    } finally {
      URL.revokeObjectURL(moduleUrl);
    }
  }
}
