import { vec3 } from "gl-matrix";
import {
  Camera,
  CameraType,
  CanvasViewport,
  DirectionalLight,
  Light,
  Mouse,
  PointLight,
  Scene,
  SceneEntity,
  SpotLight,
} from "omega-game-engine";
import { TerrainOverlay } from "@editor/terrain/tools/terrain-overlay";
import { AudioIcons } from "./audio-icons";
import { ParticleIcons } from "./particle-icons";
import { ProbeIcons } from "./probe-icons";
import { VolumeIcons } from "./volume-icons";

/** An icon on screen this frame (renderer pixels). */
export interface PlacedIcon {
  entity: SceneEntity;
  x: number;
  y: number;
}

/** How near (renderer pixels) a click must be to an icon's centre to pick it. */
export const ICON_HIT_RADIUS = 16;
const ICON_RADIUS = 13;
/** The glyphs are drawn for an 11 px icon and scaled up. */
const GLYPH_SCALE = 1.2;
const SELECTED = "rgba(78, 161, 255, 1)";
const LINE = "rgba(255, 230, 140, 0.85)";
const REACH = "rgba(143, 211, 255, 0.9)";
const REACH_FAINT = "rgba(143, 211, 255, 0.4)";
const FRUSTUM = "rgba(230, 230, 230, 0.85)";

/**
 * Icons for the scene's lights, cameras, reflection probes, post-process volumes, particle systems and sounds, drawn over the Scene view
 * (they have no mesh to see or click). The selected one also shows its reach: a
 * camera's frustum, a light's direction, cone or range, a sound's distances. `entityAt` tells the
 * picker which icon a click landed on.
 */
export class SceneIcons {
  private readonly overlay: TerrainOverlay;
  private icons: PlacedIcon[] = [];
  private shown = false;
  selected: SceneEntity | null = null;

  /**
   * Creates an instance of SceneIcons.
   * @param gl The WebGL2RenderingContext used by the overlay.
   */
  constructor(gl: WebGL2RenderingContext) {
    this.overlay = new TerrainOverlay(gl);
  }

  /**
   * Gets the SceneEntity icon at a specific screen coordinate.
   * @param x The x-coordinate in viewport pixels.
   * @param y The y-coordinate in viewport pixels.
   * @returns The SceneEntity icon found at (x, y), or null.
   */
  entityAt(x: number, y: number): SceneEntity | null {
    return this.shown ? SceneIcons.at(this.icons, x, y) : null;
  }

  /**
   * Draws this frame's icons. If the scene is null, it clears them.
   * @param scene The current Scene object, which may be null or undefined.
   */
  update(scene: Scene | null | undefined): void {
    this.icons = [];
    const entities = scene?.objects.filter(SceneIcons.has) ?? [];
    if (!entities.length) {
      if (this.shown) this.overlay.begin();
      this.shown = false;
      return;
    }
    const ctx = this.overlay.begin();
    if (!ctx) return;
    this.shown = true;
    const eye = Camera.mainCamera?.transform.worldPosition;
    const hover = SceneIcons.at(
      this.placeAll(entities),
      Mouse.mousePosition.x,
      Mouse.mousePosition.y,
    );

    if (this.selected && entities.includes(this.selected))
      this.drawReach(ctx, this.selected, eye);

    // Far ones first, so near icons sit on top.
    const placed = [...this.icons].sort(
      (a, b) => SceneIcons.distance(b.entity, eye) - SceneIcons.distance(a.entity, eye),
    );
    for (const icon of placed) {
      const isSelected = icon.entity === this.selected;
      this.drawIcon(ctx, icon, isSelected, icon.entity === hover);
    }
  }

  /**
   * Clears all icons and hides the overlay if it was visible.
   */
  clear(): void {
    this.icons = [];
    if (this.shown) this.overlay.begin();
    this.shown = false;
  }

  /**
   * Destroys the underlying terrain overlay resources.
   */
  destroy(): void {
    this.overlay.destroy();
  }

  /**
   * Projects all scene entities that have icons into screen space coordinates.
   * @param entities The array of SceneEntities to process.
   * @returns The array of PlacedIcon objects in screen space.
   */
  private placeAll(entities: SceneEntity[]): PlacedIcon[] {
    for (const entity of entities) {
      const s = this.overlay.project(entity.transform.worldPosition);
      if (!s || s[0] < -ICON_RADIUS || s[1] < -ICON_RADIUS) continue;
      if (
        s[0] > CanvasViewport.rendererWidth + ICON_RADIUS ||
        s[1] > CanvasViewport.rendererHeight + ICON_RADIUS
      )
        continue;
      this.icons.push({ entity, x: s[0], y: s[1] });
    }
    return this.icons;
  }

  /**
   * Draws a single icon onto the canvas context.
   * @param ctx The 2D rendering context.
   * @param icon The icon data containing entity and screen coordinates.
   * @param selected True if this icon is currently selected.
   * @param hover True if the mouse is currently hovering over this icon.
   */
  private drawIcon(
    ctx: CanvasRenderingContext2D,
    icon: PlacedIcon,
    selected: boolean,
    hover: boolean,
  ): void {
    const { x, y, entity } = icon;
    const px = this.overlay.pixelScale;
    const r = ICON_RADIUS * (hover ? 1.15 : 1);
    ctx.save();
    ctx.globalAlpha = entity.active ? 1 : 0.45;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(20, 22, 30, 0.78)";
    ctx.fill();
    ctx.lineWidth = (selected ? 2.5 : 1.25) * px;
    ctx.strokeStyle = selected
      ? SELECTED
      : hover
        ? "rgba(255,255,255,0.95)"
        : "rgba(255,255,255,0.55)";
    ctx.stroke();

    ctx.translate(x, y);
    ctx.scale(GLYPH_SCALE, GLYPH_SCALE);
    if (entity instanceof Camera) SceneIcons.cameraGlyph(ctx, 0, 0, entity.isMain);
    else if (entity instanceof Light) SceneIcons.lightGlyph(ctx, 0, 0, entity);
    else if (AudioIcons.has(entity)) AudioIcons.drawGlyph(ctx, entity);
    else if (ProbeIcons.has(entity)) ProbeIcons.drawGlyph(ctx);
    else if (VolumeIcons.has(entity)) VolumeIcons.drawGlyph(ctx);
    else ParticleIcons.drawGlyph(ctx);
    ctx.restore();
  }

  /**
   * Draws the visual representation of what the selected light or camera reaches.
   * @param ctx The 2D rendering context.
   * @param entity The selected SceneEntity (Light or Camera).
   * @param eye The world position of the main camera's eye.
   */
  private drawReach(
    ctx: CanvasRenderingContext2D,
    entity: SceneEntity,
    eye: vec3 | undefined,
  ): void {
    const px = this.overlay.pixelScale;
    const p = entity.transform.worldPosition;
    ctx.save();
    ctx.lineWidth = 1.25 * px;
    if (entity instanceof Camera) {
      const w = CanvasViewport.rendererWidth,
        h = CanvasViewport.rendererHeight;
      const aspect = entity.targetTexture
        ? entity.targetWidth / Math.max(entity.targetHeight, 1)
        : w / Math.max(h, 1);
      const far = Math.min(entity.farPlane, 12);
      const corners = SceneIcons.frustumCorners(entity, aspect, far);
      ctx.strokeStyle = FRUSTUM;
      for (const c of corners) this.line(ctx, p, c);
      for (let i = 0; i < 4; i++)
        this.line(ctx, corners[i], corners[(i + 1) % 4]);
      // The top edge is marked, so it is clear which way is up.
      const top = vec3.lerp(vec3.create(), corners[0], corners[1], 0.5);
      const up = vec3.scaleAndAdd(
        vec3.create(),
        top,
        entity.transform.up,
        far * 0.08,
      );
      this.line(ctx, corners[0], up);
      this.line(ctx, up, corners[1]);
    } else if (entity instanceof DirectionalLight) {
      // Parallel rays, as long on screen whatever the distance.
      const len = Math.max(SceneIcons.distance(entity, eye) * 0.18, 0.5);
      const d = entity.direction;
      const r = entity.transform.right,
        u = entity.transform.up;
      ctx.strokeStyle = LINE;
      for (const [a, b] of [
        [0, 0],
        [0.12, 0],
        [-0.12, 0],
        [0, 0.12],
        [0, -0.12],
      ]) {
        const from = vec3.scaleAndAdd(
          vec3.create(),
          vec3.scaleAndAdd(vec3.create(), p, r, a * len),
          u,
          b * len,
        );
        this.line(ctx, from, vec3.scaleAndAdd(vec3.create(), from, d, len));
      }
    } else if (entity instanceof SpotLight) {
      const d = entity.transform.forward;
      const range = entity.range;
      const radius =
        Math.tan((entity.coneAngles.outer * Math.PI) / 180) * range;
      const end = vec3.scaleAndAdd(vec3.create(), p, d, range);
      const r = entity.transform.right,
        u = entity.transform.up;
      ctx.strokeStyle = LINE;
      const ring: vec3[] = [];
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        ring.push(
          vec3.scaleAndAdd(
            vec3.create(),
            vec3.scaleAndAdd(vec3.create(), end, r, Math.cos(a) * radius),
            u,
            Math.sin(a) * radius,
          ),
        );
      }
      this.polyline(ctx, ring);
      for (let i = 0; i < 32; i += 8) this.line(ctx, p, ring[i]);
    } else if (entity instanceof PointLight) {
      ctx.strokeStyle = LINE;
      for (const axes of [
        [0, 1],
        [0, 2],
        [1, 2],
      ] as const) {
        const ring: vec3[] = [];
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2;
          const q = vec3.clone(p);
          q[axes[0]] += Math.cos(a) * entity.range;
          q[axes[1]] += Math.sin(a) * entity.range;
          ring.push(q);
        }
        this.polyline(ctx, ring);
      }
    }
    for (const { points, faint } of [...AudioIcons.reach(entity), ...ProbeIcons.reach(entity), ...VolumeIcons.reach(entity), ...ParticleIcons.reach(entity)]) {
      ctx.strokeStyle = faint ? REACH_FAINT : REACH;
      this.polyline(ctx, points);
    }
    ctx.restore();
  }

  /**
   * Draws a line segment between two world points, projecting them to screen space.
   * @param ctx The 2D rendering context.
   * @param a The first world point (array-like).
   * @param b The second world point (array-like).
   */
  private line(
    ctx: CanvasRenderingContext2D,
    a: ArrayLike<number>,
    b: ArrayLike<number>,
  ): void {
    this.polyline(ctx, [a, b]);
  }

  /**
   * Draws a polyline in world space, clipping segments that are behind the camera.
   * @param ctx The 2D rendering context.
   * @param points An array of world points (array-like).
   */
  private polyline(
    ctx: CanvasRenderingContext2D,
    points: ArrayLike<number>[],
  ): void {
    ctx.beginPath();
    let started = false;
    for (const p of points) {
      const s = this.overlay.project(p);
      if (!s) {
        started = false;
        continue;
      }
      if (started) ctx.lineTo(s[0], s[1]);
      else {
        ctx.moveTo(s[0], s[1]);
        started = true;
      }
    }
    ctx.stroke();
  }

  /**
   * The icon under (x, y): the nearest within `radius`, else null.
   * @param icons The array of placed icons.
   * @param x The x-coordinate in screen space.
   * @param y The y-coordinate in screen space.
   * @param radius The maximum search radius.
   * @returns The SceneEntity corresponding to the nearest icon, or null.
   */
  static at(
    icons: readonly PlacedIcon[],
    x: number,
    y: number,
    radius = ICON_HIT_RADIUS,
  ): SceneEntity | null {
    let best: SceneEntity | null = null;
    let bestD = radius * radius;
    for (const icon of icons) {
      const d = (icon.x - x) ** 2 + (icon.y - y) ** 2;
      if (d <= bestD) {
        bestD = d;
        best = icon.entity;
      }
    }
    return best;
  }

  /**
   * Whether an entity gets an icon in the Scene view: lights, cameras, reflection probes, post-process volumes, particle systems, and what makes or hears sound.
   * @param entity The SceneEntity to check.
   * @returns True if the entity has an icon, false otherwise.
   */
  static has(entity: SceneEntity): boolean {
    return entity instanceof Light || entity instanceof Camera || AudioIcons.has(entity) || ProbeIcons.has(entity) || VolumeIcons.has(entity) || ParticleIcons.has(entity);
  }

  /**
   * The four corners of a camera's view at `distance` in front of it (world),
   * in order top-left, top-right, bottom-right, bottom-left.
   * @param camera The Camera object.
   * @param aspect The aspect ratio of the camera view.
   * @param distance The distance along the camera's forward vector.
   * @returns An array of four vec3 representing the corner points in world space.
   */
  static frustumCorners(
    camera: Camera,
    aspect: number,
    distance: number,
  ): vec3[] {
    const halfH =
      camera.cameraType === CameraType.ORTHOGRAPHIC
        ? camera.orthoSize
        : Math.tan((camera.fieldOfView * Math.PI) / 360) * distance;
    const halfW = halfH * aspect;
    const local: [number, number][] = [
      [-halfW, halfH],
      [halfW, halfH],
      [halfW, -halfH],
      [-halfW, -halfH],
    ];
    // The camera looks along its transform's forward; the corners follow its right and up.
    const pos = camera.transform.worldPosition;
    const f = camera.transform.forward,
      r = camera.transform.right,
      u = camera.transform.up;
    return local.map(([x, y]) =>
      vec3.fromValues(
        pos[0] + f[0] * distance + r[0] * x + u[0] * y,
        pos[1] + f[1] * distance + r[1] * x + u[1] * y,
        pos[2] + f[2] * distance + r[2] * x + u[2] * y,
      ),
    );
  }

  /**
   * Determines the color string representation of a light based on its color property.
   * @param light The Light object.
   * @returns A CSS color string (e.g., 'rgb(r, g, b)').
   */
  static lightColor(light: Light): string {
    const c = light.color;
    if (!c) return "#ffe68c";
    const ch = [c.r, c.g, c.b].map((v) => Math.max(0, v ?? 0));
    const max = Math.max(...ch);
    if (max <= 1e-6) return "rgb(255, 255, 255)";
    const [r, g, b] = ch.map((v) => Math.round((v / max) * 255));
    return `rgb(${r}, ${g}, ${b})`;
  }

  /**
   * Calculates the distance between a SceneEntity's world position and a given eye position.
   * @param entity The entity whose position is to be measured.
   * @param eye The eye position (world coordinates).
   * @returns The distance between the two points.
   */
  private static distance(entity: SceneEntity, eye: vec3 | undefined): number {
    return eye ? vec3.distance(entity.transform.worldPosition, eye) : 0;
  }

  /**
   * Draws the glyph icon for a Camera.
   * @param ctx The 2D rendering context.
   * @param x The center x-coordinate for drawing.
   * @param y The center y-coordinate for drawing.
   * @param main True if this is the main camera.
   */
  private static cameraGlyph(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    main: boolean,
  ): void {
    ctx.fillStyle = main ? "#ffffff" : "rgba(220, 220, 220, 0.9)";
    ctx.beginPath();
    ctx.roundRect(x - 6.5, y - 4, 9, 8, 1.5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 2.5, y - 1);
    ctx.lineTo(x + 6.5, y - 3.5);
    ctx.lineTo(x + 6.5, y + 3.5);
    ctx.lineTo(x + 2.5, y + 1);
    ctx.closePath();
    ctx.fill();
  }

  /**
   * Draws the glyph icon for a Light (Directional, Spot, Point, or Ambient).
   * @param ctx The 2D rendering context.
   * @param x The center x-coordinate for drawing.
   * @param y The center y-coordinate for drawing.
   * @param light The Light object.
   */
  private static lightGlyph(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    light: Light,
  ): void {
    const color = SceneIcons.lightColor(light);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    if (light instanceof DirectionalLight) {
      // A sun: a disc and rays.
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.moveTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5);
        ctx.lineTo(x + Math.cos(a) * 7.5, y + Math.sin(a) * 7.5);
      }
      ctx.stroke();
    } else if (light instanceof SpotLight) {
      // A beam widening downwards.
      ctx.beginPath();
      ctx.moveTo(x - 2, y - 6);
      ctx.lineTo(x + 2, y - 6);
      ctx.lineTo(x + 6, y + 5);
      ctx.lineTo(x - 6, y + 5);
      ctx.closePath();
      ctx.fill();
    } else if (light instanceof PointLight) {
      // A bulb.
      ctx.beginPath();
      ctx.arc(x, y - 1.5, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - 2, y + 3, 4, 3);
    } else {
      // Ambient: a half-lit disc.
      ctx.beginPath();
      ctx.arc(x, y, 5.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 5.5, -Math.PI / 2, Math.PI / 2);
      ctx.closePath();
      ctx.fill();
    }
  }
}

