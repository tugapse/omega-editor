# GraphMaterialFields (`src/editor/shader-graph/material/graph-material-fields.ts`)

This component manages the visual representation and interaction logic for a `GraphMaterial` within the inspector, handling property values and texture assignments.

## Look here to
- How to trigger a reload of the material properties when the underlying graph changes.
- Where to find the path to the associated `.shadergraph` file for a given `GraphMaterial`.
- How to programmatically set a numeric or hex value for a specific `GraphProperty` on the material.
- What logic handles acquiring and releasing `Texture` resources when setting a texture slot.
- How to open the `ShaderGraphWindow` from within the inspector component.

## Not here
- The definition of `GraphMaterial` or `GraphProperty`: these are imported from `omega-game-engine`.
- The implementation of texture resource acquisition: handled by `Resources.for(this.editor.gl).textures.acquire`.
- The core logic for scene updates: emitted via `this.editor.onSceneUpdated.emit(this.editor.scene)`.

## How it works
### Initializing Material Fields
1. The component initializes by calling `ngOnChanges()`.
2. `ngOnChanges()` calls `this.material().loadGraph()`.
3. If successful, the resulting `graph.properties` populate `this.properties`.
4. If loading fails, `this.failed` is set to true.

### Opening the Shader Graph Editor
1. `openGraph()` is called, which first determines the file path using `graphFile()`.
2. `graphFile()` derives the asset ID from `this.material().graphUri`, finds the compiled file using `this.explorer.findFile(id)`, and then searches for the corresponding `.shadergraph` file using `this.explorer.files()`.
3. If both the file and project context exist, `ShaderGraphWindow.open()` is called via `this.windows`.

### Setting Texture Values
1. `setTexture(p, choice)` is called.
2. It retrieves or creates a `Map` of held resources for the material using `GraphMaterialFields.held`.
3. It releases any existing resource handle for that property name (`slots.get(p.name)?.release()`).
4. If `choice` is null, the texture is removed from the material, and `this.changed()` is called.
5. If `choice` is present, it attempts to acquire a resource handle using `Resources.for(this.editor.gl).textures.acquire()`.
6. Upon success, the handle is stored, and `material.textures[p.name]` is updated, followed by calling `this.changed()`.

## Changing it
### Modifying how the associated graph file is located
1. Modify `graphFile()` to change how the asset ID is derived from `this.material().graphUri`.
2. If the asset ID derivation changes, ensure the logic for replacing `.shader.json` with `.shadergraph` remains correct for the new asset naming convention.

### Changing the texture resource lifecycle
1. Modify `setTexture()` to change the resource acquisition mechanism (e.g., using a different resource manager instead of `Resources.for(this.editor.gl).textures.acquire`).
2. Ensure that the resource release logic (`slots.get(p.name)?.release()`) is correctly called before any new acquisition attempt.

## Contracts & pitfalls
- `GraphMaterialFields` relies on `this.material()` providing valid data via `loadGraph()` during `ngOnChanges()`; failure sets `this.failed` to true.
- The static `WeakMap` (`GraphMaterialFields.held`) must be managed correctly to ensure resources are released when the material instance is no longer relevant.
- Numeric input conversion in `setNumber()` requires the input `raw` string to be a finite number; otherwise, the change is silently ignored.
- Texture setting relies on `choice.uri` being present or defaulting to `MISSING_TEXTURE_URI`.

## Configuration
No configuration.
