import { vec3 } from 'gl-matrix';
import {
  addCaveNode, BrushSettings, Camera, CaveDraft, CaveDraftSpace, caveNodeWorld, caveToDraft, Keybord, linkCaveDraft, Mouse, PlantChannel, PlantPaintMode,
  SculptTool, StampShape, TerrainBehaviour, TerrainCave, TerrainGrassBehaviour, TerrainVegetationBehaviour,
} from 'omega-game-engine';
import { EditorService } from '@editor/services/editor.service';
import { Raycast } from './raycast';
import { TerrainOverlay } from './terrain-overlay';

export type TerrainTool = SculptTool | 'paint' | 'erase' | 'ramp' | 'terrace' | 'stamp' | 'erode' | 'cave' | 'plants';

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
    if (!s || !(e.ctrlKey || e.metaKey) || !e.deltaY) return;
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
    const origin = vec3.clone(camera.transform.worldPosition);
    // The cave tool aims at the ground a hole would have (to pick a cave there).
    const p = s.terrain.raycast(origin, dir, 5000, s.tool === 'cave');
    const down = !!Mouse.mouseButtonDown[0] && !Keybord.keyDown['alt'];
    const pressed = down && !this.wasDown;
    this.wasDown = down;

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
    else if (s.tool !== 'ramp' && s.tool !== 'stamp' && s.tool !== 'cave') s.terrain.sculptAt(s.tool, p, s.brush, dt, this.target);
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
    if (!this.ramp && !caves) {
      if (this.overlayUsed) { this.overlay.begin(); this.overlayUsed = false; }
      return;
    }
    const ctx = this.overlay.begin();
    if (!ctx || !s) return;
    this.overlayUsed = true;
    const px = this.overlay.pixelScale;
    if (this.ramp) this.drawRamp(ctx, this.ramp.from, this.ramp.to, s.brush.radius, px);
    if (caves) this.drawDraft(ctx, s, px);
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
      terrain.refreshCaves();
      e.getBehaviour(TerrainVegetationBehaviour)?.refresh();
      e.getBehaviour(TerrainGrassBehaviour)?.refresh();
    }
  }

  private stop(terrain?: TerrainBehaviour): void {
    if (!this.stroking) return;
    this.stroking = false;
    terrain?.endStroke();
    this.editorService.terrainHistoryChanged.emit();
  }

  destroy(): void {
    (this.gl.canvas as HTMLCanvasElement).removeEventListener?.('wheel', this.onWheel, { capture: true });
    this.overlay.destroy();
  }
}
