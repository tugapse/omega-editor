import { inject, Injectable, signal } from '@angular/core';
import { Font, SceneEntity, UiCanvas, UiPass, UiPoint, UiViewport } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { SceneTreeService } from '@editor/scene/tree/scene-tree.service';
import { STAGE_SCREENS, StageScreen } from './stage-screens';
import { StageView } from './stage-view';

/** Around the screen, and the screen itself (a part of one each). */
const AROUND = [0.07, 0.08, 0.1] as const;
const SCREEN = [0.19, 0.21, 0.26] as const;

/** The UI view: one screen with the scene's interface on it, drawn instead of the world. */
@Injectable({ providedIn: 'root' })
export class UiStageService {
  private readonly editor = inject(EditorService);

  readonly screen = signal<StageScreen>(STAGE_SCREENS[0]);
  readonly selected = signal<SceneEntity | null>(null);
  /** Grows with every picture drawn: what is drawn over it follows. */
  readonly frame = signal(0);
  readonly view = new StageView();
  /** Where the screen was drawn last. */
  viewport: UiViewport = { width: 1, height: 1, density: 1, x: 0, y: 0, zoom: 1 };
  canvases: UiCanvas[] = [];
  private readonly pass = new UiPass();

  constructor() {
    inject(SceneTreeService).onEntitySelected.subscribe((entity) => this.selected.set(entity ?? null));
  }

  /** The canvas being edited: the selected element's, or the first one. */
  get canvas(): UiCanvas | null {
    return UiCanvas.of(this.selected()) ?? this.canvases[0] ?? null;
  }

  /** Shows the interface on another screen. */
  setScreen(id: string): void {
    this.screen.set(STAGE_SCREENS.find((s) => s.id === id) ?? STAGE_SCREENS[0]);
    this.view.fit();
  }

  /** Draws the screen and the canvases on it: those of the screen, or the selected one of the world alone. */
  draw(gl: WebGL2RenderingContext): void {
    const scene = this.editor.scene;
    const current = scene && UiCanvas.of(this.selected());
    const alone = current?.mode === 'world' && current.parent?.scene === scene ? current : null;
    this.canvases = alone ? [alone] : scene ? UiPass.screenCanvases(scene) : [];
    const width = gl.drawingBufferWidth, height = gl.drawingBufferHeight;
    const v = (this.viewport = this.view.viewport(this.size(alone), width, height));
    UiStageService.clear(gl, AROUND);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(Math.round(v.x), Math.round(height - v.y - v.height * v.zoom), Math.round(v.width * v.zoom), Math.round(v.height * v.zoom));
    UiStageService.clear(gl, SCREEN);
    gl.disable(gl.SCISSOR_TEST);
    Font.beginFrame();
    this.pass.view = v;
    this.pass.draw(gl, this.canvases);
    this.frame.update((n) => n + 1);
  }

  private size(alone: UiCanvas | null): UiPoint {
    if (alone) return { x: Math.max(1, alone.worldSize.x), y: Math.max(1, alone.worldSize.y) };
    const size = this.screen().size ?? this.canvas?.reference ?? { x: 1280, y: 720 };
    return { x: Math.max(1, size.x), y: Math.max(1, size.y) };
  }

  private static clear(gl: WebGL2RenderingContext, [r, g, b]: readonly [number, number, number]): void {
    gl.clearColor(r, g, b, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }
}
