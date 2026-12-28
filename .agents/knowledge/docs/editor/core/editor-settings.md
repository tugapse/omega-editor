# EditorSettings (`src/editor/core/editor-settings.ts`)

This file defines the complete structure and default values for all configurable settings within the editor environment, including viewport behavior, workspace layout, and rendering quality overrides.

## Look here to
- find the default values for viewport camera parameters like `moveSpeed` or `rotationSpeed`
- determine how to persist or load the entire editor configuration using `EditorSettings`
- modify the default state of the editor's workspace layout (e.g., `showLeftpanel`)
- change the default rendering behavior for the scene view, such as enabling `isOrbit` or `isPostEffectsVisible`
- adjust the default snap settings used by gizmos by modifying `DEFAULT_SNAP` or `SnapSettings`

## Not here
- The specific implementation details of how settings are serialized to JSON: handled by `JsonSerializable` interface.
- The definition of specific colors used in the editor: defined in `omega-game-engine`'s `Colors`.
- The logic for how gizmo snapping is calculated: found in [editor/viewport/gizmos/drag/gizmo-snap.md](/editor/viewport/gizmos/drag/gizmo-snap.md).
- The logic for preview quality overrides: found in [editor/quality/preview-quality.md](/editor/quality/preview-quality.md).

## How it works
### Instantiating EditorSettings
1. An instance of `EditorSettings` is created via the constructor, which calls `super("EditorSettings")`.
2. Default colors (`gridColor`, `selectedBoundingBoxColor`, `hoveredBoundingBoxColor`, `viewportClearColor`) are initialized using `Colors`.
3. All nested configuration objects (`viewportCamera`, `snap`, etc.) are initialized using their respective default constants (`DEFAULT_VIEWPORT_CAMERA`, `DEFAULT_SNAP`).

### Serializing Settings to JSON
1. The `toJsonObject()` method is called on an instance.
2. It calls `this.serializeAutomatically()` to get the base serialization.
3. It then explicitly cleans the `preview` object using `PreviewQuality.clean(this.preview)` before returning the final `JsonSerializedData`.

### Deserializing Settings from JSON
1. The `fromJson(jsonObject)` method is called.
2. It first calls `super.fromJson(jsonObject)` to handle base deserialization.
3. It destructures the `preview` and `viewportQuality` from the input `jsonObject`.
4. It calls `this.deserializeAutomatically(rest)` to populate standard fields.
5. It applies specific fallbacks for older settings: `this.viewport.isOrbit ??= true`, `this.viewport.isSkeletonVisible ??= true`, etc.
6. It cleans and applies the `snap` settings using `GizmoSnap.clean(jsonObject["snap"])`.
7. It sets `this.preview` by checking for an object in the input; if present, it cleans it; otherwise, it uses `PreviewQuality.migrate(viewportQuality)`.

## Changing it
### Adjusting Default Camera Movement
1. Modify the `DEFAULT_VIEWPORT_CAMERA` constant in this file to change base values like `moveSpeed` or `rotationSpeed`.
2. If the change needs to be applied to an existing configuration, ensure the calling code uses the default settings or explicitly loads the new defaults.

### Enabling Debug Script Emission in Visual Scripting
1. Change the `emitDebugScripts` property within the `visualScripting` object to `true`.
2. This change is only local to the editor and does not affect saved scene data.

## Contracts & pitfalls
- The `EditorSettings` class relies on `JsonSerializable` to correctly handle persistence; modifications must respect the serialization contract.
- The `fromJson` method uses nullish coalescing (`??=`) for `viewport` properties, meaning if a setting was missing in older JSON, it defaults to `true` for `isOrbit`, `isSkeletonVisible`, and `isPostEffectsVisible`.
- The `preview` setting is treated specially during serialization/deserialization, requiring calls to `PreviewQuality.clean` or `PreviewQuality.migrate` to maintain correctness.
- The `viewportCamera` is initialized using a spread of `DEFAULT_VIEWPORT_CAMERA`, meaning any changes to the default constant will affect new instances unless explicitly overridden.

## Configuration
No configuration.
