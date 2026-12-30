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
import { EditorService } from "@editor/core/editor.service";
import { EditorSettingsService } from "@editor/core/editor.settings";
import { Camera, CanvasViewport, Colors, Engine, Scene, InputFrame } from "omega-game-engine";
import { fromEvent, Subject } from "rxjs";
import { debounceTime, filter, takeUntil } from "rxjs/operators";
import { EngineInput } from "./engine-input";
import { ViewportPace } from "./viewport-pace.service";
import { GpuTimer } from "./gpu-timer";
import { FrameStatsService } from "@editor/viewport/engine-stats/frame-stats.service";
import { PopOutService } from "@editor/shell/pop-out/pop-out.service";
import { SceneStats, SceneStatistics } from "@editor/scene/scene-statistics";
import { GAME_ASPECTS, GameView } from "@editor/viewport/camera/game-view";
import { UiStage } from "@editor/ui/stage/ui-stage";
import { UiStageService } from "@editor/ui/stage/ui-stage.service";
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.canvas');

/**
 * @interface EngineStats
 * @description Contains detailed performance statistics for the rendering engine.
 */
export interface EngineStats {
  /** Frames per second. */
  fps: number;
  /** Time taken per frame in milliseconds. */
  frameTimeMs: number;
  /** Time spent in engine updates (e.g., physics, logic) per frame in milliseconds. */
  updateTimeMs: number;
  /** Time spent on rendering operations per frame in milliseconds. */
  renderTimeMs: number;
  /** Time spent on editor-specific tasks (grid, gizmos, picking) per frame in milliseconds. */
  editorTimeMs: number;
  /** Time spent on GPU operations for a frame (timer queries); null if unsupported. */
  gpuTimeMs: number | null;
  /** Time spent in browser overhead (e.g., RAF scheduling) per frame in milliseconds. */
  browserTimeMs: number;
  /** Statistics about the contents of the scene (counted with averages, once per second). */
  scene?: SceneStats;
}

/**
 * @component Canvas
 * @description The main component responsible for hosting and managing the WebGL canvas,
 * handling the game engine lifecycle, rendering loop, and performance statistics tracking.
 * It manages input events and resizing to ensure the canvas displays correctly within the editor view.
 */
@Component({
  selector: "editor-canvas",
  imports: [UiStage, ],
  templateUrl: "./canvas.html",
  styleUrl: "./canvas.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Canvas implements OnDestroy, AfterViewInit {
  protected readonly tr = tr;

  /**
   * @output onGlContextCreated
   * @description Emitted when the WebGL2 rendering context has been successfully created.
   * @event WebGL2RenderingContext
   */
  @Output() onGlContextCreated = new EventEmitter<WebGL2RenderingContext>();
  /**
   * @output stats
   * @description Emitted periodically with the current engine performance statistics.
   * @event EngineStats
   */
  @Output() stats = new EventEmitter<EngineStats>();

  @ViewChild("glCanvas") private glCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild("stage") private stage!: ElementRef<HTMLDivElement>;
  /** The canvas's size in the Game view with a fixed shape (null: it fills the stage). */
  canvasSize: { width: number; height: number } | null = null;
  get letterboxed(): boolean { return !!this.canvasSize; }
  private stageObserver?: ResizeObserver;

  public gl!: WebGL2RenderingContext | null;

  private canvasElement!: HTMLCanvasElement;
  private engineInput: EngineInput | null = null;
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


  get viewMode() { return this.editorService.viewMode; }
  get gameCameraMissing() { return this.editorService.gameCameraMissing; }
  /**
   * @output addCamera
   * @description Emitted to signal that a camera should be added from the Game view's empty state.
   * @event void
   */
  @Output() addCamera = new EventEmitter<void>();

  constructor(
    private editorService: EditorService,
    private editorSettings: EditorSettingsService,
    private ngZone: NgZone,
    private renderer: Renderer2,
    private frameStats: FrameStatsService,
    private cdr: ChangeDetectorRef,
    private uiStage: UiStageService,
    private popOuts: PopOutService,
    private pace: ViewportPace,
  ) {
    // Play switches to the Game view from elsewhere: the screen shape follows any switch.
    effect(() => {
      this.editorService.viewMode();
      this.editorService.gameAspect();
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

  }

  /**
   * @method ngAfterViewInit
   * @description Initializes the WebGL context, sets up event listeners for input and window resizing,
   * and starts the main rendering loop using requestAnimationFrame.
   */
  ngAfterViewInit(): void {
    this.initWebGL();
    // The engine's mouse and key listeners only note the input for the next
    // frame: outside Angular's zone, so moving the mouse over the viewport does
    // not run change detection for the whole app on every event (a mouse can
    // send hundreds a second). tickAngularAfterInput does it at a gentler pace.
    this.ngZone.runOutsideAngular(() => {
      try {
        const engine = this.editorService.gameEngine;
        this.engineInput = new EngineInput(this.canvasElement);
        if (engine) this.engineInput.listen(engine);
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

  /**
   * @method ngOnDestroy
   * @description Cleans up all resources: stops the animation frame loop, disconnects the resize observer,
   * and destroys the WebGL context and game engine.
   */
  ngOnDestroy(): void {
    this.stageObserver?.disconnect();
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.editorService.gameEngine?.destroy();
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * @method shouldRender
   * @description Determines if the canvas should attempt to render a frame based on the active state of the editor and game view.
   * @returns {boolean} True if the editor and game view are active and focused.
   */
  public shouldRender(): boolean {
    return (
      // Left for the code editor, the viewport waits off the page.
      this.canvasElement.isConnected &&
      !!this.editorService.gameEngine?.isTabActive &&
      // A window of the editor outside the page has the focus while its changes show here.
      (!!this.editorService.gameEngine?.isWindowFocused || this.popOuts.any)
    );
  }

  /** @private */
  private static readonly ANGULAR_TICK_MS = 50;
  /** @private */
  private static readonly ANGULAR_TICK_AFTER_MS = 400;
  private lastInputTime = -Infinity;
  private lastAngularTick = 0;

  /**
   * @method render
   * @description The main rendering loop function, called by requestAnimationFrame. It handles frame timing,
   * engine updates, rendering passes, and statistics collection.
   * @param {number} timestamp - The high-resolution timestamp provided by requestAnimationFrame.
   */
  public render(timestamp: number): void {
    this.trackBrowserOverhead();

    if (!this.lastTime) this.lastTime = timestamp;
    if (!this.lastDrawTime) this.lastDrawTime = timestamp;

    const delta = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    const work = this.shouldRender() ? this.pace.next(timestamp) : "nothing";
    if (work === "nothing") {
      this.loopNextFrame();
      return;
    }

    // The Scene or Game view's camera becomes the main one for this frame.
    this.editorService.prepareFrame();
    const updateStart = performance.now();
    try {
      const engine = this.editorService.gameEngine;
      if (engine) this.engineInput?.update(engine, delta, !!this.editorService.scene?.isRunning);
    } catch (error) {
      console.error("Error on User code", error);
    }
    const currentUpdateTime = performance.now() - updateStart;

    const timeSinceLastDraw = timestamp - this.lastDrawTime;
    const editorStart = performance.now();
    this.editorService.onUpdateFrame.next(delta);
    let editorTime = performance.now() - editorStart;

    if (work === "draw" && timeSinceLastDraw >= this.frameInterval) {
      this.lastDrawTime = timestamp - (timeSinceLastDraw % this.frameInterval);
      const { render: currentRenderTime, editor } = this.executeRenderPass();
      this.pace.drawn(timestamp);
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
   * @private
   * @method tickAngularAfterInput
   * @description After input over the viewport, runs change detection once the frame has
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

  /**
   * @private
   * @method trackBrowserOverhead
   * @description Tracks the time spent in browser overhead related to the requestAnimationFrame loop.
   */
  private trackBrowserOverhead(): void {
    const rafStart = performance.now();
    if (this.lastRafEndTime > 0) {
      this.accumulatedBrowserTime += rafStart - this.lastRafEndTime;
    }
    this.rafCount++;
  }

  /**
   * @private
   * @method executeRenderPass
   * @description Draws the scene, then the editor on top; returns the CPU time spent on rendering and editor tasks in milliseconds.
   * @returns {{ render: number; editor: number }} An object containing the render time and editor time.
   */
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
        if (this.viewMode() === "ui") {
          this.uiStage.draw(this.gl);
        } else if (!this.gameCameraMissing()) {
          this.editorService.onBeforeRender.next(this.gl);
          this.editorService.gameEngine?.render([color.r, color.g, color.b, color.a]);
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

  /**
   * @private
   * @method emitAndResetStats
   * @description Calculates the average statistics over the last second, emits them, and resets the counters.
   * @param {number} timestamp - The current timestamp used for timing calculations.
   */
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
        scene: SceneStatistics.of(this.editorService.scene),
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

  /**
   * @private
   * @method loopNextFrame
   * @description Schedules the next frame using requestAnimationFrame after cleaning up the previous frame's state.
   */
  private loopNextFrame(): void {
    InputFrame.clear();
    this.animationFrameId = requestAnimationFrame(this.render.bind(this));
    this.lastRafEndTime = performance.now();
  }

  /**
   * @private
   * @method setupWindowEvents
   * @description Sets up global event listeners for window resizing and context menu prevention on the canvas.
   */
  private setupWindowEvents(): void {
    this.ngZone.runOutsideAngular(() => {
      fromEvent(window, "resize")
        .pipe(debounceTime(50), takeUntil(this.destroy$))
        .subscribe(() => this.resizeCanvas(true));

      fromEvent(this.glCanvas.nativeElement, "contextmenu")
        .pipe(takeUntil(this.destroy$))
        .subscribe((e) => e.preventDefault());

      // Its own listener: the engine only hears the wheel once the canvas has the focus.
      fromEvent<WheelEvent>(this.glCanvas.nativeElement, "wheel")
        .pipe(takeUntil(this.destroy$))
        .subscribe((e) => this.editorService.zoomViewport(e));

      // The middle button pans: without this, some browsers start their own scrolling.
      fromEvent<MouseEvent>(this.glCanvas.nativeElement, "mousedown")
        .pipe(filter((e) => e.button === 1), takeUntil(this.destroy$))
        .subscribe((e) => {
          e.preventDefault();
          this.glCanvas.nativeElement.focus({ preventScroll: true });
        });
    });
  }

  /**
   * @private
   * @method initWebGL
   * @description Attempts to get the WebGL2 context from the canvas element and emits an event upon success.
   * @returns {Promise<void>} A promise that resolves when WebGL initialization is complete.
   */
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

  /**
   * @private
   * @method disposeWebGL
   * @description Resets the canvas dimensions and emits an event indicating the context is gone.
   * @returns {Promise<void>} A promise that resolves after cleanup.
   */
  private async disposeWebGL(): Promise<void> {
    this.renderer.setAttribute(this.canvasElement, "width", "0");
    this.renderer.setAttribute(this.canvasElement, "height", "0");
    this.onGlContextCreated.emit(undefined);
  }

  /**
   * @private
   * @method resizeCanvas
   * @description Resizes the HTML canvas element and updates the WebGL viewport based on the current display dimensions.
   * @param {boolean} [force=false] - If true, forces a resize even if dimensions match.
   */
  private resizeCanvas(force = false): void {
    // Off the page it has no size, and the scene would lose its proportions.
    if (!this.glCanvas?.nativeElement.isConnected) return;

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
      // A new size clears the canvas.
      this.pace.wake();
      this.gl?.viewport(0, 0, displayWidth, displayHeight);
      CanvasViewport.rendererWidth = displayWidth;
      CanvasViewport.rendererHeight = displayHeight;
      this.updateCameraAspectRatio(displayWidth, displayHeight);
    }
  }

  /**
   * @private
   * @method updateCameraAspectRatio
   * @description Updates the aspect ratio of the main camera based on the current canvas dimensions.
   * @param {number} displayWidth - The current width of the display area.
   * @param {number} displayHeight - The current height of the display area.
   */
  private updateCameraAspectRatio(
    displayWidth: number,
    displayHeight: number,
  ): void {
    if (Camera.mainCamera) {
      Camera.mainCamera.aspectRatio = displayWidth / displayHeight;
      Camera.mainCamera.updateProjectionMatrix();
    }
  }

  /**
   * @private
   * @method fitStage
   * @description Calculates the appropriate canvas size based on the current view mode (game or editor) and the stage dimensions.
   * If the size changes, it updates the canvas size and triggers a canvas resize.
   */
  private fitStage(): void {
    const stage = this.stage?.nativeElement;
    if (!stage?.isConnected) return;
    const ratio = this.viewMode() === "game" ? GAME_ASPECTS.find((a) => a.id === this.editorService.gameAspect())?.ratio ?? 0 : 0;
    const next = ratio > 0 ? GameView.fitAspect(stage.clientWidth, stage.clientHeight, ratio) : null;
    const same = next?.width === this.canvasSize?.width && next?.height === this.canvasSize?.height;
    if (same) return;
    this.canvasSize = next;
    this.cdr.detectChanges();
    this.resizeCanvas(true);
    this.editorService.requestCanvasResize();
  }
}