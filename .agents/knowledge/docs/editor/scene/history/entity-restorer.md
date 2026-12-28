# EntityRestorer (`src/editor/scene/history/entity-restorer.ts`)

This class is responsible for restoring a `SceneEntity` to a previous state captured in `EntityState`, handling transformations, owned data, and entity behaviours.

## Look here to
- How to restore the local position, rotation, and scale of a `SceneEntity` from an `EntityState`.
- Where to find the logic for replacing or patching entity behaviours during state restoration.
- How to handle the creation of a new behaviour instance when restoring a state that lacks a matching existing behaviour.
- What to do if an entity being restored is itself a `Scene` instance.

## Not here
- The definition of `EntityState` or `BehaviourState` (see `./entity-state.md`).
- The specific logic for applying live patches (see `./live-patch.md`).
- The implementation details of `TerrainBehaviour` state restoration (see [editor/terrain/history/terrain-state.md](/editor/terrain/history/terrain-state.md)).

## How it works
### Restoring a SceneEntity
1. Check if the entity's transform differs between the current state (`now`) and the target state (`state`). If different, apply position, rotation, and scale using `transform.setLocal...` and `transform.updateMatrices()`.
2. Check if `now.ownLook` differs from `state.ownLook`. If so, call `restoreOwn` to apply changes to the entity's owned data.
3. Call `restoreBehaviours` to synchronize the entity's behaviours with the target state.
4. If the entity has a `SunBehaviour` or `SkyboxRenderer`, iterate over all scene objects and call `update(0)` on any found `SunBehaviour`.
5. Return `true` if any changes were made (`anew`).

### Restoring Owned Data
1. Attempt to apply changes using `LivePatch.apply(entity, from, to)`. If successful, return.
2. If the entity is a `Scene`, throw an error because scene settings cannot be reverted via this mechanism.
3. Otherwise, call `entity.fromJson(to)` to load the data.

### Restoring Behaviours
1. Identify and remove any behaviours present in the current state (`now.behaviours`) but missing in the target state (`state.behaviours`).
2. Iterate through `state.behaviours` (the wanted states):
    a. Check if the behaviour state matches the current state (`EntityStates.sameBehaviour`). If so, skip.
    b. If a matching behaviour exists and `this.patch` succeeds, return.
    c. If no match or patch fails, create a new instance using `this.make(wanted)`.
    d. Remove the old behaviour (if present), add the new behaviour, and splice it into the correct position in `entity.behaviours`.
    e. Set `anew = true`.

### Patching a Behaviour
1. If the behaviour is a `TerrainBehaviour` and `wanted.ground` is true, call `TerrainStates.restore` using the state data.
2. If the mesh differs or the behaviour is in `MADE_ONCE`, return `false`.
3. Attempt to apply a live patch using `LivePatch.apply` and verify that the behaviour's look matches the target state.

### Making a Behaviour
1. Instantiate the behaviour using `ObjectInstanciator.instanciateObjectFromJsonData` based on `state.className`. Throw if instantiation fails.
2. Load the instance data using `made.fromJson`.
3. If it is a `TerrainBehaviour` and `state.ground` is true, call `TerrainStates.restore`.
4. If `state.mesh` exists and the instance is a `RendererBehaviour`, assign the mesh data.
5. Resolve any entity references within the new behaviour using `EntityRefs.resolve`.

## Changing it
### Altering Transform Restoration Logic
1. Modify the condition `!EntityStates.sameTransform(now, state)` in `restore` to include checks for other transform-related properties if necessary.
2. Ensure that any changes to `transform.setLocal...` calls are accompanied by corresponding updates to `transform.updateMatrices()` to maintain matrix consistency.

### Changing Behaviour Patching Rules
1. Modify the `MADE_ONCE` set to include new behaviour classes that should not be patched via `LivePatch.apply`.
2. Adjust the logic within `patch` to handle new types of behaviours that require custom restoration logic beyond the `TerrainBehaviour` case.

## Contracts & pitfalls
- The `restore` method relies on `EntityStates.sameTransform` being accurate for determining if transform updates are necessary.
- `restoreOwn` throws an error if the entity being restored is a `Scene`, enforcing that scene settings cannot be reverted via this mechanism.
- Behaviours that are in `MADE_ONCE` are never patched via `LivePatch.apply` in `patch`.
- The `make` method assumes that if `ObjectInstanciator.instanciateObjectFromJsonData` returns null, the error message format `[scene history] There is no ${state.className} any more.` is acceptable.

## Configuration
No configuration.
