# SceneTreeService (`src/editor/services/scene-tree.service.ts`)

This service manages the scene tree structure and provides an event emitter for when a specific entity within that tree is selected.

## Look here to
- How do I subscribe to an event when a SceneEntity is selected in the editor?
- Where is the central service for managing the scene structure?
- How can I trigger an event when an entity selection changes?

## Not here
- The definition of `SceneEntity` or `Scene` objects themselves; these are imported from `omega-game-engine`.

## How it works
### Initialization
1. The `SceneTreeService` is instantiated as a root-provided injectable service.
2. It initializes the `onEntitySelected` EventEmitter, which is the primary mechanism for notifying listeners about entity selection changes.

## Changing it
### Modifying Entity Selection Events
1. Update the `onEntitySelected` EventEmitter definition if the payload type needs to change from `SceneEntity`.
2. Ensure any component consuming this service is updated to handle the new event signature.

## Contracts & pitfalls
- The service relies on `omega-game-engine` for the definition of `SceneEntity` and `Scene`.
- Consumers must subscribe to `onEntitySelected` to react to entity selection changes.

## Configuration
No configuration.
