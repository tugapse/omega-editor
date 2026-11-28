import {
  CubePrimitive,
  BuiltinTextures,
  Resources,
  LitMaterial,
  LitShader,
  Mesh,
  MeshData,
  MeshRendererBehaviour,
  PlanePrimitive,
  QuadPrimitive,
  SceneEntity,
  SpherePrimitive,
  LathePrimitive,
} from 'omega-game-engine';
import { CylinderPrimitive, TorusPrimitive } from './procedural-primitives';

/** A primitive the editor can add to a scene from the scene tree "+" menu. */
export interface PrimitiveDefinition {
  /** Menu label and base name of the created entity. */
  name: string;
  description: string;
  /** Builds the mesh data. */
  meshData: () => MeshData;
}

export const PRIMITIVES: PrimitiveDefinition[] = [
  {
    name: 'Cube',
    description: 'A 2×2×2 cube (scale 0.5 for a 1×1×1 one).',
    meshData: () => new CubePrimitive(),
  },
  {
    name: 'Sphere',
    description: 'A UV sphere.',
    meshData: () => new SpherePrimitive(),
  },
  {
    name: 'Plane',
    description: 'A 10×10 flat square on the XZ plane.',
    meshData: () => new PlanePrimitive(10),
  },
  {
    name: 'Quad',
    description: 'A single square facing the camera (XY plane).',
    meshData: () => new QuadPrimitive(),
  },
  {
    name: 'Cylinder',
    description: 'A capped cylinder along Y.',
    meshData: () => new CylinderPrimitive(),
  },
  {
    name: 'Torus',
    description: 'A torus on the XZ plane.',
    meshData: () => new TorusPrimitive(),
  },
  {
    name: 'Capsule',
    description: 'A capsule along Y, 2 tall and 1 wide (fits a capsule collider of radius 0.5 and half height 0.5).',
    meshData: () => new LathePrimitive(capsuleProfile(0.5, 0.5), 24),
  },
  {
    name: 'Cone',
    description: 'A cone along Y, 2 tall with a base 2 wide.',
    meshData: () => new LathePrimitive([[0, 1], [1, -1], [0, -1]], 24),
  },
  {
    name: 'Pin',
    description: 'A bowling pin turned on a lathe, 2 tall.',
    meshData: () => new LathePrimitive([[0, 1], [0.12, 0.98], [0.2, 0.86], [0.17, 0.62], [0.12, 0.44], [0.28, 0.1], [0.36, -0.3], [0.3, -0.8], [0.2, -1], [0, -1]], 24),
  },
  {
    name: 'Vase',
    description: 'A vase turned on a lathe, 2 tall (open at the top).',
    meshData: () => new LathePrimitive([[0.45, 1], [0.38, 0.8], [0.5, 0.3], [0.62, -0.2], [0.5, -0.8], [0.3, -1], [0, -1]], 24),
  },
];

/** The outline of a capsule along Y for a lathe: half its straight part and the radius of its caps, top to bottom. */
function capsuleProfile(halfHeight: number, radius: number, steps = 8): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2);
    out.push([Math.sin(a) * radius, halfHeight + Math.cos(a) * radius]);
  }
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2);
    out.push([Math.cos(a) * radius, -halfHeight - Math.sin(a) * radius]);
  }
  return out;
}

/**
 * Creates a primitive the same way the demo scene does: an empty entity
 * holding a MeshRendererBehaviour with the mesh and a plain white lit material.
 */
export async function createPrimitiveEntity(
  gl: WebGL2RenderingContext,
  primitive: PrimitiveDefinition,
  entityName: string,
): Promise<SceneEntity> {
  const entity = SceneEntity.instanciate(entityName);

  const mesh = new Mesh();
  mesh.meshData = primitive.meshData();

  const material = new LitMaterial();
  material.mainTex = await Resources.for(gl).getTexture(BuiltinTextures.white);

  const renderer = new MeshRendererBehaviour(gl);
  renderer.mesh = mesh;
  renderer.shader = new LitShader(gl, material);

  entity.addBehaviour(renderer);
  return entity;
}
