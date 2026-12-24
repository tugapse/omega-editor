# EditorSettings (`src/editor/core/editor-settings.ts`)

This file defines the complete, persistent configuration structure for the editor environment, including viewport camera controls, workspace layout, and rendering quality overrides.

## Look here to
- How do I change the default camera movement speed or rotation sensitivity?
- Where is the configuration for the editor's workspace layout (e.g., showing side panels)?
- How do I load or save the entire editor configuration state?
- What are the default values for the viewport camera settings?
- How is the `preview` quality configuration handled during serialization/deserialization?

## Not here
- The specific implementation details of `JsonSerializable` or `Color` types are defined elsewhere.
- The logic for applying camera movement based on input is handled by the viewport system, which uses `ViewportCameraSettings`.
- The definitions for `DEFAULT_SNAP` are located in [editor/viewport/gizmos/drag/gizmo-snap.md](/editor/viewport/gizmos/drag/gizmo-snap.md).

## How it works
### Instantiating EditorSettings
1. An instance of `EditorSettings` is created, calling `super("EditorSettings")`.
2. Default colors (`gridColor`, `selectedBoundingBoxColor`, `hoveredBoundingBoxColor`, `viewportClearColor`) are initialized using `Colors`.
3. The `viewportCamera` is initialized using `DEFAULT_VIEWPORT_CAMERA`.
4. The `snap` settings are initialized using `DEFAULT_SNAP`.

### Serializing Settings to JSON
1. The `toJsonObject()` method is called, which calls `this.serializeAutomatically()`.
2. The `preview` object is processed by `PreviewQuality.clean()` before being included in the final `JsonSerializedData`.

### Deserializing JSON to Settings
1. The `fromJson()` method is called, which first calls `super.fromJson(jsonObject)`.
2. The `preview` object is conditionally loaded: if present and an object, it is cleaned via `PreviewQuality.clean()`; otherwise, it is migrated from `viewportQuality` using `PreviewQuality.migrate()`.
3. The `snap` settings are cleaned using `GizmoSnap.clean()` on the loaded `jsonObject["snap"]`.

## Changing it
### Adjusting Viewport Camera Defaults
1. Modify the `DEFAULT_VIEWPORT_CAMERA` constant to change base values like `moveSpeed` or `rotationSpeed`.
2. If you wish to change the default color for the viewport background, modify the `constructor` initialization for `this.viewportClearColor`.

### Modifying Workspace Layout Defaults
1. Change boolean flags like `showLeftpanel` or `showRightpanel` within the `workspace` object definition.
2. Update the default value for `footerTab` within the `workspace` object definition.

## Contracts & pitfalls
- The `EditorSettings` class relies on `JsonSerializable` for persistence; ensure all custom fields are handled correctly by `serializeAutomatically`/`deserializeAutomatically`.
- The `preview` setting must be handled carefully during loading: if `preview` is missing in the JSON, it falls back to migration from `viewportQuality` via `PreviewQuality.migrate()`.
- The `snap` settings must be passed through `GizmoSnap.clean()` during deserialization to ensure they conform to the expected structure.

## Configuration
No configuration.
