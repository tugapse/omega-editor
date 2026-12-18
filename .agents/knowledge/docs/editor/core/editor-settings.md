# EditorSettings (`src/editor/core/editor-settings.ts`)

This file defines the `EditorSettings` class, which holds all configurable parameters for the editor environment, including viewport camera behavior, workspace layout, and rendering quality overrides.

## Look here to
- How do I change the default camera movement speed or rotation sensitivity?
- Where is the configuration for the editor's workspace layout (e.g., showing side panels)?
- How is the `EditorSettings` object persisted or loaded from a file?
- What are the default values for the viewport camera settings?

## Not here
- The specific implementation details of serialization/deserialization are handled by `JsonSerializable` (inherited).
- The structure of the `QualityOverrides` object is detailed in [editor/quality/preview-quality.md](/editor/quality/preview-quality.md).
- The default snap behavior is defined in [editor/viewport/gizmos/drag/gizmo-snap.md](/editor/viewport/gizmos/drag/gizmo-snap.md).

## How it works
### Initialization Flow
1. An instance of `EditorSettings` is created, calling `super("EditorSettings")`.
2. Default colors are set: `gridColor` to `Colors.black`, `selectedBoundingBoxColor` to `Colors.aliceBlue`, `hoveredBoundingBoxColor` to `Colors.aliceBlue`, and `viewportClearColor` to `Colors.dimGray`.
3. The `viewportCamera` is initialized using `DEFAULT_VIEWPORT_CAMERA`.
4. The `snap` settings are initialized using `DEFAULT_SNAP`.

### Loading Settings Flow
1. `fromJson(jsonObject)` is called, first calling `super.fromJson(jsonObject)`.
2. The `jsonObject` is destructured into `preview`, `viewportQuality`, and `rest`.
3. `deserializeAutomatically(rest)` populates the settings object with non-preview/non-quality data.
4. `snap` is updated by calling `GizmoSnap.clean(jsonObject["snap"])`.
5. `preview` is set: if `preview` exists and is an object, it is cleaned via `PreviewQuality.clean(preview)`; otherwise, it defaults to `PreviewQuality.migrate(viewportQuality)`.

## Changing it
### Modifying Default Camera Behavior
1. Update the values within the `DEFAULT_VIEWPORT_CAMERA` constant.
2. If the change affects persistence, ensure the corresponding field in `EditorSettings` is correctly mapped during serialization/deserialization.

### Changing Workspace Layout Defaults
1. Modify the boolean or string values within the `workspace` object inside `EditorSettings`.
2. If the change requires a new state, ensure the `fromJson` logic correctly handles the deserialization of that specific field.

## Contracts & pitfalls
- The `viewportCamera` defaults to `DEFAULT_VIEWPORT_CAMERA`, which must be respected unless explicitly overridden during loading.
- The `preview` setting is editor-specific and is explicitly *not* saved with a scene; its handling in `toJsonObject` uses `PreviewQuality.clean`.
- When loading settings, the `preview` field defaults to `PreviewQuality.migrate(viewportQuality)` if no `preview` object is present in the loaded JSON.

## Configuration
No configuration.
