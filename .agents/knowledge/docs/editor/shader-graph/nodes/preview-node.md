# Preview Node (`src/editor/shader-graph/nodes/preview-node.ts`)

This file defines the structure and behavior for the Preview node, which visualizes the output of its input on a predefined shape while passing the value through unchanged.

## Look here to
- How to register or modify the available shapes for the Preview node?
- Where is the definition for the `PREVIEW_NODE` type located?
- How do I check if a given node instance is a Preview node?
- How is the shape displayed by a Preview node determined from its values?

## Not here
- The definition of `GraphNode` structure: found in [../model/graph-types.md](/src/editor/shader-graph/nodes/preview-node.ts).
- The definition of `NodeDef` structure: found in ./node-definition.md.
- The definition of available preview meshes: found in [../preview/preview-meshes.md](/src/editor/shader-graph/nodes/preview-node.ts).

## How it works
### Defining the Preview Node Structure
1. The constant `PREVIEW_NODE` ('utility.preview') is defined as the unique identifier for this node type.
2. The `PREVIEW_NODES` array holds the definition, specifying one input (`in`) and one output (`out`).
3. The node settings define a `shape` selection, defaulting to 'sphere' and using the `SHAPES` list for options.
4. The `emit` function ensures the node passes the input value directly to the output: `ctx.input('in')`.

### Checking Node Properties
1. `isPreviewNode(node)` checks if the node's `type` matches `PREVIEW_NODE`.
2. `previewCollapsed(node)` checks the `collapsed` value within the node's `values` to determine if the visual representation is hidden.
3. `previewShape(node)` retrieves the shape from `node.values['shape']`, falling back to 'sphere' if undefined, and validates it against `SHAPES`.

## Changing it
### Adding a new visualization shape
1. Add the new shape name to the `SHAPES` constant array in `src/editor/shader-graph/nodes/preview-node.ts`.
2. Update the `SHAPES` array mapping within `PREVIEW_NODES` to include the new shape's options.
3. Ensure the new shape is available in the rendering pipeline (external dependency, not in this file).

### Changing the input/output behavior
1. Modify the `emit` function within `PREVIEW_NODES` to alter how the input value is transformed before being passed to the output.
2. Update the input or output definitions within `PREVIEW_NODES` if the port types need to change.

## Contracts & pitfalls
- The `emit` function guarantees the output value is identical to the input value (`ctx.input('in')`).
- `previewShape` defaults to 'sphere' if `node.values['shape']` is missing or invalid, ensuring a safe fallback.
- The `SHAPES` array dictates the valid options for the 'shape' setting; any other string passed to `previewShape` will default to 'sphere'.

## Configuration
No configuration.
