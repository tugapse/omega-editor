import { ChangeDetectionStrategy, Component } from "@angular/core";
import { gridArea } from "omega-game-engine";
import { RangeFillDirective } from "@editor/directives/range-fill.directive";
import { MAX_MASK_RADIUS } from "@editor/behaviours/terrain/terrain-edit.behaviour";
import { AreaFrame } from "@editor/scene/relief-layers/area-frame";
import {
  LayerShape,
  TerrainEdge,
} from "@editor/scene/relief-layers/layer-types";
import { ReliefRecipeState } from "../../relief-recipe/relief-recipe.state";
import { TerrainInspectorStateService } from "../../terrain-inspector.state";
import { tr } from "../../terrain-inspector.utils";
import { formatShapeValue, SHAPE_FIELDS, ShapeField } from "./shape-fields";

/**
 * The selected shape of a recipe layer: its sliders in metres, and what the
 * viewport gizmo does with it.
 * @component
 */
@Component({
  selector: "editor-terrain-relief-shape-editor",
  imports: [RangeFillDirective],
  templateUrl: "./terrain-relief-shape-editor.html",
  styleUrl: "./terrain-relief-shape-editor.scss",
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainReliefShapeEditor {
  protected readonly tr = tr;
  protected readonly edges: TerrainEdge[] = ["near", "far", "left", "right"];
  protected readonly maxRadius = MAX_MASK_RADIUS;

  constructor(
    protected readonly recipe: ReliefRecipeState,
    protected readonly state: TerrainInspectorStateService,
  ) {}

  protected get shape(): LayerShape {
    return this.recipe.selectedShape!;
  }

  protected get fields(): ShapeField[] {
    return SHAPE_FIELDS[this.shape.kind];
  }

  protected value(f: ShapeField): number {
    return (this.shape as unknown as Record<string, number>)[f.key];
  }

  /** Metres of the terrain's larger side, width and depth. */
  private get size(): { len: number; x: number; z: number } {
    const area = gridArea(this.state.terrain.grid);
    return {
      len: new AreaFrame(area).unit,
      x: area.x1 - area.x0,
      z: area.z1 - area.z0,
    };
  }

  protected format(f: ShapeField): string {
    return formatShapeValue(f.unit, this.value(f), this.size);
  }

  protected set(f: ShapeField, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v))
      this.recipe.updateShape({ [f.key]: v } as Partial<LayerShape>);
  }

  protected setEdge(e: Event): void {
    this.recipe.updateShape({
      edge: (e.target as HTMLSelectElement).value as TerrainEdge,
    } as Partial<LayerShape>);
  }

  protected setSeed(e: Event): void {
    const v = Math.round(Number((e.target as HTMLInputElement).value));
    if (Number.isFinite(v))
      this.recipe.updateShape({ seed: v } as Partial<LayerShape>);
  }

  protected removeLastPoint(): void {
    const s = this.shape;
    if (s.kind === "path" && s.points.length > 2)
      this.recipe.updateShape({ points: s.points.slice(0, -1) });
  }

  protected clearPainted(): void {
    const s = this.shape;
    if (s.kind === "painted")
      this.recipe.setPainted(s.blob, new Uint8Array(s.size * s.size));
  }

  /** Painted shapes: the brush's radius or strength from a slider. */
  protected setBrush(key: "radius" | "strength", e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v))
      this.state.setMaskBrushValue(
        key,
        key === "strength" ? v / 100 : Math.round(v),
      );
  }

  /** Painted shapes: how soft the brush's edge is. */
  protected setBrushEdge(e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v))
      this.state.setMaskBrushValue("hardness", Math.min(1 - v / 100, 0.95));
  }

  protected get hasSeed(): boolean {
    return "seed" in this.shape;
  }
}
