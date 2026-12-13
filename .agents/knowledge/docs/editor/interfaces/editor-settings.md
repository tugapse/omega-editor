# EditorSettings (`src/editor/interfaces/editor-settings.ts`)

This file defines the structure and default values for global editor configuration, including viewport camera controls and workspace layout settings.

## Look here to
- How to change the default camera movement speed or sensitivity in the editor viewport?
- Where is the configuration for the editor's panel visibility (e.g., `showLeftpanel`) located?
- How should the `preview` quality overrides be handled when loading settings from a JSON file?
- What are the default colors for the grid, selected, and hovered bounding boxes?

## Not here
- The specific logic for how camera movement is applied in the engine is not in this file; that is handled by the engine itself.
- The definition of `Color` and `Colors` is imported from `omega-game-engine`.
- The logic for migrating viewport quality settings is in [editor/quality/quality-model.md](/editor/quality/quality-model.md).

## How it works
### Instantiating EditorSettings
1. An instance of `EditorSettings` is created, calling the `super("EditorSettings")` constructor.
2. The constructor initializes default colors: `gridColor` to `Colors.black`, `selectedBoundingBoxColor` to `Colors.aliceBlue`, `hoveredBoundingBoxColor` to `Colors.aliceBlue`, and `viewportClearColor` to `Colors.dimGray`.

### Serializing to JSON
1. `toJsonObject()` is called, which first calls `this.serializeAutomatically()`.
2. The resulting object is then modified by applying `clean(this.preview)` to the `preview` property before returning the `JsonSerializedData`.

### Deserializing from JSON
1. `fromJson(jsonObject)` is called, first calling `super.fromJson(jsonObject)` to handle automatic deserialization of known fields.
2. The `preview` field is extracted from the `jsonObject`.
3. If `preview` exists and is an object, it is cleaned using `clean(preview)`.
4. Otherwise, `migrateViewportQuality(viewportQuality)` is called using the `viewportQuality` field from the JSON to set the `this.preview`.

## Changing it
### Modifying Default Camera Behavior
1. Update the `DEFAULT_VIEWPORT_CAMERA` constant within `src/editor/interfaces/editor-settings.ts`.
2. If the change affects how the engine interprets the values, ensure related engine logic is updated (outside this file).

### Changing Panel Visibility Defaults
1. Modify the `workspace` object within `EditorSettings` in `src/editor/interfaces/editor-settings.ts`.
2. If changing `footerTab` requires new options, update the union type definition in `src/editor/interfaces/editor-settings.ts`.

## Contracts & pitfalls
- The `preview` property is explicitly stated as "never saved with a scene" and is only for the editor's view.
- `toJsonObject` relies on `clean(this.preview)` to ensure the serialized data is clean.
- `fromJson` must handle the case where `preview` is missing or not an object, falling back to `migrateViewportQuality(viewportQuality)`.
- The `viewportCamera` defaults to `DEFAULT_VIEWPORT_CAMERA` upon instantiation.

## Configuration
No configuration.
