import { ChangeDetectionStrategy, Component } from "@angular/core";
import { TerrainTool } from "@editor/behaviours/terrain/terrain-edit.behaviour";
import { InspectorSubsection } from "@editor/components/inspector-components/inspector-subsection/inspector-subsection";
import { StampShape } from "omega-game-engine";
import { TerrainInspectorStateService } from "../../terrain-inspector.state";
import { tr } from "../../terrain-inspector.utils";
import { TerrainErosionSection } from "../erosion-section/terrain-erosion-section";
import { TerrainHeightmapSection } from "../heightmap-section/terrain-heightmap-section";
import { TerrainReliefRecipeSection } from "../relief-recipe-section/terrain-relief-recipe-section";
import { TerrainReliefGenerator } from "../relief-generator/terrain-relief-generator";
import {
  BrushChangeEvent,
  TerrainBrushControls,
} from "../shared/terrain-brush-controls/terrain-brush-controls";
import { TerrainUndoBar } from "../shared/terrain-undo-bar/terrain-undo-bar";
import { RangeFillDirective } from "@editor/directives/range-fill.directive";

/**
 * Sculpt and Paint tabs: tool palette, layer swatches, brush controls, undo/bake, and Sculpt sub-sections.
 * This component manages the UI for terrain sculpting and painting operations within the inspector panel.
 */
@Component({
  selector: "editor-terrain-sculpt-paint-tab",
  imports: [
    RangeFillDirective,
    InspectorSubsection,
    TerrainBrushControls,
    TerrainUndoBar,
    TerrainReliefGenerator,
    TerrainErosionSection,
    TerrainHeightmapSection,
    TerrainReliefRecipeSection,
  ],
  templateUrl: "./terrain-sculpt-paint-tab.html",
  styleUrl: "./terrain-sculpt-paint-tab.scss",
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainSculptPaintTab {
  protected readonly tr = tr;

  /**
   * Defines the available sculpting tools.
   * @type {Array<{id: TerrainTool; label: string; icon: string}>}
   */
  readonly sculptTools: { id: TerrainTool; label: string; icon: string }[] = [
    { id: "raise", label: tr("tool.raise"), icon: "▲" },
    { id: "lower", label: tr("tool.lower"), icon: "▼" },
    { id: "smooth", label: tr("tool.smooth"), icon: "≈" },
    { id: "flatten", label: tr("tool.flatten"), icon: "▬" },
    { id: "noise", label: tr("tool.noise"), icon: "⁂" },
    { id: "ramp", label: tr("tool.ramp"), icon: "◢" },
    { id: "terrace", label: tr("tool.terrace"), icon: "≣" },
    { id: "stamp", label: tr("tool.stamp"), icon: "◉" },
    { id: "erode", label: tr("tool.erode"), icon: "☂" },
  ];

  /**
   * Defines the available stamp shapes for painting operations.
   * @type {Array<{id: StampShape; label: string}>}
   */
  readonly stamps: { id: StampShape; label: string }[] = [
    { id: "hill", label: tr("stamp.hill") },
    { id: "crater", label: tr("stamp.crater") },
    { id: "plateau", label: tr("stamp.plateau") },
    { id: "volcano", label: tr("stamp.volcano") },
  ];

  /**
   * @param {TerrainInspectorStateService} state - The service managing the terrain inspector state.
   */
  constructor(protected readonly state: TerrainInspectorStateService) {}

  /**
   * Sets the current step value from an input element.
   * @param {Event} e - The event triggered by the input change.
   */
  setStep(e: Event): void {
    this.state.step = Number((e.target as HTMLInputElement).value);
    this.state.publish();
  }

  /**
   * Sets the active stamp shape.
   * @param {StampShape} shape - The stamp shape to be used.
   */
  setStamp(shape: StampShape): void {
    this.state.stampShape = shape;
    this.state.publish();
  }

  /**
   * Updates the terrain state based on a brush change event.
   * @param {BrushChangeEvent} e - The event containing brush key and value.
   */
  onBrushChange(e: BrushChangeEvent): void {
    this.state.setBrushValue(e.key, e.value);
  }

  /**
   * Selects a specific terrain layer. If the tool is not already 'paint', it is set to 'paint'.
   * @param {number} i - The index of the layer to pick.
   */
  pickLayer(i: number): void {
    this.state.layer = i;
    if (this.state.tool !== "paint") this.state.tool = "paint";
    this.state.publish();
  }

  /**
   * Executes the baking rules on the terrain data.
   */
  bake(): void {
    this.state.terrain.bakeRules();
  }

  /**
   * Clears any ongoing painting operations on the terrain.
   */
  clearPainting(): void {
    this.state.terrain.clearPainting();
  }
}
