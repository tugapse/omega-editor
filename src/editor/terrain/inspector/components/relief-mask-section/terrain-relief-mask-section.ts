import { ChangeDetectionStrategy, Component } from "@angular/core";
import { MAX_MASK_RADIUS } from "@editor/terrain/tools/terrain-edit.behaviour";
import { RangeFillDirective } from "@editor/shared/directives/range-fill.directive";
import { TerrainInspectorStateService } from "../../terrain-inspector.state";
import { tr } from "../../terrain-inspector.utils";

/**
 * The relief generator's mask: "only where painted", the mask brush (paint,
 * erase, size, soft edge, strength), invert and clear.
 * @component
 */
@Component({
  selector: "editor-terrain-relief-mask-section",
  imports: [RangeFillDirective],
  templateUrl: "./terrain-relief-mask-section.html",
  styleUrl: "./terrain-relief-mask-section.scss",
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainReliefMaskSection {
  protected readonly tr = tr;
  protected readonly maxRadius = MAX_MASK_RADIUS;

  /**
   * @param state The terrain inspector's state.
   */
  constructor(protected readonly state: TerrainInspectorStateService) {}

  /**
   * Sets the mask brush's radius or strength from a slider.
   * @param key Which setting.
   * @param e The slider's input event.
   */
  setBrush(key: "radius" | "strength", e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (!Number.isFinite(v)) return;
    this.state.setMaskBrushValue(
      key,
      key === "strength" ? v / 100 : Math.round(v),
    );
  }

  /**
   * Sets how soft the brush's edge is (the inverse of its hardness).
   * @param e The slider's input event.
   */
  setEdge(e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v))
      this.state.setMaskBrushValue(
        "hardness",
        Math.min(Math.max(1 - v / 100, 0), 0.95),
      );
  }
}
