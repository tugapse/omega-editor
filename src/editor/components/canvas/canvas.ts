import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnDestroy,
  Output,
  Renderer2,
  ViewChild,
} from "@angular/core";
import { GizmoMode } from "@editor/behaviours/scene-editor/gizmo-mode.enum";
import { TransformSpace } from "@editor/behaviours/scene-editor/transform-space.enum";
import { EditorService } from "@editor/services/editor.service";
import { EditorSettingsService } from "@editor/services/editor.settings";
import {
  Camera,
  CanvasViewport,
  cleanLastFrame,
  Colors,
  Engine,
  Scene,
} from "omega-game-engine";
import { fromEvent, Subject } from "rxjs";
import { debounceTime, takeUntil } from "rxjs/operators";
import { Icon } from "src/app/components/icon/icon";
import { GpuTimer } from "./gpu-timer";
import { FrameStatsService } from "@editor/services/frame-stats.service";
import { SceneStats, sceneStats } from "@editor/scene/scene-stats";
import { fitAspect, GAME_ASPECTS, GameAspectId, readGameAspect, storeGameAspect } from "@editor/scene/game-view";

export interface EngineStats {
  fps: number;
  frameTimeMs: number;
  updateTimeMs: number;
  renderTimeMs: number;
  /** The editor's own work each frame: grid, gizmos, picking, terrain tools. */
  editorTimeMs: number;
  /** What the GPU spent on a frame (timer queries); null where the browser has none. */
  gpuTimeMs: number | null;
  browserTimeMs: number;
  /** What is in the scene (counted with the averages, once a second). */
  scene?: SceneStats;
}

@Component({
  selector: "editor-canvas",
  imports: [Icon],
  templateUrl: "./canvas.html",
  styleUrl: "./canvas.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Canvas implements OnDestroy, AfterViewInit {
  @Output() onGlContextCreated = new EventEmitter<WebGL2RenderingContext>();
  @Output() stats = new EventEmitter<EngineStats>();
  /** The viewport fills the editor (the panels are hidden). */
  @Input() fullscreen = false;
  @Output() toggleFullscreen = new EventEmitter<void>();

  @ViewChild("glCanvas") private glCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild("stage") private stage!: ElementRef<HTMLDivElement>;
  /** Whether the engine stats panel is open (the Game view has a button for it). */
  @Input() statsVisible = false;
  @Output() toggleStats = new EventEmitter<void>();

  readonly aspects = GAME_ASPECTS;
  /** The Game view's screen shape. */
  aspect: GameAspectId = readGameAspect();
  /** The canvas's size in the Game view with a fixed shape (null: it fills the stage). */
  canvasSize: { width: number; height: number } | null = null;
  get letterboxed(): boolean { return !!this.canvasSize; }
  private stageObserver?: ResizeObserver;

  public gl!: WebGL2RenderingContext | null;

  private canvasElement!: HTMLCanvasElement;
  private lastTime = 0;
  private lastDrawTime = 0;
  private lastFpsUpdateTime = 0;
  private frameCount = 0;
  private animationFrameId: number | null = null;

  private accumulatedFrameTime = 0;
  private accumulatedUpdateTime = 0;
  private accumulatedRenderTime = 0;
  private accumulatedEditorTime = 0;
  private gpuTimer: GpuTimer | null = null;

  private lastRafEndTime = 0;
  /** When the last frame was drawn (for the frame-time graph). */
  private lastFrameStamp = 0;
  private accumulatedBrowserTime = 0;
  private rafCount = 0;

  private readonly targetFps = 60;
  private readonly frameInterval = 1000 / this.targetFps;
  private destroy$ = new Subject<void>();
  private defaultClearColor = Colors.brown;

  public gizmoMode: GizmoMode = GizmoMode.Translate;
  public GizmoMode = GizmoMode;

  public transformSpace: TransformSpace = TransformSpace.Local;
  public TransformSpace = TransformSpace;

  get viewMode() { return this.editorService.viewMode; }
  get gameCameraMissing() { return this.editorService.gameCameraMissing; }
  /** Adds a camera from the Game view's empty state. */
  @Output() addCamera = new EventEmitter<void>();

  constructor(
    private editorService: EditorService,
    private editorSettings: EditorSettingsService,
    private ngZone: NgZone,
    private renderer: Renderer2,
    private frameStats: FrameStatsService,
    private cdr: ChangeDetectorRef,
  ) {
    // Play switches to the Game view from elsewhere: the screen shape follows any switch.
    effect(() => {
      this.editorService.viewMode();
      queueMicrotask(() => this.fitStage());
    });
    this.editorService.onCanvasRequestResize
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.resizeCanvas(true));

    this.editorService.onCanvasRequestReset
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.disposeWebGL();
        this.initWebGL();
      });

    this.editorService.gizmoMode.subscribe((mode) => {
      this.gizmoMode = mode;
    });

    this.editorService.transformSpace.subscribe((space) => {
      this.transformSpace = space;
    });
  }

  ngAfterViewInit(): void {
    this.initWebGL();
    // The engine's mouse and key listeners only note the input for the next
    // frame: outside Angular's zone, so moving the mouse over the viewport does
    // not run change detection for the whole app on every event (a mouse can
    // send hundreds a second). tickAngularAfterInput does it at a gentler pace.
    this.ngZone.runOutsideAngular(() => {
      try {
        this.editorService.gameEngine?.initialize(this.canvasElement);
      } catch (error) {
        console.error("Error initializing engine:", error);
      }
      const note = () => { this.lastInputTime = performance.now(); };
      for (const type of ["mousemove", "mousedown", "mouseup", "wheel", "keydown", "keyup", "pointerdown", "pointerup"]) {
        fromEvent(this.canvasElement, type).pipe(takeUntil(this.destroy$)).subscribe(note);
      }
    });
    this.setupWindowEvents();
    // The stage changes size with the panels and the window: the Game view's box follows.
    this.stageObserver = new ResizeObserver(() => this.ngZone.run(() => this.fitStage()));
    this.stageObserver.observe(this.stage.nativeElement);
    this.fitStage();

    this.ngZone.runOutsideAngular(() => {
      this.animationFrameId = requestAnimationFrame(this.render.bind(this));
    });
    this.resizeCanvas();
  }

  ngOnDestroy(): void {
    this.stageObserver?.disconnect();
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.editorService.gameEngine?.destroy();
    this.destroy$.next();
    this.destroy$.complete();
  }

  public shouldRender(): boolean {
    return (
      !!this.editorService.gameEngine?.isTabActive &&
      !!this.editorService.gameEngine?.isWindowFocused
    );
  }

  /** At most this often (ms) while the mouse moves over the viewport. */
  private static readonly ANGULAR_TICK_MS = 50;
  /** And for this long (ms) after the last event. */
  private static readonly ANGULAR_TICK_AFTER_MS = 400;
  private lastInputTime = -Infinity;
  private lastAngularTick = 0;

  public render(timestamp: number): void {
    this.trackBrowserOverhead();

    if (!this.lastTime) this.lastTime = timestamp;
    if (!this.lastDrawTime) this.lastDrawTime = timestamp;

    const delta = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    if (!this.shouldRender()) {
      this.loopNextFrame();
      return;
    }

    // The Scene or Game view's camera becomes the main one for this frame.
    this.editorService.prepareFrame();
    const updateStart = performance.now();
    try {
      this.editorService.gameEngine?.update(delta);
    } catch (error) {
      console.error("Error on User code", error);
    }
    const currentUpdateTime = performance.now() - updateStart;

    const timeSinceLastDraw = timestamp - this.lastDrawTime;
    const editorStart = performance.now();
    this.editorService.onUpdateFrame.next(delta);
    let editorTime = performance.now() - editorStart;

    if (timeSinceLastDraw >= this.frameInterval) {
      this.lastDrawTime = timestamp - (timeSinceLastDraw % this.frameInterval);
      const { render: currentRenderTime, editor } = this.executeRenderPass();
      editorTime += editor;
      // A hidden tab or a breakpoint leaves a gap that is not a frame.
      const gap = timestamp - this.lastFrameStamp;
      if (this.lastFrameStamp && gap < 1000) this.frameStats.push(gap);
      this.lastFrameStamp = timestamp;

      this.frameCount++;
      this.accumulatedEditorTime += editorTime;
      this.accumulatedFrameTime += currentUpdateTime + currentRenderTime + editorTime;
      this.accumulatedUpdateTime += currentUpdateTime;
      this.accumulatedRenderTime += currentRenderTime;
    }

    if (timestamp - this.lastFpsUpdateTime >= 1000) {
      this.emitAndResetStats(timestamp);
    }

    this.tickAngularAfterInput();
    this.loopNextFrame();
  }

  /**
   * After input over the viewport, runs change detection once the frame has
   * handled it (a selection, a drag), at most every ANGULAR_TICK_MS and for a
   * while after the last event, so results that land a frame or two later
   * (an asynchronous pick, the end of a drag) show too.
   */
  private tickAngularAfterInput(): void {
    const now = performance.now();
    if (now - this.lastInputTime > Canvas.ANGULAR_TICK_AFTER_MS) return;
    if (now - this.lastAngularTick < Canvas.ANGULAR_TICK_MS) return;
    this.lastAngularTick = now;
    this.ngZone.run(() => {});
  }

  private trackBrowserOverhead(): void {
    const rafStart = performance.now();
    if (this.lastRafEndTime > 0) {
      this.accumulatedBrowserTime += rafStart - this.lastRafEndTime;
    }
    this.rafCount++;
  }

  /** Draws the scene, then the editor on top; the CPU time of each (ms). */
  private executeRenderPass(): { render: number; editor: number } {
    let renderTime = 0, editorTime = 0;
    if (this.gl && this.canvasElement) {
      this.gpuTimer ??= new GpuTimer(this.gl);
      this.gpuTimer.poll();
      this.gpuTimer.begin();
      const renderStart = performance.now();
      const color =
        this.editorSettings.settings.viewportClearColor ||
        this.defaultClearColor;
      this.gl.clearColor(color.r, color.g, color.b, color.a);
      this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
      try {
        // Behind the Game view's "no camera" notice there is nothing to draw.
        if (!this.gameCameraMissing()) {
          this.editorService.onBeforeRender.next(this.gl);
          this.editorService.gameEngine?.render();
        }
      } catch (error) {
        console.log("Error on User code", error);
      }

      renderTime = performance.now() - renderStart;
      const editorStart = performance.now();
      this.editorService.onRenderFrame.next(this.gl);
      editorTime = performance.now() - editorStart;
      this.gpuTimer.end();
    }
    return { render: renderTime, editor: editorTime };
  }

  private emitAndResetStats(timestamp: number): void {
    const fpsElapsed = timestamp - this.lastFpsUpdateTime;
    const actualFps = Math.round((this.frameCount / fpsElapsed) * 1000);

    this.ngZone.run(() => {
      const stats: EngineStats = {
        fps: actualFps,
        frameTimeMs: Number(
          (this.accumulatedFrameTime / this.frameCount).toFixed(2),
        ),
        updateTimeMs: Number(
          (this.accumulatedUpdateTime / this.frameCount).toFixed(2),
        ),
        renderTimeMs: Number(
          (this.accumulatedRenderTime / this.frameCount).toFixed(2),
        ),
        editorTimeMs: Number(
          (this.accumulatedEditorTime / this.frameCount).toFixed(2),
        ),
        gpuTimeMs: this.gpuTimer?.supported ? this.gpuTimer.takeAverage() : null,
        browserTimeMs: Number(
          (this.accumulatedBrowserTime / this.rafCount).toFixed(2),
        ),
        scene: sceneStats(this.editorService.scene),
      };
      this.stats.emit(stats);
      this.frameStats.latest.set(stats);
    });

    this.frameCount = 0;
    this.accumulatedFrameTime = 0;
    this.accumulatedUpdateTime = 0;
    this.accumulatedRenderTime = 0;
    this.accumulatedEditorTime = 0;
    this.rafCount = 0;
    this.accumulatedBrowserTime = 0;
    this.lastFpsUpdateTime = timestamp;
  }

  private loopNextFrame(): void {
    cleanLastFrame();
    this.animationFrameId = requestAnimationFrame(this.render.bind(this));
    this.lastRafEndTime = performance.now();
  }

  private setupWindowEvents(): void {
    this.ngZone.runOutsideAngular(() => {
      fromEvent(window, "resize")
        .pipe(debounceTime(50), takeUntil(this.destroy$))
        .subscribe(() => this.resizeCanvas(true));

      fromEvent(this.glCanvas.nativeElement, "contextmenu")
        .pipe(takeUntil(this.destroy$))
        .subscribe((e) => e.preventDefault());
    });
  }

  private async initWebGL(): Promise<void> {
    this.canvasElement = this.glCanvas.nativeElement;
    this.gl = this.canvasElement.getContext("webgl2");
    if (!this.gl) {
      console.error("Unable to initialize WebGL2.");
      return;
    }
    this.onGlContextCreated.emit(this.gl);
    this.resizeCanvas();
  }

  private async disposeWebGL(): Promise<void> {
    this.renderer.setAttribute(this.canvasElement, "width", "0");
    this.renderer.setAttribute(this.canvasElement, "height", "0");
    this.onGlContextCreated.emit(undefined);
  }

  private resizeCanvas(force = false): void {
    if (!this.glCanvas?.nativeElement) return;

    const displayWidth = this.glCanvas.nativeElement.clientWidth;
    const displayHeight = this.glCanvas.nativeElement.clientHeight;

    if (
      force ||
      this.canvasElement.width !== displayWidth ||
      this.canvasElement.height !== displayHeight
    ) {
      this.renderer.setAttribute(
        this.canvasElement,
        "width",
        displayWidth.toString(),
      );
      this.renderer.setAttribute(
        this.canvasElement,
        "height",
        displayHeight.toString(),
      );
      this.gl?.viewport(0, 0, displayWidth, displayHeight);
      CanvasViewport.rendererWidth = displayWidth;
      CanvasViewport.rendererHeight = displayHeight;
      this.updateCameraAspectRatio(displayWidth, displayHeight);
    }
  }

  private updateCameraAspectRatio(
    displayWidth: number,
    displayHeight: number,
  ): void {
    if (Camera.mainCamera) {
      Camera.mainCamera.aspectRatio = displayWidth / displayHeight;
      Camera.mainCamera.updateProjectionMatrix();
    }
  }

  setViewMode(mode: "scene" | "game"): void {
    this.editorService.setViewMode(mode);
    this.fitStage();
  }

  setAspect(id: GameAspectId): void {
    this.aspect = id;
    storeGameAspect(id);
    this.fitStage();
  }

  /**
   * In the Game view with a fixed shape, the canvas is the largest box of it
   * that fits (black bars around); otherwise it fills the stage.
   */
  private fitStage(): void {
    const stage = this.stage?.nativeElement;
    if (!stage) return;
    const ratio = this.viewMode() === "game" ? GAME_ASPECTS.find((a) => a.id === this.aspect)?.ratio ?? 0 : 0;
    const next = ratio > 0 ? fitAspect(stage.clientWidth, stage.clientHeight, ratio) : null;
    const same = next?.width === this.canvasSize?.width && next?.height === this.canvasSize?.height;
    if (same) return;
    this.canvasSize = next;
    this.cdr.detectChanges();
    this.resizeCanvas(true);
    this.editorService.requestCanvasResize();
  }

  setGizmoMode(mode: GizmoMode) {
    this.editorService.setGizmoMode(mode);
  }

  toggleTransformSpace() {
    const newSpace =
      this.transformSpace === TransformSpace.World
        ? TransformSpace.Local
        : TransformSpace.World;
    this.editorService.setTransformSpace(newSpace);
  }
}
