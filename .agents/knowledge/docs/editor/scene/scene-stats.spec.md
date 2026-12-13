# scene-stats.spec.ts (`src/editor/scene/scene-stats.spec.ts`)

This file contains unit tests verifying the functionality of `sceneStats` and `compactCount` functions related to scene statistics calculation.

## Look here to
- verify the behavior of `sceneStats` when provided with no scene object
- test how `sceneStats` counts entities, meshes, triangles, and instances, specifically excluding inactive entities
- check the logic of `compactCount` for formatting large numerical counts (e.g., '12.3k', '2.5M')

## Not here
- The implementation details of `sceneStats` or `compactCount` (these are tested here, not defined).
- The definitions of `Scene`, `SceneEntity`, `MeshRendererBehaviour`, or `InstancedMeshRendererBehaviour` (these are imported from `omega-game-engine`).

## How it works
### Testing sceneStats calculation
1. Call `sceneStats(null)` to verify zero counts when no scene is provided.
2. Construct a mock `Scene` containing various `SceneEntity` objects, some with `MeshRendererBehaviour` and some with `InstancedMeshRendererBehaviour`.
3. Call `sceneStats(scene)` on the constructed scene.
4. Assert the resulting statistics (`s`) against expected values, ensuring inactive entities are excluded from entity counts, and that triangles/instances are summed correctly based on the attached behaviours.

### Testing compactCount formatting
1. Call `compactCount` with small integers to verify exact string representation.
2. Call `compactCount` with larger integers to verify correct abbreviation formatting (e.g., 'k' for thousands, 'M' for millions).

## Changing it
### Adjusting triangle/instance counting logic
1. Modify the test setup within the second `it` block to alter the mock behaviours' `indexCount` or `instancesDrawn` values.
2. Update the expected assertion values (`expect(s.triangles).toBe(...)` or `expect(s.instances).toBe(...)`) to match the new mock data.

## Contracts & pitfalls
- The test assumes that `SceneEntity.instanciate` and the behaviour constructors (`MeshRendererBehaviour`, `InstancedMeshRendererBehaviour`) behave as expected when mocked.
- The test relies on the specific logic that only active entities are counted in `s.entities`.
- The `compactCount` function must correctly handle the thresholds for 'k' and 'M' suffixes.

## Configuration
No configuration.
