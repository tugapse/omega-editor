# SubEffectService (`src/editor/scene/entities/sub-effect.service.ts`)

This service manages the creation and interaction of particle sub-effects under existing particle systems within the editor scene.

## Look here to
- How to find all entities under a system that possess the `ParticleSystemBehaviour`.
- How to create a new particle entity burst under a specific particle system.
- Where to find the predefined particle effect presets (`SUB_PRESETS`).
- How to trigger the scene edit and history flush after creating a sub-effect.

## Not here
- The definition of `ParticleSystemBehaviour` or `ParticleSubEmitter`: these are imported from `omega-game-engine`.
- The logic for creating the unique name for the new entity: this is handled by `EntityTree.uniqueName`.
- The core logic for editing the scene: this is managed by `EditorService` ([editor/core/editor.service.md]).

## How it works
### Making a particle burst
1. The `make` method is called with a `ParticleSystemBehaviour` (`system`) and a `ParticleSubEmitter` (`row`).
2. It checks for the existence of the `scene` and `over` (parent of `system`) within `this.editor`.
3. A unique name is generated for the new entity using `EntityTree.uniqueName` based on the descendants of `over`.
4. The `row.entity` is set to this unique name.
5. `this.editor.sceneEdited.emit()` is called, followed by `this.edits.flush()`.
6. A new entity is created using `ParticleEntities.create`, specifying the burst preset and whether the scene is 2D based on `this.projectSettings.is2D()`.
7. The entity's `space` is set to `system.space`.
8. The entity is added to the scene (`scene.addEntity(entity)`).
9. The entity's transform is parented to `over.transform`.
10. Finally, `this.ops.added(entity, ...)` records the creation in the history.

## Changing it
### Modifying the entity creation parameters
1. Update the call to `ParticleEntities.create` within `make` to pass different parameters (e.g., different presets or 2D flags).
2. If the preset logic changes, update the `SUB_PRESETS` definition in `./particle-presets`.
3. Ensure any necessary changes to the entity's initial setup are reflected in `ParticleEntities.create` or subsequent lines.

## Contracts & pitfalls
- The `make` method assumes `system.parent` exists or handles the null case via `over = system.parent`.
- The code relies on `EntityTree.uniqueName` to guarantee a unique name within the parent's descendants.
- The entity creation process relies on `this.projectSettings.is2D()` returning the correct boolean state for the scene.
- The operation history relies on `this.ops.added` being called successfully after entity addition.

## Configuration
No configuration.
