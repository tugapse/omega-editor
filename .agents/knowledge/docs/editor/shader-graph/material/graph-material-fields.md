# GraphMaterialFields (`src/editor/shader-graph/material/graph-material-fields.ts`)

This component manages the display and interaction of a `GraphMaterial` within the inspector, handling property values, texture assignments, and linking to the underlying shader graph document.

## Look here to
- How to trigger a reload of the material properties when the material object changes.
- Where to find the logic for opening the associated shader graph document file.
- How to update a numeric property value (slider or direct input) on the `GraphMaterial`.
- How to manage the lifecycle of textures assigned to a material slot.
- What triggers a scene update after a material property is modified.

## Not here
- The definition of `GraphMaterial` or `GraphProperty`: See `omega-game-engine`.
- The mechanism for finding files by ID: Handled by `AssetsExplorerService` ([editor/assets/explorer/assets-explorer.service.md]).
- The definition of texture references: See `editor/assets/texture-refs.md`.
- The core editor state management: See `EditorService` ([editor/core/editor.service.md]).

## How it works
### Initialization and Property Loading
1. The component initializes by injecting `EditorService`, `WindowService`, and `AssetsExplorerService`.
2. An `effect` runs whenever the `material` input changes.
3. Inside the effect, `material.loadGraph()` is called.
4. If loading succeeds, `this.properties` is set to the graph's properties, and `this.version` is incremented. If loading fails, `this.failed` is set to true.

### Texture Assignment Flow
1. When `setTexture` is called, it checks `GraphMaterialFields.held` for existing resource handles associated with the material.
2. If a handle exists for the property name, it is released.
3. If `choice` is null, the texture is deleted from the material, and `this.changed()` is called.
4. If `choice` is present, `Resources.for(this.editor.gl).textures.acquire()` is called to get a handle.
5. If acquisition succeeds, the handle is stored in `GraphMaterialFields.held`, the texture value is set on the material, and `this.changed()` is called.

### Property Value Modification Flow
1. To set a number, `setNumber` reads the current numbers via `this.material().numbersOf(p)`, creates a copy, updates the index, and calls `this.set(p, next)`.
2. `this.set` updates `this.material().values[p.name]` and calls `this.changed()`.
3. To set a hex color, `setHex` converts the hex string to a color object using `hexToColor` and calls `this.set(p, ...)` after retrieving the current numbers.
4. To reset a property, `delete this.material().values[p.name]` is executed, followed by `this.changed()`.

## Changing it
### Modifying texture loading logic
1. Modify the logic within `setTexture` to change how `choice.uri` is resolved or validated before calling `Resources.for(this.editor.gl).textures.acquire()`.
2. Update error handling within the `try...catch` block in `setTexture` if different error logging or recovery is required.

### Changing how the graph file path is derived
1. Modify the `graphFile()` method to change how the URI is processed (e.g., changing the regex replacement on `this.material().graphUri`).
2. If the file extension logic needs changing, update the path manipulation in `graphFile()` to alter the `.shader.json` to `.shadergraph` replacement.

## Contracts & pitfalls
- The `effect` relies on `material.loadGraph()` succeeding to populate `this.properties`; failure sets `this.failed` to true.
- `GraphMaterialFields.held` is a static `WeakMap` used to track and release `ResourceHandle<Texture>`; improper management here leads to resource leaks.
- `this.changed()` is the sole mechanism to notify the editor of material updates, which triggers `this.editor.onSceneUpdated.emit(this.editor.scene)`.
- `setHex` relies on `this.numbers(p)[3] ?? 1` to provide a default alpha value if the material doesn't already have one.

## Configuration
No configuration.
