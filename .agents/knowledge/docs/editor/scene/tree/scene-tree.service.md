# SceneTreeService (`editor/scene/tree/scene-tree.service.ts`)

This service manages the scene tree structure and provides an event mechanism for notifying listeners when a scene entity is selected.

## Look here to
- How do I subscribe to the `onEntitySelected` event?
- Where is the mechanism for tracking selected entities in the scene tree?
- How is the `SceneTreeService` made available across the application?

## Not here
- The definition or structure of a `SceneEntity` or `Scene` (see `omega-game-engine`).
- The logic for selecting an entity (this service only emits the event).

## How it works
### Initialization
1. The `SceneTreeService` is instantiated as a root-provided injectable service.
2. The `onEntitySelected` event emitter is initialized, ready to emit a `SceneEntity` upon selection.

## Changing it
### Modifying the entity selection event
1. Update the type signature of `onEntitySelected` if a different payload than `SceneEntity` is required.
2. Ensure any component subscribing to `onEntitySelected` is updated to handle the new payload type.

## Contracts & pitfalls
- The service relies on `omega-game-engine` providing valid `SceneEntity` and `Scene` types.
- The `onEntitySelected` event must be correctly subscribed to by consuming components to receive selection notifications.

## Configuration
No configuration.
