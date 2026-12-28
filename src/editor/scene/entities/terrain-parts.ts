import {
  EntityBehaviour,
  SceneEntity,
  TerrainBehaviour,
  TerrainErosionBehaviour,
  TerrainGrassBehaviour,
  TerrainOutcropsBehaviour,
  TerrainPebblesBehaviour,
  TerrainVegetationBehaviour,
} from 'omega-game-engine';

const TERRAIN_PARTS = [TerrainVegetationBehaviour, TerrainGrassBehaviour, TerrainPebblesBehaviour, TerrainOutcropsBehaviour, TerrainErosionBehaviour];

/** Whether a behaviour is a part of its entity's terrain (grass, stones...), which the terrain's inspector shows. */
export function isTerrainPart(entity: SceneEntity | null | undefined, behaviour: EntityBehaviour): boolean {
  return TERRAIN_PARTS.some((type) => behaviour instanceof type) && !!entity?.getBehaviour(TerrainBehaviour);
}
