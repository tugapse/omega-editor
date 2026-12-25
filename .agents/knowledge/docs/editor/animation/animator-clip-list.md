# AnimatorClipList (`src/editor/animation/animator-clip-list.ts`)

This file provides utility methods for managing and querying animation clips associated with an `Animator` component on a `SceneEntity`.

## Look here to
- How to determine if a URI points to a standalone clip file versus a model-embedded clip.
- How to retrieve all standalone clip files associated with a specific `Animator`.
- How to get all `AnimationClip` instances that are embedded within models for an `Animator`.
- How to add a new standalone clip file to an `Animator`, ensuring name uniqueness.
- How to find the nearest ancestor `SceneEntity` that possesses an `Animator` component starting from a given entity.

## Not here
- The definition of `AnimationClip`, `Animator`, or `SceneEntity` (these are imported from `omega-game-engine`).
- The logic for generating unique names for clips (handled by `ClipNames` in [editor/inspectors/animator-clips/clip-names.md](/editor/inspectors/animator-clips/clip-names.md)).

## How it works
### Getting standalone clip files
1. Call `AnimatorClipList.files(animator)`: If `animator` is null, return `[]`.
2. Iterate over `animator.clipUris`.
3. For each `uri`, check if `AnimatorClipList.isFile(uri)` is true (i.e., `uri` does not contain '#').
4. If it is a file, map it to a `ClipFile` object using the corresponding name from `animator.clipNames[i]`, or use the `uri` as the name if the name is missing.
5. Return the resulting array of `ClipFile` objects.

### Getting model-embedded clips
1. Call `AnimatorClipList.ofModels(animator)`: If `animator` is null, return `[]`.
2. Access `animator.clipList`.
3. Filter this list to include only clips where `c.channels.length` is greater than zero.
4. Return the resulting array of `AnimationClip` objects.

### Adding a new clip file
1. Call `AnimatorClipList.add(animator, file)`: Check if `file.uri` is already present in `animator.clipUris`; if so, exit.
2. Determine all existing names: Collect names from `animator.clipUris` and names from `animator.clipList`.
3. Use `ClipNames.unique(file.name, taken)` to generate a unique name for the new clip.
4. Append `file.uri` to `animator.clipUris`.
5. Append the generated unique name to `animator.clipNames`.

### Finding the root animator
1. Call `AnimatorClipList.rootOf(entity)`: Start traversal at `entity`.
2. In a loop, check the current entity (`at`) for the `Animator` behaviour using `at.getBehaviour(Animator)`.
3. If found, return `at`.
4. If not found, move to the parent's parent entity (`at.transform.parent?.parentEntity ?? null`) and repeat until `at` is null.
5. If the loop finishes without finding an animator, return `null`.

## Changing it
### Modifying how standalone clips are identified
1. Change the logic inside `AnimatorClipList.isFile(uri)` to use a different string check or regex instead of `!uri.includes('#')`.
2. Verify that any calling code relying on this distinction (e.g., in `AnimatorClipList.files`) behaves as expected with the new criteria.

### Changing the ancestor search path for `rootOf`
1. Modify the traversal logic in `AnimatorClipList.rootOf(entity)` to use a different parent relationship (e.g., `at.transform.parent` instead of `at.transform.parent?.parentEntity`).
2. Ensure that the `Animator` behaviour check (`at.getBehaviour(Animator)`) remains correct for the target entity type.

## Contracts & pitfalls
- The `AnimatorClipList.add` method relies on `ClipNames.unique` to resolve name collisions; if `ClipNames` changes its uniqueness guarantee, this method will break.
- `AnimatorClipList.rootOf` assumes that the parent chain (`at.transform.parent?.parentEntity`) correctly represents the hierarchy for finding the nearest ancestor.
- `AnimatorClipList.ofModels` assumes that an `AnimationClip` with `c.channels.length > 0` is definitively a clip that should be considered "loaded" and relevant.

## Configuration
No configuration.
