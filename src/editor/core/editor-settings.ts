import {
  JsonSerializable,
  Color,
  Colors,
  JsonSerializedData,
  QualityOverrides,
} from "omega-game-engine";
import { DEFAULT_SNAP, GizmoSnap, SnapSettings } from "@editor/viewport/gizmos/drag/gizmo-snap";
import { PreviewQuality } from "@editor/quality/preview-quality";

/**
 * Defines the camera and movement parameters for the editor's viewport.
 * @interface ViewportCameraSettings
 */
export interface ViewportCameraSettings {
  /** Vertical field of view (degrees). */
  fieldOfView: number;
  /** Near and far clipping planes (m). */
  nearPlane: number;
  /** Near and far clipping planes (m). */
  farPlane: number;
  /** Top speed with W/A/S/D/Q/E (m/s), and its multiplier while Shift is held. */
  moveSpeed: number;
  boostMultiplier: number;
  /** Mouse look sensitivity. */
  rotationSpeed: number;
  /** Forward and back with the mouse wheel. */
  scrollSpeed: number;
  /** How quickly movement and turning come to rest (0 to 1, higher stops sooner). */
  moveDampening: number;
  rotationDampening: number;
  /** Mouse buttons: 0 left, 1 middle, 2 right. */
  lookButton: number;
  panButton: number;
}

/**
 * Default configuration settings for the viewport camera.
 * @type {ViewportCameraSettings}
 */
export const DEFAULT_VIEWPORT_CAMERA: ViewportCameraSettings = {
  fieldOfView: 65,
  nearPlane: 0.01,
  farPlane: 2000,
  moveSpeed: 20,
  boostMultiplier: 4,
  rotationSpeed: 5,
  scrollSpeed: 1,
  moveDampening: 0.15,
  rotationDampening: 0.2,
  lookButton: 2,
  panButton: 1,
};

/**
 * Holds all configurable settings for the editor environment.
 * Implements JsonSerializable for persistence.
 * @class EditorSettings
 * @extends {JsonSerializable}
 */
export class EditorSettings extends JsonSerializable {
  public viewportClearColor: Color;
  public gridColor: Color;
  public selectedBoundingBoxColor: Color;
  public hoveredBoundingBoxColor: Color;

  /** Configuration for the editor's workspace layout. */
  public workspace = {
    showLeftpanel: true,
    showRightpanel: true,
    showFooter: true,
    /** The Inspector floats as a window instead of filling the right panel. */
    inspectorFloating: false,
    /** Tab shown in the footer: the console, the Asset Explorer or the Animation panel. */
    footerTab: 'console' as 'console' | 'assets' | 'animation',
  };
  /** Configuration related to the editor's viewport rendering. */
  public viewport = {
    isEngineStatsVisible: false,
    /** The Scene view's 2D mode (the editor camera only). */
    is2D: false,
    /** The Scene view's orbit camera mode (around the view's centre instead of free fly). */
    isOrbit: true,
    /** A selected character shows its bones, and what the selected one moves. */
    isSkeletonVisible: true,
    /** The Scene view shows bloom, colours and the other effects of the scene's volumes. */
    isPostEffectsVisible: true,
    /** The Scene view shows what scripts draw in onDrawGizmos and onDrawGizmosSelected. */
    isGizmosVisible: true,
  };
  /** Camera settings for the editor's viewport. */
  public viewportCamera: ViewportCameraSettings = { ...DEFAULT_VIEWPORT_CAMERA };
  /** The steps of the gizmos while Ctrl is held. */
  public snap: SnapSettings = { ...DEFAULT_SNAP };
  /** Visual Scripting build preferences (local to this editor). */
  public visualScripting = {
    /** When true, ScriptBuildService also writes generated `.ts` files under `Build/vscript-debug/` and enables inline sourcemaps. */
    emitDebugScripts: false,
  };
  /**
   * The Engine Quality window's preview: overrides on top of the scene's own
   * quality, for the editor's view only (never saved with a scene).
   * @type {QualityOverrides}
   */
  public preview: QualityOverrides = {};

  /**
   * Creates an instance of EditorSettings with default values.
   * @constructor
   */
  constructor() {
    super("EditorSettings");
    this.gridColor = Colors.black;
    this.selectedBoundingBoxColor = Colors.aliceBlue;
    this.hoveredBoundingBoxColor = Colors.aliceBlue;
    this.viewportClearColor = Colors.dimGray;
  }

  /**
   * Serializes the current settings object into a JSON structure.
   * @returns {JsonSerializedData} The serialized data.
   */
  override toJsonObject(): JsonSerializedData {
    return { ...this.serializeAutomatically(), preview: PreviewQuality.clean(this.preview) };
  }

  /**
   * Populates the settings object from a deserialized JSON structure.
   * @param {JsonSerializedData} jsonObject The data to load settings from.
   */
  override fromJson(jsonObject: JsonSerializedData): void {
    super.fromJson(jsonObject);
    const { preview, viewportQuality, ...rest } = jsonObject as JsonSerializedData;
    this.deserializeAutomatically(rest);
    // Settings saved before it was there.
    this.viewport.isOrbit ??= true;
    this.viewport.isSkeletonVisible ??= true;
    this.viewport.isPostEffectsVisible ??= true;
    this.viewport.isGizmosVisible ??= true;
    this.visualScripting = { emitDebugScripts: Boolean((jsonObject['visualScripting'] as any)?.emitDebugScripts) };
    this.snap = GizmoSnap.clean(jsonObject["snap"]);
    // The automatic loading fills only the keys an object already has: the preview starts empty.
    this.preview = preview && typeof preview === "object" ? PreviewQuality.clean(preview) : PreviewQuality.migrate(viewportQuality);
  }
}