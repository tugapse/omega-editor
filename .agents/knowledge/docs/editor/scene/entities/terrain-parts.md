# Terrain Parts (`editor/scene/entities/terrain-parts.ts`)

This file defines a list of specific terrain behaviour types and provides a utility function to check if a given behaviour is considered a terrain part of an entity.

## Look here to
- check if a specific behaviour should be displayed in the terrain inspector
- determine if an entity possesses terrain-related behaviours
- find the list of behaviours classified as terrain parts

## Not here
- the definition or implementation of `TerrainBehaviour` or its subclasses
- the full implementation of `SceneEntity` or `EntityBehaviour`
- the logic for entity inspection or rendering

## How it works
### Checking for Terrain Part Status
1. `isTerrainPart` is called with an `entity` and a `behaviour`.
2. It checks if the `behaviour` is an instance of any type listed in `TERRAIN_PARTS` (which includes `TerrainVegetationBehaviour`, `TerrainGrassBehaviour`, `TerrainPebblesBehaviour`, `TerrainOutcropsBehaviour`, and `TerrainErosionBehaviour`).
3. It also verifies that the provided `entity` is not null/undefined and possesses a `TerrainBehaviour`.
4. The function returns true only if both conditions are met.

## Changing it
### Adding a new terrain component type
1. Import the new behaviour type into `editor/scene/entities/terrain-parts.ts`.
2. Add the new behaviour type to the `TERRAIN_PARTS` array in `editor/scene/entities/terrain-parts.ts`.
3. Update any consuming logic that relies on the definition of terrain parts.

## Contracts & pitfalls
- `isTerrainPart` requires the entity to have a `TerrainBehaviour` for the check to return true, even if the behaviour itself is a terrain part.
- The definition of what constitutes a "terrain part" is strictly bound to the types listed in `TERRAIN_PARTS`.

## Configuration
No configuration.
