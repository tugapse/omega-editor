# LivePatch (`src/editor/scene/history/live-patch.ts`)

This file provides the `LivePatch` class, which implements logic to apply differences between two saved states (`from` and `to`) onto a currently active object (`live`), ensuring the object retains its loaded state while updating only changed properties.

## Look here to
- How to apply a state change from a saved state (`from`) to a live object (`live`) using `LivePatch.apply`.
- Determine if two arbitrary JSON structures are functionally identical using `LivePatch.same`.
- Understand the conditions under which a patch operation fails, requiring the object to be recreated.
- See the specific rules governing when a property update is disallowed during patching.

## Not here
- The definition of a file URI or asset loading pattern: checked via the `LOADS` regex.
- The structure of the live object itself: it must conform to the `Group` type.
- The logic for deep comparison of complex data structures: this is handled by `LivePatch.same`.

## How it works
### Applying a patch
1. `LivePatch.apply` is called with the `live` object, the `from` state, and the `to` state.
2. It first validates that both `from` and `to` are valid groups using `LivePatch.group`.
3. It iterates over all unique keys present in either `from` or `to`.
4. For each key, it checks for specific exclusions (`uuid` or if `LivePatch.same(was, will)` is true) or if the key matches the `LOADS` pattern, returning `false` if excluded.
5. It calls `LivePatch.set` to handle the actual property update on the `target` (the `live` object).
6. If all keys are processed successfully, `LivePatch.apply` returns `true`.

### Setting a property value
1. `LivePatch.set` checks if the `was` value is a primitive (not an object).
    - If primitive, it checks if the current value (`now`) matches `was`. If not, or if `will` is an object/type mismatch, it returns `false`. It also checks for a specific string concatenation pattern involving `:\/\/`. If checks pass, it sets `target[key] = will`.
2. If `was` is an object, it checks if `now` is also an object.
3. If `now` is an array or plain object, and if `now` matches `was` (via `LivePatch.same`) and `will` is also valid, it checks if the `LOADS` pattern matches the combined string of `will` and `was`. If not, it clones `will` into `target[key]`.
4. If the above conditions are not met, it recursively calls `LivePatch.apply` on the nested objects (`now`, `was`, `will`).

## Changing it
### Modifying the property update logic in `LivePatch.set`
1. Identify the specific condition in `LivePatch.set` where primitive values are handled (the first `if` block).
2. Adjust the checks for `now !== was` or type mismatches to allow for new update behaviors.
3. If changing the string concatenation check (`/:\/\//.test(...)`), ensure the corresponding data structure assumptions are documented elsewhere.

## Contracts & pitfalls
- `LivePatch.apply` requires both `from` and `to` to be valid groups (`LivePatch.group`).
- If a key matches the `LOADS` regex (`/uri|asset|script/i`), the patch operation will fail (`return false`) unless the key is `uuid`.
- The `LivePatch.set` method relies on `LivePatch.same` for deep equality checks; if `JSON.stringify` comparison is insufficient for complex types, the patch logic will fail to recognize identical states.
- The recursive call in `LivePatch.set` assumes that if `now` is an object, it can be patched against `was` and `will`.

## Configuration
No configuration.
