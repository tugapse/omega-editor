import { mat4, vec3 } from 'gl-matrix';
import { Camera, CameraType, CanvasViewport, EntityBehaviour, GizmoHelper, GizmoRenderer, Scene, SceneEntity } from 'omega-game-engine';
import { GizmoPickMesh, GizmoRange } from './gizmo-pick-mesh';
import { TerrainOverlay } from '@editor/terrain/tools/terrain-overlay';

/** How wide lines are, in the page's pixels. */
const LINE_WIDTH = 1.5;

/** What a click may hit: the triangles of an entity's gizmos, in the world. */
export interface PickableGizmo { entity: SceneEntity; corners: Float32Array }

type GizmoHook = 'onDrawGizmos' | 'onDrawGizmosSelected';

/** What the project's behaviours draw in the Scene view: `onDrawGizmos`, and `onDrawGizmosSelected` for what is selected. */
export class ScriptGizmos {
  private readonly gizmos = new GizmoHelper();
  private readonly renderer: GizmoRenderer;
  private readonly labels: TerrainOverlay;
  private readonly viewProjection = mat4.create();
  /** Those that threw: they draw no more, until the scripts are compiled again and make new ones. */
  private readonly failed = new WeakSet<EntityBehaviour>();
  /** What each entity drew in `onDrawGizmos`. */
  private drawn: { entity: SceneEntity; range: GizmoRange }[] = [];
  private labelsShown = false;
  private toldOverflow = false;

  constructor(gl: WebGL2RenderingContext) {
    this.renderer = new GizmoRenderer(gl);
    this.labels = new TerrainOverlay(gl);
  }

  /** Draws this frame's, over the scene and while its depth is still there. */
  draw(scene: Scene | null | undefined, selected: SceneEntity | null): void {
    const camera = Camera.mainCamera;
    if (!scene || !camera) return this.clear();
    const gizmos = this.collect(scene, selected);
    this.renderer.draw(gizmos.buffer, {
      viewProjection: mat4.multiply(this.viewProjection, camera.projectionMatrix, camera.viewMatrix),
      width: CanvasViewport.rendererWidth,
      height: CanvasViewport.rendererHeight,
      lineWidth: LINE_WIDTH * this.labels.pixelScale,
    });
    this.drawLabels();
  }

  /** What the behaviours of the scene draw now. */
  collect(scene: Scene, selected: SceneEntity | null): GizmoHelper {
    this.gizmos.clear();
    this.drawn = [];
    for (const entity of scene.objects) {
      if (!ScriptGizmos.isShown(entity)) continue;
      const inSelection = !!selected && ScriptGizmos.isInside(entity, selected);
      for (const behaviour of entity.behaviours) {
        if (!behaviour.active) continue;
        this.drawn.push({ entity, range: this.rangeOf(() => this.run(behaviour, 'onDrawGizmos')) });
        if (inSelection) this.run(behaviour, 'onDrawGizmosSelected');
      }
    }
    if (this.gizmos.buffer.overflowed && !this.toldOverflow) {
      this.toldOverflow = true;
      console.warn('The scripts draw too many gizmos: some are not shown.');
    }
    return this.gizmos;
  }

  /**
   * What a click selects an entity by: what it draws in `onDrawGizmos`. What is drawn only
   * for the selection is left out, not to stand between the mouse and the scene.
   */
  pickable(): PickableGizmo[] {
    const camera = Camera.mainCamera, { buffer } = this.gizmos;
    if (!camera) return [];
    const { viewMatrix: v, projectionMatrix } = camera;
    const view = {
      viewProjection: mat4.multiply(mat4.create(), projectionMatrix, v),
      eye: camera.cameraType === CameraType.ORTHOGRAPHIC ? null : camera.transform.worldPosition,
      forward: vec3.fromValues(-v[2], -v[6], -v[10]),
      height: CanvasViewport.rendererHeight,
      scale: Math.abs(projectionMatrix[5]),
    };
    return this.drawn.map(({ entity, range }) => ({ entity, corners: GizmoPickMesh.of(buffer, range, view) })).filter(({ corners }) => corners.length);
  }

  /** Nothing is drawn: there is nothing to click on, and the texts go. */
  clear(): void {
    this.drawn = [];
    this.clearLabels();
  }

  /** Takes the texts off the page: the lines go with the next frame. */
  private clearLabels(): void {
    if (this.labelsShown) this.labels.begin();
    this.labelsShown = false;
  }

  destroy(): void {
    this.labels.destroy();
    this.renderer.dispose();
  }

  /** The rows that something adds. */
  private rangeOf(draw: () => void): GizmoRange {
    const { lines, vertices } = this.gizmos.buffer, line = lines.count, vertex = vertices.count;
    draw();
    return { lines: [line, lines.count], vertices: [vertex, vertices.count] };
  }

  private run(behaviour: EntityBehaviour, hook: GizmoHook): void {
    if (behaviour[hook] === EntityBehaviour.prototype[hook] || this.failed.has(behaviour)) return;
    this.gizmos.reset();
    try {
      behaviour[hook](this.gizmos);
    } catch (error) {
      this.failed.add(behaviour);
      console.error(`${behaviour.className} on "${behaviour.parent?.name}" failed in ${hook}, and draws no more gizmos until the scripts are compiled again:`, error);
    }
  }

  private drawLabels(): void {
    const { labels } = this.gizmos;
    if (!labels.length) return this.clearLabels();
    const ctx = this.labels.begin();
    if (!ctx) return;
    this.labelsShown = true;
    const scale = this.labels.pixelScale;
    ctx.font = `600 ${12 * scale}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3 * scale;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
    for (const { position, text, color } of labels) {
      const at = this.labels.project(position);
      if (!at) continue;
      const [r, g, b] = [color.r, color.g, color.b].map((n) => Math.round(Math.min(Math.max(n, 0), 1) * 255));
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${color.a})`;
      ctx.strokeText(text, at[0], at[1]);
      ctx.fillText(text, at[0], at[1]);
    }
  }

  /** Whether an entity and all it is inside of are active and shown. */
  private static isShown(entity: SceneEntity): boolean {
    for (let e: SceneEntity | null | undefined = entity; e; e = e.transform.parent?.parentEntity) if (!e.active || !e.show) return false;
    return true;
  }

  private static isInside(entity: SceneEntity, other: SceneEntity): boolean {
    for (let e: SceneEntity | null | undefined = entity; e; e = e.transform.parent?.parentEntity) if (e === other) return true;
    return false;
  }
}
