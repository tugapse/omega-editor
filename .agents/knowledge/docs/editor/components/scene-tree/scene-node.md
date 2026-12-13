# SceneNode (`editor/components/scene-tree/scene-node.ts`)

This file defines the `TreeNode` interface, which structures data for representing entities within the scene tree view.

## Look here to
- What properties define an entity node in the scene tree?
- How should I represent a node that originates from a prefab?
- Where is the structure for a node that is currently inactive?

## Not here
(Fallback: omit the section when nothing relevant.)

## How it works
Definitions only: no runtime flow. This file defines the structure of the `TreeNode<T>` interface, which contains properties like `id`, `name`, `object`, and optional fields such as `prefabUri` and `inactive`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- `id` and `name` must always be present on any `TreeNode`.
- `object` must always be provided, as it holds the core entity data.
- `prefabUri` and `inactive` are optional flags used to convey state information to the UI.

## Configuration
No configuration.
