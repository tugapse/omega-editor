# EntityStates (`src/editor/scene/history/entity-state.ts`)

This file defines the structures (`EntityState`, `BehaviourState`) and the static utility class (`EntityStates`) responsible for serializing and comparing the state of entities and scenes within the editor for history tracking.

## Look here to
- How do I serialize a `SceneEntity` into a comparable `EntityState`?
- Where is the logic to determine if two `EntityState` objects represent the same entity configuration?
- How should I handle the serialization of `EntityBehaviour` instances, especially `TerrainBehaviour`?
- What is the process for extracting the scene's configuration into a serializable `JsonSerializedData`?

## Not here
- The definition of `SceneEntity`, `EntityBehaviour`, or `Scene` itself (these are imported from `omega-game-engine`).
- The specific implementation details of terrain state comparison, which are in [editor/terrain/history/terrain-state.md](/editor/terrain/history/terrain-state.md).
- The core game engine types like `BuiltinTextures` (imported from `omega-game-engine`).

## How it works
### Creating an EntityState from a SceneEntity
1. Call `EntityStates.of(entity)` on the input `SceneEntity`.
2. Extract `localPosition`, `localRotation`, and `localScale` from `entity.transform`.
3. Call `EntityStates.own(entity)` to get the entity's configuration (`own`) and `EntityStates.lookOf(own)` to get its canonical look string.
4. Map the entity's `behaviours` array using `EntityStates.behaviour` for each behaviour.
5. Construct and return the `EntityState` object containing UUID, configuration strings, transform arrays, and the array of `BehaviourState`.

### Creating a BehaviourState from an EntityBehaviour
1. Check if the input `EntityBehaviour` is an instance of `TerrainBehaviour`.
2. If it is a `TerrainBehaviour`, serialize its settings using `TerrainStates.settings(b)` and construct a `BehaviourState` including the ground state derived from `TerrainStates.ground(b)`.
3. If it is not a `TerrainBehaviour`, serialize its object properties using `b.toJsonObject()`, excluding mesh data if it's not a `RendererBehaviour` with serialized mesh.
4. Construct and return the `BehaviourState`, using `EntityStates.lookOf` on the serialized JSON.

### Comparing Two EntityStates
1. Call `EntityStates.same(a, b)` to compare two states.
2. Check if UUIDs match and if the canonical look strings (`a.ownLook` and `b.ownLook`) match.
3. Verify the transforms match by calling `EntityStates.sameTransform(a, b)`.
4. Verify the behaviours array lengths match.
5. Iterate through both behaviour arrays, calling `EntityStates.sameBehaviour(one, b.behaviours[i])` for each pair.

### Extracting Scene Configuration
1. Call `EntityStates.ownOfScene(scene)` on the input `Scene`.
2. Extract specific components from the scene object: `clearColor`, `sceneFog`, `renderPipeline`, `physics`, and `spatialIndex`.
3. Serialize these components into the structure required by `JsonSerializedData`, ensuring nested objects are serialized correctly.

## Changing it
### Modifying how entity configuration is serialized
1. Locate `EntityStates.own(entity)`.
2. Modify the logic inside the `try...finally` block to change which properties are included in the returned `own` object.
3. If the change affects how `EntityBehaviour`s are serialized, update `EntityStates.behaviour` accordingly.

### Changing the comparison logic for entity transforms
1. Modify `EntityStates.sameTransform(a, b)` to include or exclude specific transform parts (e.g., adding a check for a new transform property).
2. Ensure `EntityStates.sameNumbers` correctly handles the new data structure if the array structure changes.

## Contracts & pitfalls
- `EntityStates.same` relies on `a.ownLook` matching, which means any change to the serialization logic in `EntityStates.lookOf` or `EntityStates.withoutGiven` will change the comparison result.
- `EntityStates.own` temporarily mutates the input `entity` by setting `entity.behaviours = []` before serialization and restoring it in `finally`. This mutation must be accounted for if the entity object is used elsewhere concurrently.
- `EntityStates.sameBehaviour` relies on `TerrainStates.sameGround(a.ground, b.ground)` for terrain comparison; changes to that logic will affect history comparison here.
- `EntityStates.withoutGiven` specifically ignores textures matching the hardcoded values in `GIVEN`.

## Configuration
No configuration.
