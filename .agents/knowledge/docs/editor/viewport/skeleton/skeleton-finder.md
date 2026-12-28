# SkeletonFinder (`src/editor/viewport/skeleton/skeleton-finder.ts`)

This file is responsible for determining the `PoseSkeleton` associated with a given `SceneEntity` by inspecting its relationship to skinned mesh renderers within the scene.

## Look here to
- How do I find the `PoseSkeleton` for a selected entity in the viewport?
- What logic determines if an entity is part of a character's skeleton?
- How can I trace up the entity hierarchy to find related components?
- Where is the logic for finding the root entity of a skinned mesh?

## Not here
- The definition of `PoseSkeleton` itself: see [editor/animation/pose/pose-skeleton.md](/editor/animation/pose/pose-skeleton.md).
- The logic for finding the root of an animator clip list: see [editor/animation/animator-clip-list.md](/editor/animation/animator-clip-list.md).
- The definition of `Scene`, `SceneEntity`, `SkinnedMeshRendererBehaviour`, and `Transform`: these are imported from `omega-game-engine`.

## How it works
### Finding the skeleton for a selected entity
1. Call `SkeletonFinder.of(entity)`: This checks if the input `entity` or its scene object count has changed since the last call.
2. If changed, it updates internal state (`this.entity`, `this.entities`) and calls `SkeletonFinder.find(entity.scene, entity)` to compute the new skeleton.
3. `SkeletonFinder.find(scene, entity)` iterates through all objects in `scene.objects` and their behaviours.
4. It filters for behaviours that are instances of `SkinnedMeshRendererBehaviour` and have non-empty `boneIds`.
5. For each valid skin, it calls `SkeletonFinder.rootOf(scene, holder, skin)` to find the potential root entity.
6. If a root is found, it checks if the input `entity` matches the root, the holder, or if the `entity.uuid` is present in the skin's `boneIds`.
7. If the condition is met, it returns `PoseSkeleton.of(root)`.

### Tracing up the entity hierarchy
1. `SkeletonFinder.up(from)` takes a `Transform` as input.
2. It iterates up the parent chain starting from `from` until the parent is null or undefined, collecting all parent entities into an array.

## Changing it
### Adjusting the criteria for skeleton association
1. Modify the condition inside `SkeletonFinder.find` to change which entities are considered part of the skeleton (e.g., changing `entity === root || entity === holder || skin.boneIds.includes(entity.uuid)`).
2. If the change affects how the root is determined, review `SkeletonFinder.rootOf` to ensure the new criteria are met there.

## Contracts & pitfalls
- `SkeletonFinder.of` relies on the scene's objects list and entity counts remaining stable for its cached result to be valid.
- `SkeletonFinder.find` assumes that if a `SkinnedMeshRendererBehaviour` exists and has `boneIds`, it is relevant to skeleton finding.
- `SkeletonFinder.rootOf` relies on `AnimatorClipList.rootOf` correctly identifying the animated root if one exists.
- The `up` method only traverses up the parent chain; it does not handle sibling or child relationships.

## Configuration
No configuration.
