import { vec3 } from "gl-matrix";
import {
  addCaveNode,
  BrushSettings,
  Camera,
  CaveDraft,
  CaveDraftSpace,
  caveNodeWorld,
  caveToDraft,
  Keybord,
  linkCaveDraft,
  Mouse,
  PlantChannel,
  PlantPaintMode,
  SculptTool,
  StampShape,
  TerrainBehaviour,
  TerrainCave,
  TerrainGrassBehaviour,
  TerrainVegetationBehaviour,
} from "omega-game-engine";
import {
  TerrainOutcropsBehaviour,
  TerrainPebblesBehaviour,
} from "omega-game-engine";
import { EditorService } from "@editor/services/editor.service";
import { Raycast } from "../scene-editor/raycast";
import {
  drawShapeGizmo,
  gizmoSpace,
  groundPoint,
  handleAt,
} from "./terrain-shape-gizmo";
import { LayerShape } from "@editor/scene/relief-layers/layer-types";
import {
  dragHandle,
  insertPathPoint,
  shapeHandles,
} from "@editor/scene/relief-layers/shape-handles";
import { ReliefMask } from "@editor/scene/relief-mask";
import { terrainBusy } from "@editor/scene/terrain-jobs/frame-job";
import { syncTerrainLayerTextures } from "@editor/scene/terrain-layer-textures";
import { scoped } from "../../../i18n/i18n";
import { drawMaskOverlay } from "./terrain-mask-overlay";
import { TerrainOverlay } from "./terrain-overlay";

const tr = scoped("editor.behaviours.scene_editor.terrain_edit.behaviour");

/**
 * @typedef {SculptTool | 'paint' | 'erase' | 'ramp' | 'terrace' | 'stamp' | 'erode' | 'cave' | 'plants' | 'chunks' | 'mask'} TerrainTool
 * @description Defines the various tools available for terrain editing.
 */
export type TerrainTool =
  | SculptTool
  | "paint"
  | "erase"
  | "ramp"
  | "terrace"
  | "stamp"
  | "erode"
  | "cave"
  | "plants"
  | "chunks"
  | "mask"
  | "shape";

/**
 * State of the relief generator's mask brush.
 */
export interface MaskToolState {
  /** True to take paint off. */
  erase: boolean;
  /** The mask brush (its own, larger than the sculpting ones). */
  brush: () => BrushSettings;
  /** Paints under the brush at a terrain-space point. */
  paint: (x: number, z: number, dt: number) => void;
  /** The mask, to draw it. */
  mask: () => ReliefMask;
}

/**
 * The relief recipe's selected shape, edited in the viewport: handles to drag,
 * double-click to add a path point, and a brush for painted shapes.
 */
export interface ShapeToolState {
  /** The selected shape (null: nothing to edit). */
  shape: () => LayerShape | null;
  /** A painted shape's map, to draw it. */
  map: () => Uint8Array | Float32Array | null;
  /** Changes the selected shape. */
  update: (change: Partial<LayerShape>) => void;
  /** Paints the selected painted shape at a relative point. */
  paint: (u: number, v: number, dt: number, erase: boolean) => void;
  /** The brush for painted shapes (the mask brush). */
  brush: () => BrushSettings;
  /** A drag or stroke ended: one change for the inspector to settle. */
  done: () => void;
}

/** The largest mask brush (m): wide soft edges make long slopes. */
export const MAX_MASK_RADIUS = 400;

/**
 * @typedef {object} ChunkToolState
 * @property { { cx: number; cz: number } | null } hover - The cell the inspector's grid points at, shown in the viewport too.
 * @property { (cx: number, cz: number) => void } add - Function to add a chunk at the specified coordinates.
 * @property { ((cx: number, cz: number) => void) | null } paintBiome - If set, a click paints the biome instead of adding chunks.
 * @description State management for the chunk placement tool.
 */
export interface ChunkToolState {
  /** The cell the inspector's grid points at, shown in the viewport too. */
  hover: { cx: number; cz: number } | null;
  /** Adds a chunk there (the inspector's way: flat, or carrying on the relief). */
  add: (cx: number, cz: number) => void;
  /** While set, a click on a chunk gives it the inspector's chosen biome instead of adding chunks. */
  paintBiome: ((cx: number, cz: number) => void) | null;
}

/**
 * @typedef {object} FreeCell
 * @property {number} cx - The X coordinate of the cell.
 * @property {number} cz - The Z coordinate of the cell.
 * @property {number} y - The calculated mean height of the cell's rim.
 * @property {number} x0 - The minimum X coordinate of the cell.
 * @property {number} z0 - The minimum Z coordinate of the cell.
 * @property {number} x1 - The maximum X coordinate of the cell.
 * @property {number} z1 - The maximum Z coordinate of the cell.
 * @description Represents a free cell adjacent to existing terrain chunks.
 */
export interface FreeCell {
  cx: number;
  cz: number;
  y: number;
  x0: number;
  z0: number;
  x1: number;
  z1: number;
}

/**
 * Calculates all free cells adjacent to the terrain chunks.
 * @param {TerrainBehaviour} terrain - The terrain behaviour instance.
 * @returns {FreeCell[]} An array of free cell definitions.
 */
export function freeCells(terrain: TerrainBehaviour): FreeCell[] {
  const grid = terrain.grid,
    size = grid.settings.size;
  return grid.freeNeighbours().map(([cx, cz]) => {
    const x0 = cx * size,
      z0 = cz * size,
      x1 = x0 + size,
      z1 = z0 + size;
    let sum = 0,
      n = 0;
    const edge = (ax: number, az: number, bx: number, bz: number) => {
      for (let k = 0; k <= 8; k++) {
        const h = grid.heightAt(
          ax + ((bx - ax) * k) / 8,
          az + ((bz - az) * k) / 8,
        );
        if (h !== undefined) {
          sum += h;
          n++;
        }
      }
    };
    // Just inside the chunk beside it: its edge (a point on the line belongs to one side only).
    const e = size * 1e-4;
    if (grid.get(cx - 1, cz)) edge(x0 - e, z0, x0 - e, z1);
    if (grid.get(cx + 1, cz)) edge(x1 + e, z0, x1 + e, z1);
    if (grid.get(cx, cz - 1)) edge(x0, z0 - e, x1, z0 - e);
    if (grid.get(cx, cz + 1)) edge(x0, z1 + e, x1, z1 + e);
    return { cx, cz, y: n ? sum / n : 0, x0, z0, x1, z1 };
  });
}

/**
 * Finds the first free cell intersected by a terrain-space ray.
 * @param {FreeCell[]} cells - Array of potential free cells.
 * @param {ArrayLike<number>} o - Ray origin [x, y, z].
 * @param {ArrayLike<number>} d - Ray direction [x, y, z].
 * @returns {{ cell: FreeCell; t: number } | null} The intersected cell and the distance parameter t, or null if no intersection.
 */
export function freeCellOnRay(
  cells: FreeCell[],
  o: ArrayLike<number>,
  d: ArrayLike<number>,
): { cell: FreeCell; t: number } | null {
  let best: { cell: FreeCell; t: number } | null = null;
  if (Math.abs(d[1]) < 1e-6) return null;
  for (const c of cells) {
    const t = (c.y - o[1]) / d[1];
    if (t <= 0 || (best && t >= best.t)) continue;
    const x = o[0] + d[0] * t,
      z = o[2] + d[2] * t;
    if (x >= c.x0 && x <= c.x1 && z >= c.z0 && z <= c.z1) best = { cell: c, t };
  }
  return best;
}

/**
 * @typedef {object} PlantToolState
 * @property {PlantChannel} channel - The channel (e.g., grass, tree) to paint.
 * @property {PlantPaintMode} mode - The painting mode (e.g., paint in, paint out).
 * @description State for the plant placement tool.
 */
export interface PlantToolState {
  channel: PlantChannel;
  mode: PlantPaintMode;
}

/**
 * @typedef {'create' | 'edit' | 'pit' | 'fill'} CaveMode
 * @description Defines the action the cave tool performs on a click.
 */
export type CaveMode = "create" | "edit" | "pit" | "fill";

/**
 * @typedef {object} CaveToolState
 * @property {CaveMode} mode - The current mode of the cave tool.
 * @property {CaveDraft} draft - The current cave draft being manipulated.
 * @property {number} pitDepth - The depth for 'pit' operations in meters.
 * @property {() => void} changed - Callback invoked after the draft or caves are modified.
 * @description State management for the cave editing tool.
 */
export interface CaveToolState {
  mode: CaveMode;
  draft: CaveDraft;
  /** How deep a pit goes (m). */
  pitDepth: number;
  /** Called after the mouse changed the draft or the caves, so the panel follows. */
  changed: () => void;
}

/**
 * @typedef {object} TerrainToolState
 * @property {TerrainBehaviour} terrain - The terrain object being edited.
 * @property {TerrainTool} tool - The currently selected editing tool.
 * @property {number} layer - The terrain layer index being affected.
 * @property {BrushSettings} brush - The settings for the brush (size, strength, etc.).
 * @property {number} step - The step height for the 'terrace' tool.
 * @property {StampShape} stampShape - The shape used for the 'stamp' tool.
 * @property {CaveToolState} cave - State specific to the cave tool.
 * @property {PlantToolState} plants - State specific to the plant tool.
 * @property {ChunkToolState} chunks - State specific to the chunk tool.
 * @description Aggregated state holding all necessary information for terrain editing operations.
 */
export interface TerrainToolState {
  terrain: TerrainBehaviour;
  tool: TerrainTool;
  layer: number;
  brush: BrushSettings;
  /** Terrace: the height of each step (m). */
  step: number;
  /** Stamp: the shape (its height is Strength × 40 m, its width the brush). */
  stampShape: StampShape;
  cave: CaveToolState;
  plants: PlantToolState;
  chunks: ChunkToolState;
  mask: MaskToolState;
  shape: ShapeToolState;
}

/**
 * @type {tuple<number, number>}
 * @description The range of brush sizes (minimum and maximum) controlled by Ctrl + wheel.
 */
export const BRUSH_SIZE_RANGE: [number, number] = [1, 80];

/**
 * Calculates the brush size based on the current radius and the number of wheel notches.
 * @param {number} radius - The current brush radius.
 * @param {number} notches - The number of wheel notches (positive for larger, negative for smaller).
 * @returns {number} The calculated and clamped brush size in meters.
 */
export function wheelBrushSize(radius: number, notches: number): number {
  const next = radius * Math.pow(1.12, notches);
  const rounded =
    notches > 0
      ? Math.max(Math.round(next), radius + 1)
      : Math.min(Math.round(next), radius - 1);
  return Math.min(Math.max(rounded, BRUSH_SIZE_RANGE[0]), BRUSH_SIZE_RANGE[1]);
}

/**
 * @type {number}
 * @description The maximum radius allowed for cave digging operations in meters.
 */
export const MAX_CAVE_RADIUS = 20;
/** @type {Record<string, string>} */
const KIND_COLORS: Record<string, string> = {
  entrance: "#3ee08f",
  tunnel: "#ffaa3c",
  chamber: "#c77dff",
};
/** @type {number}
 * @description The pixel distance threshold used to determine if the mouse is close enough to a node handle for picking.
 */
const PICK = 14;

/**
 * The terrain tools in the viewport: while one is on, the left button
 * sculpts, paints, draws a ramp, stamps, erodes or edits caves where the mouse
 * points (the right button still flies the camera), and the brush is drawn on
 * the ground. It claims the mouse so the picker and the gizmos leave it alone.
 *
 * It also keeps every terrain's caves and plants up to date while the scene is
 * edited (the scene does not update entities then).
 * @description Manages the visual feedback and interaction logic for all terrain editing modes.
 */
export class TerrainEditBehaviour {
  public mouseClaimed = false;
  private stroking = false;
  private target?: number;
  private last: TerrainBehaviour | null = null;
  private wasDown = false;
  private ramp: { from: vec3; to: vec3 } | null = null;
  private dragNode: number | null = null;
  /** Shape tool: the handle being dragged or under the mouse, and the last press (for double-clicks). */
  private dragHandle: string | null = null;
  private hoverHandle: string | null = null;
  private lastPress = { at: 0, x: 0, y: 0 };
  private shapeStroke = false;
  private overlayUsed = false;
  /** Chunk tool: the free cells this frame, the one under the mouse, and how long a click on one keeps the mouse. */
  private cells: FreeCell[] = [];
  private hoverCell: FreeCell | null = null;
  private claimUntil = 0;
  private readonly overlay: TerrainOverlay;

  /**
   * Creates an instance of TerrainEditBehaviour.
   * @param {WebGL2RenderingContext} gl - The WebGL2 rendering context.
   * @param {EditorService} editorService - The service providing access to the editor state.
   */
  constructor(
    private gl: WebGL2RenderingContext,
    private editorService: EditorService,
  ) {
    this.overlay = new TerrainOverlay(gl);
    // Before the engine's own listeners on the canvas (capture runs first), so
    // Ctrl + wheel neither flies the camera nor zooms the page.
    (gl.canvas as HTMLCanvasElement).addEventListener?.("wheel", this.onWheel, {
      capture: true,
      passive: false,
    });
  }

  /**
   * Handles the wheel event to dynamically resize the brush when a terrain tool is active.
   * @param {WheelEvent} e - The wheel event object.
   * @private
   */
  private readonly onWheel = (e: WheelEvent): void => {
    const s = this.editorService.terrainTool.value;
    if (!s || s.tool === "chunks" || !(e.ctrlKey || e.metaKey) || !e.deltaY)
      return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (s.tool === "mask" || s.tool === "shape") {
      const b = s.tool === "mask" ? s.mask.brush() : s.shape.brush();
      b.radius = Math.min(
        Math.max(
          Math.round(b.radius * Math.pow(1.12, e.deltaY < 0 ? 1 : -1)),
          BRUSH_SIZE_RANGE[0],
        ),
        MAX_MASK_RADIUS,
      );
      this.editorService.terrainHistoryChanged.emit();
      return;
    }
    const max = s.tool === "cave" ? MAX_CAVE_RADIUS : BRUSH_SIZE_RANGE[1];
    s.brush.radius = Math.min(
      wheelBrushSize(s.brush.radius, e.deltaY < 0 ? 1 : -1),
      max,
    );
    this.editorService.terrainHistoryChanged.emit();
  };

  /**
   * Updates the editor state, handles input, and redraws the overlay for the current frame.
   * @param {number} dt - Delta time since the last frame.
   */
  updateEditor(dt: number): void {
    this.refreshTerrains();
    const s = this.editorService.terrainTool.value;
    if (this.last && this.last !== s?.terrain) this.last.showBrush(null);
    this.last = s?.terrain ?? null;
    if (!s || !s.terrain.parent?.scene) {
      this.mouseClaimed = false;
      this.stop(s?.terrain);
      this.ramp = null;
      this.dragNode = null;
      this.drawOverlay(null);
      return;
    }
    this.mouseClaimed = true;
    // A long job (Generate, Erode now) is changing the ground: the tools wait for it.
    if (terrainBusy(s.terrain)) {
      s.terrain.showBrush(null);
      this.stop(s.terrain);
      this.wasDown = !!Mouse.mouseButtonDown[0];
      this.drawOverlay(null);
      return;
    }
    const camera = Camera.mainCamera;
    const dir = Raycast.screenPointToRay(camera, { webgl: this.gl });
    const origin = Raycast.screenPointToRayOrigin(camera);
    // The cave tool aims at the ground a hole would have (to pick a cave there).
    const p = s.terrain.raycast(origin, dir, 5000, s.tool === "cave");
    const down = !!Mouse.mouseButtonDown[0] && !Keybord.keyDown["alt"];
    const pressed = down && !this.wasDown;
    this.wasDown = down;

    if (s.tool === "chunks") {
      this.chunkTool(s, origin, dir, p, pressed);
      this.drawOverlay(s);
      return;
    }
    this.cells = [];
    this.hoverCell = null;
    if (s.tool === "cave") this.caveTool(s, p, pressed, down);
    else if (s.tool === "ramp") this.rampTool(s, p, down);
    else if (s.tool === "stamp") {
      s.terrain.showBrush(p ?? null, s.brush.radius);
      if (pressed && p) {
        s.terrain.stampAt(
          s.stampShape,
          p,
          s.brush.radius,
          s.brush.strength * 40,
        );
        this.editorService.terrainHistoryChanged.emit();
      }
    } else if (s.tool === "shape") {
      this.shapeTool(s, p, pressed, down, dt);
    } else if (s.tool === "mask") {
      s.terrain.showBrush(p ?? null, s.mask.brush().radius);
      if (down && p) {
        const local = s.terrain.toLocal(p);
        s.mask.paint(local[0], local[2], dt);
      }
    } else this.brushTool(s, p, down, dt);
    this.drawOverlay(s);
  }

  /**
   * Handles continuous brush operations like sculpting, painting, terracing, erosion, and planting.
   * @param {TerrainToolState} s - The current terrain tool state.
   * @param {vec3 | undefined} p - The world position where the mouse is pointing.
   * @param {boolean} down - Whether the mouse button is currently held down.
   * @param {number} dt - Delta time.
   * @private
   */
  private brushTool(
    s: TerrainToolState,
    p: vec3 | undefined,
    down: boolean,
    dt: number,
  ): void {
    s.terrain.showBrush(p ?? null, s.brush.radius);
    if (down && !this.stroking) {
      this.stroking = true;
      this.target = p?.[1];
      s.terrain.beginStroke(
        s.tool === "paint" || s.tool === "erase"
          ? "splat"
          : s.tool === "plants"
            ? "plants"
            : "heights",
      );
    }
    if (!down) {
      this.stop(s.terrain);
      return;
    }
    if (!p) return;
    if (s.tool === "paint") s.terrain.paintAt(s.layer, p, s.brush, dt);
    else if (s.tool === "erase") s.terrain.paintAt(0, p, s.brush, dt, true);
    else if (s.tool === "plants")
      s.terrain.paintPlantsAt(s.plants.channel, p, s.brush, dt, s.plants.mode);
    else if (s.tool === "terrace") s.terrain.terraceAt(p, s.brush, dt, s.step);
    else if (s.tool === "erode") s.terrain.erodeAt(p, s.brush, dt);
    else if (
      s.tool !== "ramp" &&
      s.tool !== "stamp" &&
      s.tool !== "cave" &&
      s.tool !== "chunks" &&
      s.tool !== "mask" &&
      s.tool !== "shape"
    )
      s.terrain.sculptAt(s.tool, p, s.brush, dt, this.target);
  }

  /**
   * Handles the ramp tool, drawing a slope between two points.
   * @param {TerrainToolState} s - The current terrain tool state.
   * @param {vec3 | undefined} p - The world position where the mouse is pointing.
   * @param {boolean} down - Whether the mouse button is currently held down.
   * @private
   */
  private rampTool(
    s: TerrainToolState,
    p: vec3 | undefined,
    down: boolean,
  ): void {
    s.terrain.showBrush(p ?? null, s.brush.radius);
    if (down) {
      if (!this.ramp && p)
        this.ramp = { from: vec3.clone(p), to: vec3.clone(p) };
      else if (this.ramp && p) vec3.copy(this.ramp.to, p);
      return;
    }
    if (!this.ramp) return;
    const { from, to } = this.ramp;
    this.ramp = null;
    if (Math.hypot(to[0] - from[0], to[2] - from[2]) < 1) return;
    s.terrain.rampAt(from, to, s.brush.radius, s.brush.hardness);
    this.editorService.terrainHistoryChanged.emit();
  }

  // ---- Chunks ----

  /**
   * Executes the chunk placement logic based on mouse interaction.
   * @param {TerrainToolState} s - The current terrain tool state.
   * @param {vec3} origin - Ray origin in world space.
   * @param {vec3} dir - Ray direction in world space.
   * @param {vec3 | undefined} ground - The ground hit point from raycasting.
   * @param {boolean} pressed - Whether the mouse button was just pressed down.
   * @private
   */
  private chunkTool(
    s: TerrainToolState,
    origin: vec3,
    dir: vec3,
    ground: vec3 | undefined,
    pressed: boolean,
  ): void {
    const terrain = s.terrain;
    terrain.showBrush(null);
    if (s.chunks.paintBiome) {
      // A click on the ground gives its chunk the biome.
      this.cells = [];
      this.hoverCell = null;
      if (pressed && ground) {
        const local = terrain.toLocal(ground);
        const [cx, cz] = terrain.grid.cellAt(local[0], local[2]);
        s.chunks.paintBiome(cx, cz);
        this.claimUntil = performance.now() + 700;
      }
      this.mouseClaimed = !!ground || performance.now() < this.claimUntil;
      return;
    }
    this.cells = freeCells(terrain);
    // The ray in terrain space (the terrain may be moved, turned or scaled).
    const o = terrain.toLocal(origin),
      far = terrain.toLocal(vec3.scaleAndAdd(vec3.create(), origin, dir, 1));
    const d = vec3.subtract(vec3.create(), far, o);
    const hit = freeCellOnRay(this.cells, o, d);
    // The ground in front of the cell hides it.
    const groundT = ground
      ? vec3.distance(terrain.toLocal(ground), o) /
        Math.max(vec3.length(d), 1e-9)
      : Infinity;
    this.hoverCell = hit && hit.t < groundT ? hit.cell : null;
    if (pressed && this.hoverCell) {
      s.chunks.add(this.hoverCell.cx, this.hoverCell.cz);
      // The picker keeps the press a while: it must not take it as a click on nothing.
      this.claimUntil = performance.now() + 700;
      this.editorService.terrainHistoryChanged.emit();
    }
    this.mouseClaimed = !!this.hoverCell || performance.now() < this.claimUntil;
  }

  /**
   * Draws the visual representation of free cells in the viewport.
   * @param {CanvasRenderingContext2D} ctx - The 2D rendering context.
   * @param {TerrainToolState} s - The current terrain tool state.
   * @param {number} px - The pixel scale factor.
   * @private
   */
  private drawCells(
    ctx: CanvasRenderingContext2D,
    s: TerrainToolState,
    px: number,
  ): void {
    const m = s.terrain.transform.modelMatrix;
    const world = (x: number, y: number, z: number) =>
      this.overlay.project(
        vec3.transformMat4(vec3.create(), vec3.fromValues(x, y, z), m),
      );
    const pointed = s.chunks.hover;
    for (const c of this.cells) {
      const hot =
        c === this.hoverCell || (pointed?.cx === c.cx && pointed?.cz === c.cz);
      // The outline along its edges, a few points a side, so it follows the camera's perspective.
      const pts: [number, number][] = [];
      const corners = [
        [c.x0, c.z0],
        [c.x1, c.z0],
        [c.x1, c.z1],
        [c.x0, c.z1],
      ];
      let behind = false;
      for (let k = 0; k < 4 && !behind; k++) {
        const [ax, az] = corners[k],
          [bx, bz] = corners[(k + 1) % 4];
        for (let i = 0; i < 6; i++) {
          const q = world(
            ax + ((bx - ax) * i) / 6,
            c.y,
            az + ((bz - az) * i) / 6,
          );
          if (!q) {
            behind = true;
            break;
          }
          pts.push(q);
        }
      }
      if (behind) continue;
      ctx.beginPath();
      pts.forEach((q, k) =>
        k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]),
      );
      ctx.closePath();
      ctx.fillStyle = hot
        ? "rgba(90, 160, 255, 0.28)"
        : "rgba(90, 160, 255, 0.07)";
      ctx.fill();
      ctx.setLineDash(hot ? [] : [8 * px, 6 * px]);
      ctx.lineWidth = (hot ? 2.5 : 1.5) * px;
      ctx.strokeStyle = hot
        ? "rgba(140, 195, 255, 1)"
        : "rgba(140, 195, 255, 0.7)";
      ctx.stroke();
      ctx.setLineDash([]);
      const mid = world((c.x0 + c.x1) / 2, c.y, (c.z0 + c.z1) / 2);
      if (!mid) continue;
      const r = (hot ? 16 : 11) * px;
      ctx.fillStyle = hot
        ? "rgba(90, 160, 255, 0.95)"
        : "rgba(30, 40, 60, 0.7)";
      ctx.beginPath();
      ctx.arc(mid[0], mid[1], r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
      ctx.lineWidth = 2 * px;
      ctx.beginPath();
      ctx.moveTo(mid[0] - r * 0.5, mid[1]);
      ctx.lineTo(mid[0] + r * 0.5, mid[1]);
      ctx.moveTo(mid[0], mid[1] - r * 0.5);
      ctx.lineTo(mid[0], mid[1] + r * 0.5);
      ctx.stroke();
      if (hot) {
        ctx.font = `${12 * px}px sans-serif`;
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
        ctx.fillText(
          tr("label.add_chunk", { cx: c.cx, cz: c.cz }),
          mid[0],
          mid[1] + r + 14 * px,
        );
      }
    }
  }

  // ---- Caves ----

  /**
   * Defines the coordinate system and transformation helpers for cave drafting relative to a terrain.
   * @param {TerrainBehaviour} terrain - The terrain instance providing the coordinate system.
   * @returns {CaveDraftSpace} The space definition object.
   * @static
   */
  static caveSpace(terrain: TerrainBehaviour): CaveDraftSpace {
    return {
      ground: (x, z) => terrain.heightAt(x, z, true) ?? 0,
      toLocal: (x, y, z) => {
        const l = terrain.toLocal(vec3.fromValues(x, y, z));
        return [l[0], l[1], l[2]];
      },
      toWorld: (x, y, z) => {
        const w = vec3.transformMat4(
          vec3.create(),
          vec3.fromValues(x, y, z),
          terrain.transform.modelMatrix,
        );
        return [w[0], w[1], w[2]];
      },
    };
  }

  /**
   * Handles cave tool interactions, including node creation, linking, pit digging, and filling.
   * @param {TerrainToolState} s - The current terrain tool state.
   * @param {vec3 | undefined} p - The world position where the mouse is pointing.
   * @param {boolean} pressed - Whether the mouse button is currently held down.
   * @param {boolean} down - Whether the mouse button is currently held down (used for drag).
   * @private
   */
  private caveTool(
    s: TerrainToolState,
    p: vec3 | undefined,
    pressed: boolean,
    down: boolean,
  ): void {
    const c = s.cave;
    const terrain = s.terrain;
    const drawing = c.mode === "create" || c.mode === "edit";
    terrain.showBrush(
      !drawing && p ? p : null,
      Math.min(s.brush.radius, MAX_CAVE_RADIUS),
    );
    if (!down) this.dragNode = null;
    if (this.dragNode !== null) {
      const n = c.draft.nodes[this.dragNode];
      if (n && p) {
        n.x = p[0];
        n.z = p[2];
      }
      return;
    }
    if (!pressed) return;
    const space = TerrainEditBehaviour.caveSpace(terrain);
    const mouse = Mouse.mousePosition;
    if (drawing) {
      const hit = this.draftNodeAt(c.draft, space, mouse);
      if (hit >= 0) {
        c.draft.selected = hit;
        this.dragNode = hit;
        c.changed();
        return;
      }
      if (c.draft.nodes.length) {
        const other = this.otherNodeAt(terrain, c.draft, space, mouse);
        if (other) {
          linkCaveDraft(c.draft, other.cave, other.node);
          c.changed();
          return;
        }
      }
    }
    if (!p) return;
    if (c.mode === "pit") {
      terrain.addPit(
        p,
        Math.min(s.brush.radius, MAX_CAVE_RADIUS),
        c.pitDepth,
        c.draft.rough,
        Math.floor(Math.random() * 1e6),
      );
      this.editorService.terrainHistoryChanged.emit();
    } else if (c.mode === "fill") {
      const cave = terrain.caveAt(p[0], p[2]);
      if (cave) {
        terrain.removeCave(cave);
        this.editorService.terrainHistoryChanged.emit();
      }
    } else if (c.mode === "edit" && !c.draft.editing) {
      const cave = terrain.caveAt(p[0], p[2]);
      if (cave) c.draft = caveToDraft(cave, space);
    } else addCaveNode(c.draft, p[0], p[2]);
    c.changed();
  }

  /**
   * Checks which node in the draft is closest to the mouse position.
   * @param {CaveDraft} d - The cave draft.
   * @param {CaveDraftSpace} space - The coordinate space.
   * @param { { x: number; y: number } } m - The mouse screen coordinates.
   * @returns {number} The index of the closest node, or -1 if none is close enough.
   * @private
   */
  private draftNodeAt(
    d: CaveDraft,
    space: CaveDraftSpace,
    m: { x: number; y: number },
  ): number {
    let best = -1,
      bestD = PICK;
    d.nodes.forEach((n, i) => {
      const s = this.overlay.project(caveNodeWorld(n, space));
      const dist = s ? Math.hypot(s[0] - m.x, s[1] - m.y) : Infinity;
      if (dist < bestD) {
        best = i;
        bestD = dist;
      }
    });
    return best;
  }

  /**
   * Finds the closest node belonging to any other cave that is within picking distance of the mouse.
   * @param {TerrainBehaviour} terrain - The terrain instance.
   * @param {CaveDraft} d - The current draft.
   * @param {CaveDraftSpace} space - The coordinate space.
   * @param { { x: number; y: number } } m - The mouse screen coordinates.
   * @returns {{ cave: TerrainCave; node: number } | undefined} The closest cave and node index, or undefined.
   * @private
   */
  private otherNodeAt(
    terrain: TerrainBehaviour,
    d: CaveDraft,
    space: CaveDraftSpace,
    m: { x: number; y: number },
  ): { cave: TerrainCave; node: number } | undefined {
    let best: { cave: TerrainCave; node: number } | undefined,
      bestD = PICK;
    for (const cave of terrain.caves) {
      if (cave === d.editing) continue;
      cave.nodes.forEach((n, k) => {
        if (n.kind === "path") return;
        const s = this.overlay.project(space.toWorld(n.x, n.y, n.z));
        const dist = s ? Math.hypot(s[0] - m.x, s[1] - m.y) : Infinity;
        if (dist < bestD) {
          best = { cave, node: k };
          bestD = dist;
        }
      });
    }
    return best;
  }

  /**
   * The relief recipe's shape: drags its handles, adds path points on a
   * double-click, and paints painted shapes (Shift erases).
   * @param s The tool state.
   * @param p The ground under the mouse (world).
   * @param pressed The button went down this frame.
   * @param down The button is held.
   * @param dt Delta time.
   */
  private shapeTool(
    s: TerrainToolState,
    p: vec3 | undefined,
    pressed: boolean,
    down: boolean,
    dt: number,
  ): void {
    const shape = s.shape.shape();
    const terrain = s.terrain;
    if (!shape) {
      terrain.showBrush(null);
      return;
    }
    const space = gizmoSpace(terrain);
    const rel = (q: vec3): [number, number] => {
      const local = terrain.toLocal(q);
      const { area } = space;
      return [
        (local[0] - area.x0) / (area.x1 - area.x0),
        (local[2] - area.z0) / (area.z1 - area.z0),
      ];
    };
    const finish = () => {
      if (this.dragHandle !== null || this.shapeStroke) s.shape.done();
      this.dragHandle = null;
      this.shapeStroke = false;
    };

    if (shape.kind === "painted") {
      const radius = s.shape.brush().radius;
      terrain.showBrush(p ?? null, radius);
      if (down && p) {
        const [u, v] = rel(p);
        s.shape.paint(u, v, dt, !!Keybord.keyDown["shift"]);
        this.shapeStroke = true;
      } else if (!down) finish();
      return;
    }
    terrain.showBrush(null);
    if (!down) finish();
    if (this.dragHandle !== null) {
      if (p) {
        const [u, v] = rel(p);
        const change = dragHandle(shape, this.dragHandle, u, v, space.frame);
        if (Object.keys(change).length) s.shape.update(change);
      }
      return;
    }
    const mouse = Mouse.mousePosition;
    const point = vec3.create();
    const hit = handleAt(
      shapeHandles(shape, space.frame),
      (h) => this.overlay.project(groundPoint(terrain, space, h.u, h.v, point)),
      mouse,
      PICK,
    );
    this.hoverHandle = hit?.id ?? null;
    if (!pressed) return;
    const now = performance.now();
    const double =
      now - this.lastPress.at < 350 &&
      Math.hypot(mouse.x - this.lastPress.x, mouse.y - this.lastPress.y) < 6;
    this.lastPress = { at: now, x: mouse.x, y: mouse.y };
    if (hit) {
      this.dragHandle = hit.id;
      return;
    }
    if (double && p && shape.kind === "path") {
      const [u, v] = rel(p);
      s.shape.update({ points: insertPathPoint(shape.points, u, v) });
      s.shape.done();
    }
  }

  // ---- Drawing over the viewport ----

  /**
   * Determines which overlays need to be drawn based on the current tool state.
   * @param {TerrainToolState | null} s - The current terrain tool state.
   * @private
   */
  private drawOverlay(s: TerrainToolState | null): void {
    const caves =
      s?.tool === "cave" &&
      (s.cave.mode === "create" || s.cave.mode === "edit");
    const chunks = s?.tool === "chunks" && this.cells.length > 0;
    const mask = s?.tool === "mask";
    const shape = s?.tool === "shape" ? s.shape.shape() : null;
    if (!this.ramp && !caves && !chunks && !mask && !shape) {
      if (this.overlayUsed) {
        this.overlay.begin();
        this.overlayUsed = false;
      }
      return;
    }
    const ctx = this.overlay.begin();
    if (!ctx || !s) return;
    this.overlayUsed = true;
    const px = this.overlay.pixelScale;
    if (this.ramp)
      this.drawRamp(ctx, this.ramp.from, this.ramp.to, s.brush.radius, px);
    if (caves) this.drawDraft(ctx, s, px);
    if (chunks) this.drawCells(ctx, s, px);
    if (mask) drawMaskOverlay(ctx, this.overlay, s.terrain, s.mask.mask(), px);
    if (shape)
      drawShapeGizmo(
        ctx,
        this.overlay,
        s.terrain,
        shape,
        s.shape.map(),
        this.dragHandle ?? this.hoverHandle,
        px,
      );
  }

  /**
   * Draws the visual representation of a ramp in the viewport.
   * @param {CanvasRenderingContext2D} ctx - The 2D rendering context.
   * @param {vec3} a - The starting point of the ramp.
   * @param {vec3} b - The ending point of the ramp.
   * @param {number} half - The brush radius used for scaling the ramp width.
   * @param {number} px - The pixel scale factor.
   * @private
   */
  private drawRamp(
    ctx: CanvasRenderingContext2D,
    a: vec3,
    b: vec3,
    half: number,
    px: number,
  ): void {
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      len = Math.hypot(dx, dz);
    if (len < 1) return;
    const sx = (-dz / len) * half,
      sz = (dx / len) * half;
    const corners = [
      [a[0] + sx, a[1], a[2] + sz],
      [b[0] + sx, b[1], b[2] + sz],
      [b[0] - sx, b[1], b[2] - sz],
      [a[0] - sx, a[1], a[2] - sz],
    ].map((p) => this.overlay.project(p));
    if (corners.some((c) => !c)) return;
    ctx.beginPath();
    corners.forEach((c, k) =>
      k ? ctx.lineTo(c![0], c![1]) : ctx.moveTo(c![0], c![1]),
    );
    ctx.closePath();
    ctx.fillStyle = "rgba(45, 226, 255, 0.18)";
    ctx.fill();
    ctx.strokeStyle = "rgba(45, 226, 255, 0.9)";
    ctx.lineWidth = 1.5 * px;
    ctx.stroke();
  }

  /**
   * Draws the cave draft and existing cave nodes/links in the viewport.
   * @param {CanvasRenderingContext2D} ctx - The 2D rendering context.
   * @param {TerrainToolState} s - The current terrain tool state.
   * @param {number} px - The pixel scale factor.
   * @private
   */
  private drawDraft(
    ctx: CanvasRenderingContext2D,
    s: TerrainToolState,
    px: number,
  ): void {
    const d = s.cave.draft,
      terrain = s.terrain;
    const space = TerrainEditBehaviour.caveSpace(terrain);
    const v = Camera.mainCamera.viewMatrix;
    const right = [v[0], v[4], v[8]];
    const at = (p: [number, number, number], r: number) => {
      const c = this.overlay.project(p),
        e = this.overlay.project([
          p[0] + right[0] * r,
          p[1] + right[1] * r,
          p[2] + right[2] * r,
        ]);
      return c ? { c, r: e ? Math.hypot(e[0] - c[0], e[1] - c[1]) : 0 } : null;
    };
    // The other caves' nodes: where a link can go.
    ctx.fillStyle = "rgba(200, 200, 210, 0.75)";
    for (const cave of terrain.caves) {
      if (cave === d.editing) continue;
      for (const n of cave.nodes) {
        if (n.kind === "path") continue;
        const q = at(space.toWorld(n.x, n.y, n.z), n.r);
        if (q) {
          ctx.beginPath();
          ctx.arc(q.c[0], q.c[1], 5 * px, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    const pts = d.nodes.map((n) => at(caveNodeWorld(n, space), n.r));
    ctx.lineWidth = 2 * px;
    ctx.strokeStyle = "rgba(255, 170, 60, 0.9)";
    for (const [a, b] of d.edges) {
      const pa = pts[a],
        pb = pts[b];
      if (pa && pb) {
        ctx.beginPath();
        ctx.moveTo(pa.c[0], pa.c[1]);
        ctx.lineTo(pb.c[0], pb.c[1]);
        ctx.stroke();
      }
    }
    ctx.setLineDash([6 * px, 5 * px]);
    ctx.strokeStyle = "rgba(45, 226, 255, 0.95)";
    for (const l of d.links) {
      const pa = pts[l.to],
        n = l.cave.nodes[l.node];
      const pb = n && this.overlay.project(space.toWorld(n.x, n.y, n.z));
      if (pa && pb) {
        ctx.beginPath();
        ctx.moveTo(pa.c[0], pa.c[1]);
        ctx.lineTo(pb[0], pb[1]);
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);
    d.nodes.forEach((n, i) => {
      const q = pts[i];
      if (!q) return;
      const color = KIND_COLORS[n.kind];
      ctx.strokeStyle = color;
      ctx.fillStyle = color + "26";
      ctx.lineWidth = (i === d.selected ? 2.5 : 1.5) * px;
      ctx.beginPath();
      ctx.arc(q.c[0], q.c[1], Math.max(q.r, 6 * px), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = i === d.selected ? "#ffd23f" : color;
      ctx.beginPath();
      ctx.arc(q.c[0], q.c[1], (i === d.selected ? 7 : 5) * px, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // ---- Keeping terrains up to date in edit mode ----

  /**
   * Refreshes all terrain components (biomes, caves, textures, vegetation) across all terrains in the scene
   * when the editor is active, ensuring visual consistency during editing.
   * @private
   */
  private refreshTerrains(): void {
    const scene = this.editorService.scene;
    if (!scene || scene.isRunning) return;
    for (const e of scene.objects ?? []) {
      const terrain = e.getBehaviour(TerrainBehaviour);
      if (!terrain) continue;
      terrain.refreshBiomes();
      terrain.refreshCaves();
      syncTerrainLayerTextures(
        this.gl,
        terrain.material,
        this.editorService.resourceLoader,
        () => this.editorService.terrainHistoryChanged.emit(),
      );
      e.getBehaviour(TerrainVegetationBehaviour)?.refresh();
      e.getBehaviour(TerrainGrassBehaviour)?.refresh();
      e.getBehaviour(TerrainPebblesBehaviour)?.refresh();
      e.getBehaviour(TerrainOutcropsBehaviour)?.refresh();
    }
  }

  /**
   * Stops the current stroke operation and emits necessary change events.
   * @param {TerrainBehaviour | undefined} terrain - The terrain whose stroke should be ended.
   * @private
   */
  private stop(terrain?: TerrainBehaviour): void {
    if (!this.stroking) return;
    this.stroking = false;
    terrain?.endStroke();
    this.editorService.terrainHistoryChanged.emit();
    this.editorService.sceneEdited.emit();
  }

  /**
   * Cleans up event listeners and resources when the behaviour is destroyed.
   * @private
   */
  destroy(): void {
    (this.gl.canvas as HTMLCanvasElement).removeEventListener?.(
      "wheel",
      this.onWheel,
      { capture: true },
    );
    this.overlay.destroy();
  }
}
