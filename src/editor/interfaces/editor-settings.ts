import {
  JsonSerializable,
  Color,
  Colors,
  JsonSerializedData,
  QualityOverrides,
} from "omega-game-engine";
import { clean, migrateViewportQuality } from "@editor/quality/quality-model";

/** How the editor's own camera (the viewport's) looks and moves. */
export interface ViewportCameraSettings {
  /** Vertical field of view (degrees). */
  fieldOfView: number;
  /** Near and far clipping planes (m). */
  nearPlane: number;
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

export class EditorSettings extends JsonSerializable {
  public viewportClearColor: Color;
  public gridColor: Color;
  public selectedBoundingBoxColor: Color;
  public hoveredBoundingBoxColor: Color;

  public workspace = {
    showLeftpanel: true,
    showRightpanel: true,
    showFooter: true,
    /** The Inspector floats as a window instead of filling the right panel. */
    inspectorFloating: false,
    /** Tab shown in the footer: the console or the Asset Explorer. */
    footerTab: 'console' as 'console' | 'assets',
  };
  public viewport = {
    isEngineStatsVisible: false,
    /** The Scene view's 2D mode (the editor camera only). */
    is2D: false,
  };
  public viewportCamera: ViewportCameraSettings = { ...DEFAULT_VIEWPORT_CAMERA };
  /**
   * The Engine Quality window's preview: overrides on top of the scene's own
   * quality, for the editor's view only (never saved with a scene).
   */
  public preview: QualityOverrides = {};

  constructor() {
    super("EditorSettings");
    this.gridColor = Colors.black;
    this.selectedBoundingBoxColor = Colors.aliceBlue;
    this.hoveredBoundingBoxColor = Colors.aliceBlue;
    this.viewportClearColor = Colors.dimGray;
  }

  override toJsonObject(): JsonSerializedData {
    return { ...this.serializeAutomatically(), preview: clean(this.preview) };
  }

  override fromJson(jsonObject: JsonSerializedData): void {
    super.fromJson(jsonObject);
    const { preview, viewportQuality, ...rest } = jsonObject as JsonSerializedData;
    this.deserializeAutomatically(rest);
    // The automatic loading fills only the keys an object already has: the preview starts empty.
    this.preview = preview && typeof preview === "object" ? clean(preview) : migrateViewportQuality(viewportQuality);
  }
}
