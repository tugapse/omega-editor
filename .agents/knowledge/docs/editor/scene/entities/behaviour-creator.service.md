# BehaviourCreatorService (`src/editor/scene/entities/behaviour-creator.service.ts`)

This service manages the addition and removal of entity behaviours within the scene, integrating with the editor's state, script registry, and history tracking.

## Look here to
- determine which entity behaviours are available for selection in the editor UI
- implement the logic to add a specific behaviour type to a list of scene entities
- understand how adding a behaviour is recorded for undo/redo functionality
- find out which behaviours are intentionally excluded from the available list

## Not here
- The definition of `EntityBehaviour` or `SceneEntity`: these are defined in `omega-game-engine`.
- The mechanism for scene updates: this service emits events on `EditorService` ([editor/core/editor.service.md]).
- The specific logic for script availability checks: this relies on `ScriptRegistryService` ([editor/core/script-registry.service.md]).

## How it works
### Listing available behaviours
1. `kinds()` retrieves metadata for all `ClassType.EntityBehaviour` and `ClassType.RenderBehaviour` from `ObjectInstanciator`.
2. It filters this list to exclude behaviours present in the `HIDDEN` set and those marked as gone by `this.scripts.isGone()`.

### Adding behaviours to entities
1. `add(entities, kind)` is called to add a behaviour of a given `kind` to a list of `entities`.
2. It first calls `addTo(entities, kind)` to perform the actual addition.
3. If behaviours were added, it records the action in `this.history.record()`, providing an undo function that calls `remove(uuids, added)` and a redo function that calls `addTo(this.find(uuids), kind)`.
4. `addTo(entities, kind)` iterates over entities, instantiates the behaviour using `ObjectInstanciator.instanciateObjectFromJsonData`, adds it via `entity.addBehaviour()`, and collects the UUIDs of added behaviours.
5. After iteration, it emits `this.editor.onSceneUpdated` event.
6. `remove(entities, behaviours)` iterates over the specified entities and removes the specified behaviours using `entity.removeBehaviour()`, then emits `this.editor.onSceneUpdated`.

## Changing it
### Modifying the list of available behaviours
1. Update the `HIDDEN` Set if new built-in behaviours should be excluded from the selection menu.
2. If a behaviour should be available but is currently excluded by script status, ensure `this.scripts.isGone(b.name)` returns false for that behaviour in `ScriptRegistryService` ([editor/core/script-registry.service.md]).

### Changing the behaviour addition/removal process
1. Modify `addTo` to use a different instantiator or dependency injection for behaviour creation.
2. Ensure that after modifying `addTo` or `remove`, the subsequent call to `this.editor.onSceneUpdated.emit()` correctly reflects the desired state change in `EditorService` ([editor/core/editor.service.md]).

## Contracts & pitfalls
- The `add` method relies on `SceneHistoryService` ([editor/scene/history/scene-history.service.md]) to correctly record the undo/redo actions; failure here breaks history integrity.
- The `addTo` method assumes `ObjectInstanciator.instanciateObjectFromJsonData` successfully creates a valid `EntityBehaviour` instance given the `ClassMetadata`.
- The `find` method relies on `this.editor.scene.objects` containing all entities referenced by the provided UUIDs.
- The `add` method must be called with an array of entities that are currently managed by the editor scene.

## Configuration
No configuration.
