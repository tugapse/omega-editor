# UiEntitiesService (`src/editor/ui/entities/ui-entities.service.ts`)

This service manages the creation and placement of user interface elements and canvases within the open scene, interacting with the editor state and entity operations.

## Look here to
- How to programmatically add a new UI element of a specific kind to the scene.
- Where to find the logic for determining the correct parent entity for a new UI element.
- How to create a new canvas entity, either for world or screen modes.
- How to ensure newly created entities have unique names within the current scene.

## Not here
- The core logic for scene manipulation or entity state changes: handled by [EntityOpsService](/editor/scene/entities/entity-ops.service.md).
- The definition of specific UI element types (e.g., TextBehaviour): defined in `omega-game-engine`.
- The mechanism for selecting entities in the scene tree: handled by [SceneTreeMenuService](/editor/scene/tree/scene-tree-menu.service.md).

## How it works
### Adding a Canvas
1. Call `addCanvas(mode)` with a `UiCanvas['mode']`.
2. Retrieves the current scene from `EditorService`.
3. Creates a canvas entity using `canvas(mode)`.
4. If `mode` is 'world', `FrontPlacement.place` positions the canvas relative to the editor camera.
5. Adds the canvas to the scene via `scene.addEntity(canvas)`.
6. If `mode` is 'screen', sets the editor view mode to 'ui' via `editor.setViewMode('ui')`.
7. Awaits the entity being added via `added(canvas)`.

### Adding a UI Element
1. Call `add(kind, parent)`.
2. Retrieves the scene from `EditorService`.
3. Determines the target parent (`under`) by checking:
    a. `UiEntitiesService.holder(parent)` (if provided).
    b. `UiEntitiesService.holder(this.selection.primaryEntity())` (if no parent provided).
    c. The first screen canvas in `scene.objects` (if neither of the above yields a holder).
4. If no suitable parent is found, a new screen canvas is created (`made = this.canvas('screen')`), and added to the scene.
5. Creates the UI element using `UiFactory.addTo`, assigning a unique name derived from the translation key.
6. If the element is screen-based or the editor view is 'game', the view mode is set to 'ui'.
7. Awaits the entity being added via `added(made ?? element)`.
8. If a new canvas was made, it is selected using `this.ops.select(element)`.

### Finding a Holder Entity
1. Call `holder(entity)`.
2. Checks if the input `entity` has a `UiCanvas` behaviour. If not, returns `null`.
3. Iterates up the entity hierarchy using `e.transform.parent?.parentEntity`.
4. Returns the first entity encountered that does not possess `UiControl`, `UiText`, or `UiProgress` behaviours.

## Changing it
### Modifying the default parent selection logic
1. Modify the logic within `add(kind, parent)` to change the order of precedence for finding the `under` entity (e.g., prioritizing a specific canvas type over the primary selection).
2. Ensure that if the fallback to `scene.objects.find(...)` is used, the condition `e.getBehaviour(UiCanvas)?.mode === 'screen'` accurately reflects the desired canvas type.

### Changing how UI elements are named
1. Modify the `freeName(base)` private method to use a different naming strategy than `EntityTree.uniqueName`.
2. If changing the naming strategy, verify that `EntityTree.uniqueName` in [EntityTree](/editor/scene/entities/entity-tree.md) can handle the new naming input format.

## Contracts & pitfalls
- `addCanvas` requires a valid `scene` to exist on `EditorService`.
- `add` relies heavily on `UiEntitiesService.holder` correctly traversing the entity hierarchy; if entity parents are missing or incorrect, the fallback logic might incorrectly create a new screen canvas.
- The determination of the parent entity in `add` assumes that entities without `UiControl`, `UiText`, or `UiProgress` are suitable holders.
- The logic for setting view modes (`this.editor.setViewMode('ui')`) is triggered based on the creation context, which must align with expected editor workflow states.

## Configuration
No configuration.
