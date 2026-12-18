# SceneStatistics.spec.ts (`src/editor/scene/scene-statistics.spec.ts`)

This file contains unit tests verifying the functionality of `SceneStatistics.of` and `SceneStatistics.compact` utilities against mocked scene data.

## Look here to
- verify how `SceneStatistics.of` handles a null input scene
- check the core logic of `SceneStatistics.of` for entity and mesh counting
- confirm that inactive or transient entities are correctly excluded from statistics
- test the formatting logic of `SceneStatistics.compact` for large numbers

## Not here
- The definition or implementation of `SceneStatistics.of` or `SceneStatistics.compact` itself (see `editor/scene/scene-statistics.ts`).
- The definition of `Scene`, `SceneEntity`, `MeshRendererBehaviour`, or `InstancedMeshRendererBehaviour` (see `omega-game-engine`).

## How it works
### Testing null scene input
1. Call `SceneStatistics.of(null)`.
2. Assert that the resulting `.triangles` count is 0.

### Testing core statistics aggregation
1. Initialize a mock `Scene` object.
2. Create mock entities using the helper function `mesh` to register various entities (active, inactive, transient) and attach mesh behaviors (`MeshRendererBehaviour`, `InstancedMeshRendererBehaviour`).
3. Call `SceneStatistics.of(scene)` to generate statistics `s`.
4. Assert counts for `.entities`, `.allEntities`, `.meshes`, `.triangles`, and `.instances` against expected values, verifying exclusion rules for inactive/transient items.

### Testing compact formatting
1. Call `SceneStatistics.compact()` with various integer inputs (e.g., 950, 12345, 2500000).
2. Assert the returned string matches the expected human-readable format ('950', '12.3k', '2.5M').

## Changing it
### Modifying exclusion logic in tests
1. Locate the `it('counts entities, meshes, triangles and instances, leaving inactive ones out')` test block.
2. Adjust the setup calls to `mesh()` or manual entity creation to reflect new entity states (e.g., changing `active` or `transient` flags).
3. Update the assertions (`expect(s.entities).toBe(...)`, etc.) to match the expected outcome of the modified setup.

## Contracts & pitfalls
- The test relies on the mocked `SceneEntity.instanciate` and the structure of `MeshRendererBehaviour` having an `indexCount` property.
- The test assumes that `SceneStatistics.of` correctly interprets the `active` and `transient` properties set on `SceneEntity`.
- The `SceneStatistics.compact` function is expected to handle rounding for 'k' and 'M' suffixes as demonstrated in the tests.

## Configuration
No configuration.
