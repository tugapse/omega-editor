# UserNodesService (`src/editor/shader-graph/user-nodes/user-nodes.service.ts`)

This service manages project-specific shader graph nodes defined in `.shadernode` files, handling loading, saving, and triggering recompilation of dependent shader graphs.

## Look here to
- How do I load all user nodes for a specific project ID?
- Where should I add logic to create a new `.shadernode` file?
- How can I force a reload of all user nodes for the current project?
- What triggers the recompilation of shader graphs after a user node is saved?
- How does the service determine which shader graphs need recompiling when a node changes?

## Not here
- The definition of a user node or its structure: defined in [./user-node.md](/src/editor/shader-graph/user-nodes/user-node.md).
- The logic for reading the content of a specific node file: handled by [UserNodeFile](/src/editor/shader-graph/user-nodes/user-node-file.md).
- The core logic for compiling a shader graph: found in [../compiler/graph-compiler.md](/src/editor/shader-graph/compiler/graph-compiler.md).

## How it works
### Loading all user nodes
1. `load(projectId, force)` is called, setting `this.project` and initiating `this.readAll(projectId)`.
2. `readAll(projectId)` calls `this.api.listAssets(projectId)` to get all assets.
3. It filters assets to find those with the 'shadernode' type using `AssetKinds.ofExtension(AssetPaths.extension(a.virtualPath))`.
4. For each asset, it calls `this.read(projectId, asset.id)` to get the `UserNode`.
5. `this.read` fetches the asset content via `this.api.getTextAssetContent` and parses it using `UserNodeFile.read`.
6. The resulting `UserNode` is wrapped in `userNodeDef` and added to the registry via `NodeRegistry.setUserNodes`.

### Creating a new user node file
1. `create(projectId, folder, name)` determines the target folder using `AssetKinds.ofType('shadernode').folder`.
2. It creates a starter file content using `UserNodeFile.starter(name)` and wraps it in a `File` object.
3. The file is uploaded using `this.api.uploadAsset` to get a new asset ID and path.
4. The content is immediately read back using `this.api.getTextAssetContent` and parsed into a `UserNode`.
5. `NodeRegistry.putUserNode` registers the new node.

### Saving and recompiling a user node
1. `save(projectId, file, node)` updates the asset content using `this.api.updateRawAssetContent`.
2. The node is registered in the registry via `NodeRegistry.putUserNode`.
3. `this.recompileUsers(projectId, userNodeType(file.id))` is called to trigger graph updates.
4. `recompileUsers` finds all shader graphs using the node type via `typesHolding(type)`.
5. It iterates over all shader graph assets found via `this.api.listAssets(projectId)`.
6. For each graph, it loads the graph using `this.graphs.load`, checks if it contains any nodes of the affected types (`typesHolding(type)`).
7. If it does, `compileShaderGraph` is called, and if compilation succeeds, `this.graphs.save` updates the graph asset, and `refreshShaderGraph` updates the editor view.
8. `this.thumbnails.take` is called to update thumbnails for the changed graph.

## Changing it
### Modifying the node file extension or type
1. Update `AssetKinds.ofType('shadernode')` in [editor/assets/explorer/asset-kinds.ts](/editor/assets/explorer/asset-kinds.md) if the file type changes.
2. Update the logic in `create` and `readAll` to use the new asset kind filter.

### Changing the recompilation trigger mechanism
1. Modify the `typesHolding` function to change how it traverses the node registry to find dependent subgraphs.
2. If the dependency logic changes, ensure that `NodeRegistry.all()` correctly reflects the current state of all nodes.

## Contracts & pitfalls
- The `load` method relies on `this.project` being set correctly; subsequent calls without `force=true` will return the existing promise.
- `readAll` uses `Promise.all` and logs errors for individual file reads, meaning a failure to read one node does not halt the loading of others.
- `recompileUsers` relies on `typesHolding` accurately identifying all graphs that contain the changed node type, both directly and transitively.
- The `api.listAssets` call is the source of truth for which graphs exist; if the asset list is stale, recompilation will miss graphs.

## Configuration
No configuration.
