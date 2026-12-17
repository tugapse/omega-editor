import { vec3 } from "gl-matrix";
import { AudioEmitterBehaviour, AudioListenerBehaviour, SceneEntity } from "omega-game-engine";

/** The audio entities' icons and reach in the Scene view. */
export class AudioIcons {
  /** Whether an entity makes sound or listens. */
  static has(entity: SceneEntity): boolean {
    return entity.behaviours.some(
      (b) => b instanceof AudioEmitterBehaviour || b instanceof AudioListenerBehaviour,
    );
  }

  /** Draws a loudspeaker, or an ear for a listener, for an 11 px icon. */
  static drawGlyph(ctx: CanvasRenderingContext2D, entity: SceneEntity): void {
    const color = "#8fd3ff";
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    if (!entity.getBehaviour(AudioEmitterBehaviour)) {
      ctx.beginPath();
      ctx.moveTo(-3.5, -1);
      ctx.bezierCurveTo(-4, -7.5, 4.5, -7.5, 4, -1);
      ctx.bezierCurveTo(3.6, 1.5, 1, 1.8, 1, 4);
      ctx.bezierCurveTo(1, 7, -2.6, 7, -2.8, 4.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0.3, -1.2, 1.8, Math.PI, Math.PI * 2.3);
      ctx.stroke();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.lineTo(-3.5, -2);
    ctx.lineTo(0, -5);
    ctx.lineTo(0, 5);
    ctx.lineTo(-3.5, 2);
    ctx.lineTo(-6, 2);
    ctx.closePath();
    ctx.fill();
    for (const r of [2.8, 5.6]) {
      ctx.beginPath();
      ctx.arc(0.6, 0, r, -0.8, 0.8);
      ctx.stroke();
    }
  }

  /**
   * The reach of an entity's emitters in world space: spheres (three rings each)
   * at the minimum and maximum distances, and the cones.
   */
  static reach(entity: SceneEntity): ReachLine[] {
    const lines: ReachLine[] = [];
    const { worldPosition: at, forward, right, up } = entity.transform;
    const axes = [right, up, forward].map((a) => vec3.normalize(vec3.create(), a));
    for (const emitter of entity.getBehaviours(AudioEmitterBehaviour)) {
      if (emitter.spatial <= 0) continue;
      const world: [vec3, vec3][] = [
        [[1, 0, 0], [0, 1, 0]],
        [[1, 0, 0], [0, 0, 1]],
        [[0, 1, 0], [0, 0, 1]],
      ];
      const spheres = emitter.rolloff === "none" ? [] : [emitter.minDistance, emitter.maxDistance];
      spheres.forEach((radius, i) => {
        for (const [a, b] of world) lines.push({ points: AudioIcons.ring(at, a, b, radius), faint: i === 1 });
      });
      if (!emitter.cone) continue;
      const length = Math.min(emitter.maxDistance, Math.max(emitter.minDistance * 2, 3));
      [emitter.coneInner, emitter.coneOuter].forEach((angle, i) => {
        const half = (Math.min(360, angle) * Math.PI) / 360;
        const centre = vec3.scaleAndAdd(vec3.create(), at, axes[2], Math.cos(half) * length);
        const mouth = AudioIcons.ring(centre, axes[0], axes[1], Math.sin(half) * length);
        lines.push({ points: mouth, faint: i === 1 });
        for (let k = 0; k < mouth.length - 1; k += 12) lines.push({ points: [at, mouth[k]], faint: i === 1 });
      });
    }
    return lines;
  }

  /** A circle around `centre` in the plane of two unit axes. */
  private static ring(centre: vec3, a: vec3, b: vec3, radius: number): vec3[] {
    const points: vec3[] = [];
    for (let i = 0; i <= 48; i++) {
      const t = (i / 48) * Math.PI * 2;
      const p = vec3.scaleAndAdd(vec3.create(), centre, a, Math.cos(t) * radius);
      points.push(vec3.scaleAndAdd(p, p, b, Math.sin(t) * radius));
    }
    return points;
  }
}

/** A line to draw in the world, stronger or fainter. */
export interface ReachLine {
  points: vec3[];
  faint: boolean;
}

