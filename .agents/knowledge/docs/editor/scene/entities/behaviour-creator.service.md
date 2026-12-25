# BehaviourCreatorService (`editor/scene/entities/behaviour-creator.service.ts`)

This service manages the creation and addition of `EntityBehaviour` components to `SceneEntity` objects within the editor scene.

## Look here to
- list all available behaviours that can be added to an entity in the inspector or scene tree
- implement the logic to add a new behaviour to a set of entities, ensuring it is undoable
- determine which behaviours are available, excluding internal or terrain-specific types
- find all `SceneEntity` objects in the current scene based on a list of UUIDs
- understand how adding a behaviour triggers a scene update event

## Not here
- The definition of `EntityBehaviour` or `SceneEntity` itself (omega-game-engine)
- The core logic for entity instantiation from JSON data (ObjectInstanciator)
- The specific rendering preparation logic (RendererDefaults, SpriteDefaults)

## How it works
### Listing available behaviours
1. `kinds()` calls `ObjectInstanciator.getMetadata` for `ClassType.EntityBehaviour` and `ClassType.RenderBehaviour`.
2. It filters the results to exclude behaviours listed in `HIDDEN` and those marked as gone by `this.scripts.isGone(b.name)`.

### Adding behaviours to entities
1. `add(entities, kind)` is called with target entities and a behaviour metadata (`kind`).
2. It calls `this.addTo(entities, kind)` to perform the actual addition.
3. If behaviours were added, it records the action in `this.history.record`, providing an undo function that calls `this.remove` and a redo function that calls `this.addTo`.
4. `this.addTo` iterates over entities, instantiates the behaviour using `ObjectInstanciator.instanciateObjectFromJsonData`, prepares it using `RendererDefaults.prepare` and `SpriteDefaults.prepare`, adds it to the entity via `entity.addBehaviour(behaviour)`, and emits `this.editor.onSceneUpdated`.
5. `this.remove` iterates over entities found via `this.find` and removes the specified behaviours, then emits `this.editor.onSceneUpdated`.

## Changing it
### Modifying the list of available behaviours
1. Update the `HIDDEN` Set if new internal or terrain-specific behaviours need to be excluded from the inspector.
2. If a behaviour should be available but is currently filtered out by `this.scripts.isGone(b.name)`, ensure the corresponding script is registered correctly in the `ScriptRegistryService` ([editor/core/script-registry.service.md](/editor/core/script-registry.service.md)).

### Changing the behaviour addition/removal flow
1. Modify `this.addTo` to change how `RendererDefaults.prepare` or `SpriteDefaults.prepare` is called, potentially requiring changes to `RendererDefaults` or `SpriteDefaults` modules.
2. To change the undo/redo mechanism, modify the callback functions passed to `this.history.record` in `add()`, which relies on `SceneHistoryService` ([editor/scene/history/scene-history.service.md](/editor/scene/history/scene-history.service.md)).

## Contracts & pitfalls
- The `add` method relies on `this.editor.gl` being available when instantiating behaviours in `addTo`.
- The undo/redo mechanism relies on `this.find(uuids)` correctly retrieving the entities from `this.editor.scene.objects`.
- The `add` method emits `this.editor.onSceneUpdated` after successful additions, which downstream systems must handle correctly.
- The `HIDDEN` set dictates which behaviours are visible; adding a behaviour to this set prevents it from appearing in the inspector/scene tree.

## Configuration
No configuration.
