import { vec3 } from 'gl-matrix';
import {
  addCaveNode, BrushSettings, Camera, CaveDraft, CaveDraftSpace, caveNodeWorld, caveToDraft, Keybord, linkCaveDraft, Mouse, PlantChannel, PlantPaintMode,
  SculptTool, StampShape, TerrainBehaviour, TerrainCave, TerrainGrassBehaviour, TerrainVegetationBehaviour,
} from 'omega-game-engine';
import { TerrainOutcropsBehaviour, TerrainPebblesBehaviour } from 'omega-game-engine';
import { EditorService } from '@editor/services/editor.service';
import { Raycast } from './raycast';
import { TerrainOverlay } from './terrain-overlay';
import { syncTerrainLayerTextures } from '@editor/scene/terrain-layer-textures';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.behaviours.scene_editor.terrain_edit.behaviour');

export type TerrainTool = SculptTool | 'paint' | 'erase' | 'ramp' | 'terrace' | 'stamp' | 'erode' | 'cave' | 'plants' | 'chunks';

/** The chunk tool: the free cells around the terrain are drawn in the viewport, and a click adds one. */
export interface ChunkToolState {
  /** The cell the inspector's grid points at, shown in the viewport too. */
  hover: { cx: number; cz: number } | null;
  /** Adds a chunk there (the inspector's way: flat, or carrying on the relief). */
  add: (cx: number, cz: number) => void;
  /** While set, a click on a chunk gives it the inspector's chosen biome instead of adding chunks. */
  paintBiome: ((cx: number, cz: number) => void) | null;
}

/** A free cell beside the chunks: its corners in terrain space at the height of the ground beside it. */
export interface FreeCell { cx: number; cz: number; y: number; x0: number; z0: number; x1: number; z1: number }

/**
 * The cells a chunk can be added to, each at the mean height of the ground
 * along the edges it shares with chunks (so its outline sits on the terrain's rim).
 */
export function freeCells(terrain: TerrainBehaviour): FreeCell[] {
  const grid = terrain.grid, size = grid.settings.size;
  return grid.freeNeighbours().map(([cx, cz]) => {
    const x0 = cx * size, z0 = cz * size, x1 = x0 + size, z1 = z0 + size;
    let sum = 0, n = 0;
    const edge = (ax: number, az: number, bx: number, bz: number) => {
      for (let k = 0; k <= 8; k++) {
        const h = grid.heightAt(ax + (bx - ax) * k / 8, az + (bz - az) * k / 8);
        if (h !== undefined) { sum += h; n++; }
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

/** The free cell a terrain-space ray (origin, direction) meets first, at each cell's own height. */
export function freeCellOnRay(cells: FreeCell[], o: ArrayLike<number>, d: ArrayLike<number>): { cell: FreeCell; t: number } | null {
  let best: { cell: FreeCell; t: number } | null = null;
  if (Math.abs(d[1]) < 1e-6) return null;
  for (const c of cells) {
    const t = (c.y - o[1]) / d[1];
    if (t <= 0 || (best && t >= best.t)) continue;
    const x = o[0] + d[0] * t, z = o[2] + d[2] * t;
    if (x >= c.x0 && x <= c.x1 && z >= c.z0 && z <= c.z1) best = { cell: c, t };
  }
  return best;
}

/** The plant brush: trees or grass, painted in, out, or back to the layers. */
export interface PlantToolState {
  channel: PlantChannel;
  mode: PlantPaintMode;
}

/** What the cave tool does with a click: draw a cave node by node, edit one, dig a pit, or fill one. */
export type CaveMode = 'create' | 'edit' | 'pit' | 'fill';

/** The cave tool's state, owned by the terrain inspector and changed here by the mouse. */
export interface CaveToolState {
  mode: CaveMode;
  draft: CaveDraft;
  /** How deep a pit goes (m). */
  pitDepth: number;
  /** Called after the mouse changed the draft or the caves, so the panel follows. */
  changed: () => void;
}

/** What the terrain inspector has picked: the terrain, the tool and its settings. */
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
}

/** The brush sizes Ctrl + wheel goes between (m). */
export const BRUSH_SIZE_RANGE: [number, number] = [1, 80];

/** The brush size after `notches` of the wheel (up makes it bigger), about 12% a notch, in whole metres. */
export function wheelBrushSize(radius: number, notches: number): number {
  const next = radius * Math.pow(1.12, notches);
  const rounded = notches > 0 ? Math.max(Math.round(next), radius + 1) : Math.min(Math.round(next), radius - 1);
  return Math.min(Math.max(rounded, BRUSH_SIZE_RANGE[0]), BRUSH_SIZE_RANGE[1]);
}

/** The widest cave the tools dig (m): wider ones take long to make. */
export const MAX_CAVE_RADIUS = 20;
const KIND_COLORS: Record<string, string> = { entrance: '#3ee08f', tunnel: '#ffaa3c', chamber: '#c77dff' };
/** How near the mouse must be to a node's handle to pick it (renderer pixels). */
const PICK = 14;

/**
 * The terrain tools in the viewport: while one is on, the left button
 * sculpts, paints, draws a ramp, stamps, erodes or edits caves where the mouse
 * points (the right button still flies the camera), and the brush is drawn on
 * the ground. It claims the mouse so the picker and the gizmos leave it alone.
 *
 * It also keeps every terrain's caves and plants up to date while the scene is
 * edited (the scene does not update entities then).
 */
export class TerrainEditBehaviour {
  public mouseClaimed = false;
  private stroking = false;
  private target?: number;
  private last: TerrainBehaviour | null = null;
  private wasDown = false;
  private ramp: { from: vec3; to: vec3 } | null = null;
  private dragNode: number | null = null;
  private overlayUsed = false;
  /** Chunk tool: the free cells this frame, the one under the mouse, and how long a click on one keeps the mouse. */
  private cells: FreeCell[] = [];
  private hoverCell: FreeCell | null = null;
  private claimUntil = 0;
  private readonly overlay: TerrainOverlay;

  constructor(
    private gl: WebGL2RenderingContext,
    private editorService: EditorService,
  ) {
    this.overlay = new TerrainOverlay(gl);
    // Before the engine's own listeners on the canvas (capture runs first), so
    // Ctrl + wheel neither flies the camera nor zooms the page.
    (gl.canvas as HTMLCanvasElement).addEventListener?.('wheel', this.onWheel, { capture: true, passive: false });
  }

  /** Ctrl + wheel resizes the brush while a terrain tool is on. */
  private readonly onWheel = (e: WheelEvent): void => {
    const s = this.editorService.terrainTool.value;
    if (!s || s.tool === 'chunks' || !(e.ctrlKey || e.metaKey) || !e.deltaY) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const max = s.tool === 'cave' ? MAX_CAVE_RADIUS : BRUSH_SIZE_RANGE[1];
    s.brush.radius = Math.min(wheelBrushSize(s.brush.radius, e.deltaY < 0 ? 1 : -1), max);
    this.editorService.terrainHistoryChanged.emit();
  };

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
    const camera = Camera.mainCamera;
    const dir = Raycast.screenPointToRay(camera, { webgl: this.gl });
    const origin = Raycast.screenPointToRayOrigin(camera);
    // The cave tool aims at the ground a hole would have (to pick a cave there).
    const p = s.terrain.raycast(origin, dir, 5000, s.tool === 'cave');
    const down = !!Mouse.mouseButtonDown[0] && !Keybord.keyDown['alt'];
    const pressed = down && !this.wasDown;
    this.wasDown = down;

    if (s.tool === 'chunks') {
      this.chunkTool(s, origin, dir, p, pressed);
      this.drawOverlay(s);
      return;
    }
    this.cells = [];
    this.hoverCell = null;
    if (s.tool === 'cave') this.caveTool(s, p, pressed, down);
    else if (s.tool === 'ramp') this.rampTool(s, p, down);
    else if (s.tool === 'stamp') {
      s.terrain.showBrush(p ?? null, s.brush.radius);
      if (pressed && p) {
        s.terrain.stampAt(s.stampShape, p, s.brush.radius, s.brush.strength * 40);
        this.editorService.terrainHistoryChanged.emit();
      }
    } else this.brushTool(s, p, down, dt);
    this.drawOverlay(s);
  }

  /** Sculpting, painting, terraces, erosion and plants: strokes while the button is held. */
  private brushTool(s: TerrainToolState, p: vec3 | undefined, down: boolean, dt: number): void {
    s.terrain.showBrush(p ?? null, s.brush.radius);
    if (down && !this.stroking) {
      this.stroking = true;
      this.target = p?.[1];
      s.terrain.beginStroke(s.tool === 'paint' || s.tool === 'erase' ? 'splat' : s.tool === 'plants' ? 'plants' : 'heights');
    }
    if (!down) {
      this.stop(s.terrain);
      return;
    }
    if (!p) return;
    if (s.tool === 'paint') s.terrain.paintAt(s.layer, p, s.brush, dt);
    else if (s.tool === 'erase') s.terrain.paintAt(0, p, s.brush, dt, true);
    else if (s.tool === 'plants') s.terrain.paintPlantsAt(s.plants.channel, p, s.brush, dt, s.plants.mode);
    else if (s.tool === 'terrace') s.terrain.terraceAt(p, s.brush, dt, s.step);
    else if (s.tool === 'erode') s.terrain.erodeAt(p, s.brush, dt);
    else if (s.tool !== 'ramp' && s.tool !== 'stamp' && s.tool !== 'cave' && s.tool !== 'chunks') s.terrain.sculptAt(s.tool, p, s.brush, dt, this.target);
  }

  /** A ramp from where the button goes down to where it comes up, each at its height. */
  private rampTool(s: TerrainToolState, p: vec3 | undefined, down: boolean): void {
    s.terrain.showBrush(p ?? null, s.brush.radius);
    if (down) {
      if (!this.ramp && p) this.ramp = { from: vec3.clone(p), to: vec3.clone(p) };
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
   * The free cells around the terrain, under the mouse or not. A click on one
   * adds a chunk there; elsewhere the mouse is left to the picker and gizmos.
   */
  private chunkTool(s: TerrainToolState, origin: vec3, dir: vec3, ground: vec3 | undefined, pressed: boolean): void {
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
    const o = terrain.toLocal(origin), far = terrain.toLocal(vec3.scaleAndAdd(vec3.create(), origin, dir, 1));
    const d = vec3.subtract(vec3.create(), far, o);
    const hit = freeCellOnRay(this.cells, o, d);
    // The ground in front of the cell hides it.
    const groundT = ground ? vec3.distance(terrain.toLocal(ground), o) / Math.max(vec3.length(d), 1e-9) : Infinity;
    this.hoverCell = hit && hit.t < groundT ? hit.cell : null;
    if (pressed && this.hoverCell) {
      s.chunks.add(this.hoverCell.cx, this.hoverCell.cz);
      // The picker keeps the press a while: it must not take it as a click on nothing.
      this.claimUntil = performance.now() + 700;
      this.editorService.terrainHistoryChanged.emit();
    }
    this.mouseClaimed = !!this.hoverCell || performance.now() < this.claimUntil;
  }

  private drawCells(ctx: CanvasRenderingContext2D, s: TerrainToolState, px: number): void {
    const m = s.terrain.transform.modelMatrix;
    const world = (x: number, y: number, z: number) => this.overlay.project(vec3.transformMat4(vec3.create(), vec3.fromValues(x, y, z), m));
    const pointed = s.chunks.hover;
    for (const c of this.cells) {
      const hot = c === this.hoverCell || (pointed?.cx === c.cx && pointed?.cz === c.cz);
      // The outline along its edges, a few points a side, so it follows the camera's perspective.
      const pts: [number, number][] = [];
      const corners = [[c.x0, c.z0], [c.x1, c.z0], [c.x1, c.z1], [c.x0, c.z1]];
      let behind = false;
      for (let k = 0; k < 4 && !behind; k++) {
        const [ax, az] = corners[k], [bx, bz] = corners[(k + 1) % 4];
        for (let i = 0; i < 6; i++) {
          const q = world(ax + (bx - ax) * i / 6, c.y, az + (bz - az) * i / 6);
          if (!q) { behind = true; break; }
          pts.push(q);
        }
      }
      if (behind) continue;
      ctx.beginPath();
      pts.forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
      ctx.closePath();
      ctx.fillStyle = hot ? 'rgba(90, 160, 255, 0.28)' : 'rgba(90, 160, 255, 0.07)';
      ctx.fill();
      ctx.setLineDash(hot ? [] : [8 * px, 6 * px]);
      ctx.lineWidth = (hot ? 2.5 : 1.5) * px;
      ctx.strokeStyle = hot ? 'rgba(140, 195, 255, 1)' : 'rgba(140, 195, 255, 0.7)';
      ctx.stroke();
      ctx.setLineDash([]);
      const mid = world((c.x0 + c.x1) / 2, c.y, (c.z0 + c.z1) / 2);
      if (!mid) continue;
      const r = (hot ? 16 : 11) * px;
      ctx.fillStyle = hot ? 'rgba(90, 160, 255, 0.95)' : 'rgba(30, 40, 60, 0.7)';
      ctx.beginPath(); ctx.arc(mid[0], mid[1], r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.lineWidth = 2 * px;
      ctx.beginPath();
      ctx.moveTo(mid[0] - r * 0.5, mid[1]); ctx.lineTo(mid[0] + r * 0.5, mid[1]);
      ctx.moveTo(mid[0], mid[1] - r * 0.5); ctx.lineTo(mid[0], mid[1] + r * 0.5);
      ctx.stroke();
      if (hot) {
        ctx.font = `${12 * px}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.fillText(tr('label.add_chunk', { cx: c.cx, cz: c.cz }), mid[0], mid[1] + r + 14 * px);
      }
    }
  }

  // ---- Caves ----

  /** The draft's space for a terrain: the ground (through holes), and world ↔ terrain. */
  static caveSpace(terrain: TerrainBehaviour): CaveDraftSpace {
    return {
      ground: (x, z) => terrain.heightAt(x, z, true) ?? 0,
      toLocal: (x, y, z) => { const l = terrain.toLocal(vec3.fromValues(x, y, z)); return [l[0], l[1], l[2]]; },
      toWorld: (x, y, z) => { const w = vec3.transformMat4(vec3.create(), vec3.fromValues(x, y, z), terrain.transform.modelMatrix); return [w[0], w[1], w[2]]; },
    };
  }

  private caveTool(s: TerrainToolState, p: vec3 | undefined, pressed: boolean, down: boolean): void {
    const c = s.cave;
    const terrain = s.terrain;
    const drawing = c.mode === 'create' || c.mode === 'edit';
    terrain.showBrush(!drawing && p ? p : null, Math.min(s.brush.radius, MAX_CAVE_RADIUS));
    if (!down) this.dragNode = null;
    if (this.dragNode !== null) {
      const n = c.draft.nodes[this.dragNode];
      if (n && p) { n.x = p[0]; n.z = p[2]; }
      return;
    }
    if (!pressed) return;
    const space = TerrainEditBehaviour.caveSpace(terrain);
    const mouse = Mouse.mousePosition;
    if (drawing) {
      const hit = this.draftNodeAt(c.draft, space, mouse);
      if (hit >= 0) { c.draft.selected = hit; this.dragNode = hit; c.changed(); return; }
      if (c.draft.nodes.length) {
        const other = this.otherNodeAt(terrain, c.draft, space, mouse);
        if (other) { linkCaveDraft(c.draft, other.cave, other.node); c.changed(); return; }
      }
    }
    if (!p) return;
    if (c.mode === 'pit') {
      terrain.addPit(p, Math.min(s.brush.radius, MAX_CAVE_RADIUS), c.pitDepth, c.draft.rough, Math.floor(Math.random() * 1e6));
      this.editorService.terrainHistoryChanged.emit();
    } else if (c.mode === 'fill') {
      const cave = terrain.caveAt(p[0], p[2]);
      if (cave) { terrain.removeCave(cave); this.editorService.terrainHistoryChanged.emit(); }
    } else if (c.mode === 'edit' && !c.draft.editing) {
      const cave = terrain.caveAt(p[0], p[2]);
      if (cave) c.draft = caveToDraft(cave, space);
    } else addCaveNode(c.draft, p[0], p[2]);
    c.changed();
  }

  private draftNodeAt(d: CaveDraft, space: CaveDraftSpace, m: { x: number; y: number }): number {
    let best = -1, bestD = PICK;
    d.nodes.forEach((n, i) => {
      const s = this.overlay.project(caveNodeWorld(n, space));
      const dist = s ? Math.hypot(s[0] - m.x, s[1] - m.y) : Infinity;
      if (dist < bestD) { best = i; bestD = dist; }
    });
    return best;
  }

  private otherNodeAt(terrain: TerrainBehaviour, d: CaveDraft, space: CaveDraftSpace, m: { x: number; y: number }): { cave: TerrainCave; node: number } | undefined {
    let best: { cave: TerrainCave; node: number } | undefined, bestD = PICK;
    for (const cave of terrain.caves) {
      if (cave === d.editing) continue;
      cave.nodes.forEach((n, k) => {
        if (n.kind === 'path') return;
        const s = this.overlay.project(space.toWorld(n.x, n.y, n.z));
        const dist = s ? Math.hypot(s[0] - m.x, s[1] - m.y) : Infinity;
        if (dist < bestD) { best = { cave, node: k }; bestD = dist; }
      });
    }
    return best;
  }

  // ---- Drawing over the viewport ----

  private drawOverlay(s: TerrainToolState | null): void {
    const caves = s?.tool === 'cave' && (s.cave.mode === 'create' || s.cave.mode === 'edit');
    const chunks = s?.tool === 'chunks' && this.cells.length > 0;
    if (!this.ramp && !caves && !chunks) {
      if (this.overlayUsed) { this.overlay.begin(); this.overlayUsed = false; }
      return;
    }
    const ctx = this.overlay.begin();
    if (!ctx || !s) return;
    this.overlayUsed = true;
    const px = this.overlay.pixelScale;
    if (this.ramp) this.drawRamp(ctx, this.ramp.from, this.ramp.to, s.brush.radius, px);
    if (caves) this.drawDraft(ctx, s, px);
    if (chunks) this.drawCells(ctx, s, px);
  }

  private drawRamp(ctx: CanvasRenderingContext2D, a: vec3, b: vec3, half: number, px: number): void {
    const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz);
    if (len < 1) return;
    const sx = -dz / len * half, sz = dx / len * half;
    const corners = [[a[0] + sx, a[1], a[2] + sz], [b[0] + sx, b[1], b[2] + sz], [b[0] - sx, b[1], b[2] - sz], [a[0] - sx, a[1], a[2] - sz]].map((p) => this.overlay.project(p));
    if (corners.some((c) => !c)) return;
    ctx.beginPath();
    corners.forEach((c, k) => (k ? ctx.lineTo(c![0], c![1]) : ctx.moveTo(c![0], c![1])));
    ctx.closePath();
    ctx.fillStyle = 'rgba(45, 226, 255, 0.18)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(45, 226, 255, 0.9)';
    ctx.lineWidth = 1.5 * px;
    ctx.stroke();
  }

  private drawDraft(ctx: CanvasRenderingContext2D, s: TerrainToolState, px: number): void {
    const d = s.cave.draft, terrain = s.terrain;
    const space = TerrainEditBehaviour.caveSpace(terrain);
    const v = Camera.mainCamera.viewMatrix;
    const right = [v[0], v[4], v[8]];
    const at = (p: [number, number, number], r: number) => {
      const c = this.overlay.project(p), e = this.overlay.project([p[0] + right[0] * r, p[1] + right[1] * r, p[2] + right[2] * r]);
      return c ? { c, r: e ? Math.hypot(e[0] - c[0], e[1] - c[1]) : 0 } : null;
    };
    // The other caves' nodes: where a link can go.
    ctx.fillStyle = 'rgba(200, 200, 210, 0.75)';
    for (const cave of terrain.caves) {
      if (cave === d.editing) continue;
      for (const n of cave.nodes) {
        if (n.kind === 'path') continue;
        const q = at(space.toWorld(n.x, n.y, n.z), n.r);
        if (q) { ctx.beginPath(); ctx.arc(q.c[0], q.c[1], 5 * px, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    const pts = d.nodes.map((n) => at(caveNodeWorld(n, space), n.r));
    ctx.lineWidth = 2 * px;
    ctx.strokeStyle = 'rgba(255, 170, 60, 0.9)';
    for (const [a, b] of d.edges) {
      const pa = pts[a], pb = pts[b];
      if (pa && pb) { ctx.beginPath(); ctx.moveTo(pa.c[0], pa.c[1]); ctx.lineTo(pb.c[0], pb.c[1]); ctx.stroke(); }
    }
    ctx.setLineDash([6 * px, 5 * px]);
    ctx.strokeStyle = 'rgba(45, 226, 255, 0.95)';
    for (const l of d.links) {
      const pa = pts[l.to], n = l.cave.nodes[l.node];
      const pb = n && this.overlay.project(space.toWorld(n.x, n.y, n.z));
      if (pa && pb) { ctx.beginPath(); ctx.moveTo(pa.c[0], pa.c[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke(); }
    }
    ctx.setLineDash([]);
    d.nodes.forEach((n, i) => {
      const q = pts[i];
      if (!q) return;
      const color = KIND_COLORS[n.kind];
      ctx.strokeStyle = color;
      ctx.fillStyle = color + '26';
      ctx.lineWidth = (i === d.selected ? 2.5 : 1.5) * px;
      ctx.beginPath(); ctx.arc(q.c[0], q.c[1], Math.max(q.r, 6 * px), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = i === d.selected ? '#ffd23f' : color;
      ctx.beginPath(); ctx.arc(q.c[0], q.c[1], (i === d.selected ? 7 : 5) * px, 0, Math.PI * 2); ctx.fill();
    });
  }

  // ---- Keeping terrains up to date in edit mode ----

  /** Caves, trees and grass of every terrain follow their changes while the scene is edited. */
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

  private stop(terrain?: TerrainBehaviour): void {
    if (!this.stroking) return;
    this.stroking = false;
    terrain?.endStroke();
    this.editorService.terrainHistoryChanged.emit();
    this.editorService.sceneEdited.emit();
  }

  destroy(): void {
    (this.gl.canvas as HTMLCanvasElement).removeEventListener?.('wheel', this.onWheel, { capture: true });
    this.overlay.destroy();
  }
}
