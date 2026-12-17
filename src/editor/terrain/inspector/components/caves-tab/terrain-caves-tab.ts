import { ChangeDetectionStrategy, Component } from "@angular/core";
import {
  CaveMode,
  MAX_CAVE_RADIUS,
  TerrainEditBehaviour,
} from "@editor/terrain/tools/terrain-edit.behaviour";
import {
  CaveDraftNode,
  CaveNodeKind,
  caveRoofOpens,
  draftToCave,
  emptyCaveDraft,
  removeCaveNode,
  setCaveNodeKind,
} from "omega-game-engine";
import { TerrainInspectorStateService } from "../../terrain-inspector.state";
import { tr } from "../../terrain-inspector.utils";
import { TerrainUndoBar } from "../shared/terrain-undo-bar/terrain-undo-bar";
import { InpectorTogglePanel } from "@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel";
import { RangeFillDirective } from "@editor/shared/directives/range-fill.directive";

/**
 * Caves tab: create/edit/pit/fill modes, draft node editing, and apply/cancel actions.
 * @component
 */
@Component({
  selector: "editor-terrain-caves-tab",
  imports: [RangeFillDirective, InpectorTogglePanel, TerrainUndoBar],
  templateUrl: "./terrain-caves-tab.html",
  styleUrl: "./terrain-caves-tab.scss",
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainCavesTab {
  protected readonly tr = tr;
  protected readonly maxCaveRadius = MAX_CAVE_RADIUS;

  /**
   * @property {Array<{id: CaveMode; label: string}>} caveModes - Defines the available modes for cave interaction.
   */
  readonly caveModes: { id: CaveMode; label: string }[] = [
    { id: "create", label: tr("cave.create") },
    { id: "edit", label: tr("cave.edit") },
    { id: "pit", label: "Pit" },
    { id: "fill", label: tr("cave.fill") },
  ];

  /**
   * @property {Array<{id: CaveNodeKind; label: string}>} caveKinds - Defines the types of cave nodes that can be created.
   */
  readonly caveKinds: { id: CaveNodeKind; label: string }[] = [
    { id: "entrance", label: tr("cave.entrance") },
    { id: "tunnel", label: tr("cave.tunnel") },
    { id: "chamber", label: tr("cave.chamber") },
  ];

  /**
   * @constructor
   * @param {TerrainInspectorStateService} state - The service managing the overall terrain inspector state.
   */
  constructor(protected readonly state: TerrainInspectorStateService) {}

  /**
   * @returns {object} The current cave state object.
   */
  get cave() {
    return this.state.cave;
  }
  /**
   * @returns {CaveDraftNode | undefined} The currently selected cave draft node.
   */
  get caveNode(): CaveDraftNode | undefined {
    return this.cave.draft.nodes[this.cave.draft.selected];
  }
  /**
   * @returns {boolean} True if the tool is set to 'cave' and the mode is 'create' or 'edit'.
   */
  get caveDrawing(): boolean {
    return (
      this.state.tool === "cave" &&
      (this.cave.mode === "create" || this.cave.mode === "edit")
    );
  }
  /**
   * @returns {boolean} True if the current cave node has an opening roof.
   */
  get caveRoofOpens(): boolean {
    const n = this.caveNode;
    return !!n && caveRoofOpens(n);
  }
  /**
   * @returns {number} The count of links pointing to the currently selected cave node.
   */
  get caveLinks(): number {
    return this.cave.draft.links.filter(
      (l) => l.to === this.cave.draft.selected,
    ).length;
  }

  /**
   * Sets the active cave mode. Resets the draft and updates the tool state.
   * @param {CaveMode} mode - The new cave mode to set.
   */
  setCaveMode(mode: CaveMode): void {
    const same = this.state.tool === "cave" && this.cave.mode === mode;
    this.cave.mode = mode;
    this.resetDraft();
    this.state.tool = same ? null : "cave";
    this.state.publish();
  }

  /**
   * Sets the kind of the currently selected cave node.
   * @param {CaveNodeKind} kind - The new cave node kind.
   */
  setCaveKind(kind: CaveNodeKind): void {
    setCaveNodeKind(this.cave.draft, this.cave.draft.selected, kind);
  }

  /**
   * Sets a specific property ('r' or 'depth') of the cave node based on the input event.
   * @param {('r' | 'depth')} key - The property key to update.
   * @param {Event} e - The DOM event from the input element.
   */
  setCaveNode(key: "r" | "depth", e: Event): void {
    const n = this.caveNode;
    if (n) n[key] = Number((e.target as HTMLInputElement).value);
  }

  /**
   * Sets the roughness value of the cave draft based on the input event.
   * @param {Event} e - The DOM event from the input element.
   */
  setCaveRough(e: Event): void {
    this.cave.draft.rough = Number((e.target as HTMLInputElement).value) / 100;
  }

  /**
   * Sets the radius for pit operations based on the input event.
   * @param {Event} e - The DOM event from the input element.
   */
  setPitRadius(e: Event): void {
    this.state.setBrushValue(
      "radius",
      Number((e.target as HTMLInputElement).value),
    );
  }

  /**
   * Sets the depth for pit operations based on the input event.
   * @param {Event} e - The DOM event from the input element.
   */
  setPitDepth(e: Event): void {
    this.cave.pitDepth = Number((e.target as HTMLInputElement).value);
  }

  /**
   * Removes the currently selected cave node from the draft.
   */
  deleteCaveNode(): void {
    removeCaveNode(this.cave.draft, this.cave.draft.selected);
  }

  /**
   * Digs the draft (joining the caves it links to), as one undo step, and starts a new one.
   */
  applyCave(): void {
    if (!this.cave.draft.nodes.length) return;
    const { cave, replaces } = draftToCave(
      this.cave.draft,
      TerrainEditBehaviour.caveSpace(this.state.terrain),
    );
    this.state.terrain.applyCave(cave, replaces);
    this.resetDraft();
  }

  /**
   * Resets the current cave draft to a new, empty state, preserving roughness.
   */
  resetDraft(): void {
    this.cave.draft = emptyCaveDraft(
      this.cave.draft.rough,
      Math.floor(Math.random() * 1e6),
    );
  }
}
