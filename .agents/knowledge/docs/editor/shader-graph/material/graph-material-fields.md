# GraphMaterialFields (`src/editor/shader-graph/material/graph-material-fields.ts`)

This component renders the inspector fields for a `GraphMaterial`, displaying its properties and allowing direct modification of numerical and texture values.

## Look here to
- How do I trigger a reload of the material properties if the underlying graph changes?
- Where is the logic to open the associated `.shadergraph` file for editing?
- How should I update the numerical values for a specific `GraphProperty`?
- What is the mechanism for acquiring and releasing `Texture` resources when setting a texture slot?

## Not here
- The definition of a `GraphMaterial` or `GraphProperty`: defined in `omega-game-engine`.
- The mechanism for finding files in the project: handled by `AssetsExplorerService` ([editor/assets/explorer/assets-explorer.service.md]).
- The definition of texture choices: found in `TextureChoice` from ([editor/assets/texture-refs.md]).

## How it works
### Initializing Material Properties
1. The component initializes by calling `ngOnChanges()`.
2. `ngOnChanges()` calls `this.material().loadGraph()`.
3. If loading succeeds, `this.properties` is set to the returned `graph.properties`.
4. If loading fails, `this.failed` is set to `true`.

### Opening the Graph Editor
1. `graphFile()` determines the path to the `.shadergraph` file by transforming the material's `graphUri` using `AssetsExplorerService.findFile()`.
2. If a file is found, `openGraph()` calls `ShaderGraphWindow.open()` using the `WindowService` and the project ID from `AssetsExplorerService.projectId()`.

### Setting Texture Values
1. `setTexture()` checks the static `GraphMaterialFields.held` map to retrieve or create a map of held resources for the material.
2. It releases any existing resource handle for the property name.
3. If `choice` is null, the texture is removed from the material, and `this.changed()` is called.
4. If `choice` is provided, `Resources.for(this.editor.gl).textures.acquire()` is called to get a handle.
5. Upon success, the handle is stored, the material's texture is updated, and `this.changed()` is called.

## Changing it
### Modifying Numerical Property Values
1. Call `setNumber(p, index, raw)` to update a number.
2. Ensure the input `raw` string can be converted to a finite number before updating the material via `this.set(p, next)`.

### Changing Texture Assignments
1. To change a texture, call `setTexture(p, newChoice)`.
2. If replacing a texture, the old resource handle must be released via `slots.get(p.name)?.release()` before acquiring the new one.
3. If setting to null, ensure `delete material.textures[p.name]` is executed before calling `this.changed()`.

## Contracts & pitfalls
- The component relies on `GraphMaterial.loadGraph()` succeeding to populate `this.properties`. Failure sets `this.failed` to true.
- Texture resource management relies on the static `GraphMaterialFields.held` WeakMap; ensure resources are correctly released when slots are replaced or cleared.
- Changes to values trigger `this.changed()`, which increments `this.version` and emits `onSceneUpdated` via `EditorService`.
- Numerical updates must pass validation (`Number.isFinite(n)`) within `setNumber`.

## Configuration
No configuration.
