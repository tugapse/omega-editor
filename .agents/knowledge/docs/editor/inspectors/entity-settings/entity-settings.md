# EntitySettings (`editor/inspectors/entity-settings/entity-settings.ts`)

This component displays editable settings for specific types of entities, such as cameras, lights, or the scene itself, within the editor inspector panel.

## Look here to
- change which entity types are supported by the settings inspector
- modify the initialization logic when an entity is passed to the component
- adjust the dependency injection of the `EditorService`
- update the localization keys used for the settings UI

## Not here
- The core logic for how the editor responds to canvas resizing: handled by `EditorService` ([editor/core/editor.service.md]).
- The definition of the `SceneEntity` structure: defined in `omega-game-engine`.
- The mechanism for generating settings sections: handled by `EntitySections` (internal logic).

## How it works
### Component Initialization
1. The `EntitySettings` component is instantiated.
2. The `editor` service is injected via `inject(EditorService)`.
3. When the `@Input() entity` property is set:
    a. An `EntityTarget` is created, linking the `SceneEntity` and providing a callback to request canvas resize via `this.editor.requestCanvasResize()`.
    b. The `this.sections` array is populated by calling `EntitySections.of(entity)`, which generates the relevant `SettingSection` array based on the entity type.

## Changing it
### Adding support for a new entity type
1. Update `EntitySections.of(entity)` logic to recognize the new entity type.
2. Ensure the new entity type has corresponding settings defined in the relevant section definitions.
3. Verify that the `EntityTarget` callback correctly handles any new lifecycle events associated with the new entity type.

## Contracts & pitfalls
- The `entity` input must be provided (`required: true`).
- The `EntityTarget` constructor requires a callback that calls `this.editor.requestCanvasResize()` when the entity state changes, which is necessary for UI synchronization.
- The component relies on `EntitySections.of(entity)` to correctly map the entity type to the appropriate `SettingSection[]`.

## Configuration
No configuration.
