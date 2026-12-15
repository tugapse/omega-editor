import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { TransformSpace } from "@editor/behaviours/scene-editor/transform-space.enum";
import { GAME_ASPECTS, GameAspectId, ViewMode } from "@editor/scene/game-view";
import { EditorService } from "@editor/services/editor.service";
import { EditorSettingsService } from "@editor/services/editor.settings";
import { Icon } from "src/app/components/icon/icon";
import { Sound } from "omega-game-engine";
import { scoped } from "../../../i18n/i18n";
import { GizmoMode } from "@editor/behaviours/gizmos/gizmo-mode.enum";

const tr = scoped("editor.viewport_toolbar");

/**
 * The viewport's tools, in the editor's top bar: Scene | Game, the gizmo
 * modes and space in the Scene view, the screen shape and stats in the Game view.
 * @component
 */
@Component({
  selector: "editor-viewport-toolbar",
  imports: [Icon],
  templateUrl: "./viewport-toolbar.html",
  styleUrl: "./viewport-toolbar.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewportToolbar {
  protected readonly tr = tr;

  private readonly editorService = inject(EditorService);
  private readonly settings = inject(EditorSettingsService);

  readonly GizmoMode = GizmoMode;
  readonly aspects = GAME_ASPECTS;
  readonly viewMode = this.editorService.viewMode;
  readonly aspect = this.editorService.gameAspect;
  readonly gizmoMode = toSignal(this.editorService.gizmoMode, {
    initialValue: GizmoMode.Translate,
  });
  /** The Scene view's 2D mode: only the editor camera changes. */
  readonly is2D = this.editorService.viewport2D;
  readonly transformSpace = toSignal(this.editorService.transformSpace, {
    initialValue: TransformSpace.Local,
  });

  /**
   * Checks if engine statistics are currently visible in the viewport settings.
   * @returns {boolean} True if stats are visible, false otherwise.
   */
  get statsVisible(): boolean {
    return !!this.settings.settings.viewport.isEngineStatsVisible;
  }

  /**
   * Sets the current view mode (Scene or Game).
   * @param {ViewMode} mode The desired view mode.
   */
  setViewMode(mode: ViewMode): void {
    this.editorService.setViewMode(mode);
  }

  /**
   * Sets the active gizmo mode for transformations.
   * @param {GizmoMode} mode The desired gizmo mode.
   */
  setGizmoMode(mode: GizmoMode): void {
    this.editorService.setGizmoMode(mode);
  }

  /**
   * Toggles the current transformation space between World and Local.
   */
  toggleTransformSpace(): void {
    this.editorService.setTransformSpace(
      this.transformSpace() === TransformSpace.World
        ? TransformSpace.Local
        : TransformSpace.World,
    );
  }

  /**
   * Toggles the viewport between 3D and 2D mode.
   */
  toggle2D(): void {
    this.editorService.setViewport2D(!this.is2D());
  }

  /**
   * Sets the game aspect ratio for the viewport.
   * @param {GameAspectId} id The ID of the desired game aspect.
   */
  setAspect(id: GameAspectId): void {
    this.editorService.setGameAspect(id);
  }

  /** The game is silent here; it is not saved with the project. */
  readonly muted = signal(Sound.muted);

  /** Silences the game, or lets it be heard again. */
  toggleMuted(): void {
    Sound.muted = !Sound.muted;
    this.muted.set(Sound.muted);
  }

  /**
   * Toggles the visibility of engine statistics in the viewport.
   */
  toggleStats(): void {
    this.settings.settings.viewport.isEngineStatsVisible = !this.statsVisible;
    this.settings.saveSettings();
  }
}
