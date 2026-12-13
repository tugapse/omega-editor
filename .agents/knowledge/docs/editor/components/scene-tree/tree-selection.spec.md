# TreeSelectionSpec (`editor/components/scene-tree/tree-selection.spec.ts`)

This file contains unit tests verifying the selection logic of the `TreeSelection` component, covering single selection, range selection, and filtering based on ID presence.

## Look here to
- verify the behavior of `TreeSelection` when toggling selection states
- test how `TreeSelection` handles setting a range from an anchor point
- check if `TreeSelection` correctly removes IDs that no longer exist via `keepOnly`

## Not here
- The implementation details of `TreeSelection` itself (see [editor/components/scene-tree/tree-selection.md](/editor/components/scene-tree/tree-selection.md)).

## How it works
### Testing selection toggling
1. Instantiate `TreeSelection`.
2. Call `s.only('a')` to set the initial selection.
3. Call `s.toggle('b')` to add 'b' to the selection list.
4. Assert `s.list()` is `['a', 'b']` and `s.primary` is `'b'`.
5. Call `s.toggle('b')` again to remove 'b'.
6. Assert `s.list()` is `['a']` and `s.primary` is `'a'`.

### Testing range selection
1. Instantiate `TreeSelection`.
2. Call `s.only('a')` to set the initial selection.
3. Call `s.range(['a', 'b', 'c'], 'c')` to set a range ending at 'c'.
4. Assert `s.list()` is `['a', 'b', 'c']`, `s.anchor` is `'a'`, and `s.primary` is `'c'`.

### Testing ID filtering
1. Instantiate `TreeSelection`.
2. Call `s.only('a')` and `s.toggle('b')` to establish initial selections.
3. Call `s.keepOnly((id) => id === 'a')` to filter the selection.
4. Assert `s.list()` is `['a']` and `s.primary` is `'a'`.

## Changing it
### Modifying selection logic
No extension points: change the code directly.

## Contracts & pitfalls
- The `TreeSelection` instance relies on specific behaviors for `only()`, `toggle()`, `range()`, and `keepOnly()` to maintain consistent state for `list()`, `primary`, and `anchor`.
- The `keepOnly` predicate must correctly identify IDs to ensure the selection state is accurately pruned.

## Configuration
No configuration.
