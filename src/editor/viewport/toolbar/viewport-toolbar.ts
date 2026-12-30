import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { TransformSpace } from "@editor/viewport/scene-editor/transform-space.enum";
import { GAME_ASPECTS, GameAspectId } from "@editor/viewport/camera/game-view";
import { EditorService } from "@editor/core/editor.service";
import { EditorSettingsService } from "@editor/core/editor.settings";
import { TerrainGuideService } from "@editor/terrain/guide/terrain-guide.service";
import { SnapSettingsButton } from "./snap-settings/snap-settings";
import { scoped } from "../../../i18n/i18n";
import { STAGE_SCREENS } from "@editor/ui/stage/stage-screens";
import { UiStageService } from "@editor/ui/stage/ui-stage.service";
import { GizmoMode } from "@editor/viewport/gizmos/gizmo-mode.enum";

const tr = scoped("editor.viewport_toolbar");
const uiTr = scoped("editor.ui_stage");

/**
 * The viewport's tools, in a bar of their own at its side: the gizmo modes,
 * axes, steps and 2D in the Scene view, the screen it is seen on in the UI view,
 * the screen shape, sound and stats in the Game view.
 * @component
 */
@Component({
  selector: "editor-viewport-toolbar",
  imports: [SnapSettingsButton],
  templateUrl: "./viewport-toolbar.html",
  styleUrl: "./viewport-toolbar.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: "toolbar", "aria-orientation": "vertical", "[attr.aria-label]": "tr('label.tools')", "(mousedown)": "keepFocus($event)" },
})
export class ViewportToolbar {
  protected readonly tr = tr;

  private readonly editorService = inject(EditorService);
  private readonly settings = inject(EditorSettingsService);

  protected readonly tools = [
    { mode: GizmoMode.Translate, icon: "fa-arrows-up-down-left-right", title: tr("title.gizmo_translate") },
    { mode: GizmoMode.Rotate, icon: "fa-rotate", title: tr("title.gizmo_rotate") },
    { mode: GizmoMode.Scale, icon: "fa-up-right-and-down-left-from-center", title: tr("title.gizmo_scale") },
  ];
  /** The screen the UI view shows. */
  protected readonly stage = inject(UiStageService);
  protected readonly uiTr = uiTr;
  protected readonly uiScreens = STAGE_SCREENS;
  protected readonly uiScreen = this.stage.screen;
  readonly aspects = GAME_ASPECTS;
  readonly viewMode = this.editorService.viewMode;
  readonly aspect = this.editorService.gameAspect;
  protected readonly aspectLabel = computed(() => GAME_ASPECTS.find((a) => a.id === this.aspect())?.label ?? "");
  readonly gizmoMode = toSignal(this.editorService.gizmoMode, {
    initialValue: GizmoMode.Translate,
  });
  /** The Scene view's 2D mode: only the editor camera changes. */
  readonly is2D = this.editorService.viewport2D;
  /** The Scene view's orbit camera mode: orbits around the view centre instead of flying freely. */
  readonly isOrbit = this.editorService.viewportOrbit;
  readonly transformSpace = toSignal(this.editorService.transformSpace, {
    initialValue: TransformSpace.Local,
  });
  protected readonly isWorld = computed(() => this.transformSpace() === TransformSpace.World);

  /** A press on a button leaves the focus where it is: the viewport keeps its keys. */
  protected keepFocus(event: MouseEvent): void {
    if ((event.target as Element).closest("button")) event.preventDefault();
  }

  /**
   * Checks if engine statistics are currently visible in the viewport settings.
   * @returns {boolean} True if stats are visible, false otherwise.
   */
  get statsVisible(): boolean {
    return !!this.settings.settings.viewport.isEngineStatsVisible;
  }

  /** Whether a selected character shows its bones and what they move. */
  protected get skeletonVisible(): boolean {
    return this.settings.settings.viewport.isSkeletonVisible;
  }

  /** Whether the Scene view is drawn with the scene's effects. */
  protected get effectsVisible(): boolean {
    return this.settings.settings.viewport.isPostEffectsVisible;
  }

  /** Whether the Scene view shows what scripts draw. */
  protected get gizmosVisible(): boolean {
    return this.settings.settings.viewport.isGizmosVisible;
  }

  /** The grid of metres in place of the terrains' textures. */
  protected readonly guide = inject(TerrainGuideService);

  protected toggleGizmos(): void {
    this.settings.settings.viewport.isGizmosVisible = !this.gizmosVisible;
    this.settings.saveSettings();
  }

  protected toggleEffects(): void {
    this.settings.settings.viewport.isPostEffectsVisible = !this.effectsVisible;
    this.settings.saveSettings();
  }

  protected toggleSkeleton(): void {
    this.settings.settings.viewport.isSkeletonVisible = !this.skeletonVisible;
    this.settings.saveSettings();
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
      this.isWorld() ? TransformSpace.Local : TransformSpace.World,
    );
  }

  /**
   * Toggles the viewport between 3D and 2D mode.
   */
  toggle2D(): void {
    this.editorService.setViewport2D(!this.is2D());
  }

  /**
   * Toggles the 3D viewport camera between fly and orbit modes.
   */
  toggleOrbit(): void {
    this.editorService.setViewportOrbit(!this.isOrbit());
  }

  /**
   * Sets the game aspect ratio for the viewport.
   * @param {GameAspectId} id The ID of the desired game aspect.
   */
  setAspect(id: GameAspectId): void {
    this.editorService.setGameAspect(id);
  }

  /** The game is silent here; it is not saved with the project. */
  readonly muted = this.editorService.gameMuted;

  /** Silences the game, or lets it be heard again. */
  toggleMuted(): void {
    this.editorService.setGameMuted(!this.muted());
  }

  /**
   * Toggles the visibility of engine statistics in the viewport.
   */
  toggleStats(): void {
    this.settings.settings.viewport.isEngineStatsVisible = !this.statsVisible;
    this.settings.saveSettings();
  }
}
