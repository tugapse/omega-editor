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
import { scoped } from '../../i18n/i18n';

const tr = scoped('editor.scene.primitive_factory');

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
    get name() { return tr('primitive.cube'); },
    get description() { return tr('primitive.cube_desc'); },
    meshData: () => new CubePrimitive(),
  },
  {
    get name() { return tr('primitive.sphere'); },
    get description() { return tr('primitive.sphere_desc'); },
    meshData: () => new SpherePrimitive(),
  },
  {
    get name() { return tr('primitive.plane'); },
    get description() { return tr('primitive.plane_desc'); },
    meshData: () => new PlanePrimitive(10),
  },
  {
    get name() { return tr('primitive.quad'); },
    get description() { return tr('primitive.quad_desc'); },
    meshData: () => new QuadPrimitive(),
  },
  {
    get name() { return tr('primitive.cylinder'); },
    get description() { return tr('primitive.cylinder_desc'); },
    meshData: () => new CylinderPrimitive(),
  },
  {
    get name() { return tr('primitive.torus'); },
    get description() { return tr('primitive.torus_desc'); },
    meshData: () => new TorusPrimitive(),
  },
  {
    get name() { return tr('primitive.capsule'); },
    get description() { return tr('primitive.capsule_desc'); },
    meshData: () => new LathePrimitive(capsuleProfile(0.5, 0.5), 24),
  },
  {
    get name() { return tr('primitive.cone'); },
    get description() { return tr('primitive.cone_desc'); },
    meshData: () => new LathePrimitive([[0, 1], [1, -1], [0, -1]], 24),
  },
  {
    name: 'Pin',
    get description() { return tr('primitive.pin'); },
    meshData: () => new LathePrimitive([[0, 1], [0.12, 0.98], [0.2, 0.86], [0.17, 0.62], [0.12, 0.44], [0.28, 0.1], [0.36, -0.3], [0.3, -0.8], [0.2, -1], [0, -1]], 24),
  },
  {
    get name() { return tr('primitive.vase'); },
    get description() { return tr('primitive.vase_desc'); },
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
