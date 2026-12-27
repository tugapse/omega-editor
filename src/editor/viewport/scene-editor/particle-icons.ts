import { mat4, vec3 } from 'gl-matrix';
import { ParticleShape, ParticleShapeType, ParticleSystemBehaviour, SceneEntity } from 'omega-game-engine';
import { ColliderLines, Line } from './collider-lines';

const TURN = Math.PI * 2;

/** The particle systems' part of the Scene view's icons: dots that rise, and the shape they are born in. */
export class ParticleIcons {
  static has(entity: SceneEntity): boolean {
    return !!entity.getBehaviour(ParticleSystemBehaviour);
  }

  /** The outline of where the particles are born, in the world. */
  static reach(entity: SceneEntity): { points: vec3[]; faint: boolean }[] {
    const system = entity.getBehaviour(ParticleSystemBehaviour);
    if (!system) return [];
    const matrix = entity.transform.modelMatrix;
    return ParticleIcons.lines(system.shape).map((line) => ({ points: line.map((p) => vec3.transformMat4(vec3.create(), p, matrix as mat4)), faint: !system.active }));
  }

  /** A shape's outline, in the entity's space. */
  static lines(shape: ParticleShape): Line[] {
    const { radius: r, flat } = shape, circle = ColliderLines.circle;
    switch (shape.type) {
      case ParticleShapeType.Sphere:
        return flat ? [circle([0, 0, 0], 0, 1, r)] : ColliderLines.of({ type: 'sphere', radius: r });
      case ParticleShapeType.Hemisphere: {
        const arc = circle([0, 0, 0], 0, 1, r, 0, Math.PI, 16);
        return flat ? [[...arc, arc[0]]] : [circle([0, 0, 0], 0, 2, r), arc, circle([0, 0, 0], 2, 1, r, 0, Math.PI, 16)];
      }
      case ParticleShapeType.Cone: {
        const angle = (Math.min(Math.max(shape.angle, 0), 90) * Math.PI) / 180, up = Math.cos(angle), top = r + Math.sin(angle);
        const sides = (flat ? [0, 2] : [0, 1, 2, 3]).map((i): Line => {
          const x = Math.cos((i / 4) * TURN), z = Math.sin((i / 4) * TURN);
          return [[x * r, 0, z * r], [x * top, up, z * top]];
        });
        return flat ? [[[-r, 0, 0], [r, 0, 0]], [[-top, up, 0], [top, up, 0]], ...sides] : [circle([0, 0, 0], 0, 2, r), circle([0, up, 0], 0, 2, top), ...sides];
      }
      case ParticleShapeType.Box:
        return ColliderLines.of({ type: 'box', halfExtents: [shape.width / 2, shape.height / 2, flat ? 0 : shape.depth / 2] });
      case ParticleShapeType.Circle:
        return [circle([0, 0, 0], 0, flat ? 1 : 2, r)];
      case ParticleShapeType.Edge:
        return [[[-shape.width / 2, 0, 0], [shape.width / 2, 0, 0]]];
      default:
        return [];
    }
  }

  static drawGlyph(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#ffb86b';
    for (const [x, y, r] of [[0, 4.5, 2], [-3.2, 1, 1.6], [2.8, 0, 1.7], [-0.6, -3, 1.3], [3.2, -4.6, 1], [-3.6, -5, 0.9]]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TURN);
      ctx.fill();
    }
  }
}
