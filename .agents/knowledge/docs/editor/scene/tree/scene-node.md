# SceneNode (`editor/scene/tree/scene-node.ts`)

This file defines the `TreeNode` interface, which structures an entity within the editor's scene tree, including its ID, name, and associated data object.

## Look here to
- What properties define an entity within the scene tree structure?
- How is the relationship between a parent and its child nodes represented?
- Where is the unique identifier (`id`) for a scene node stored?
- How do I check if a node is currently active or clickable?

## Not here
- The specific implementation details of the underlying object type `T` are defined elsewhere.
- Logic for manipulating the scene tree structure (adding/removing nodes) is not present here.

## How it works
Definitions only: no runtime flow. The `TreeNode<T>` interface defines the required structure for any node in the scene tree, containing fields like `id`, `name`, `object`, and optional fields like `children` and `prefabUri`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The `id` must be a unique string for each node instance.
- `children` is optional, meaning a node might be a leaf node.
- `object` must always be present as it holds the core data for the entity.

## Configuration
No configuration.
