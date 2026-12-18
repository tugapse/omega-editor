# TreeSelection.spec (`editor/scene/tree/tree-selection.spec.ts`)

This file contains unit tests verifying the selection logic, range selection, and filtering capabilities of the `TreeSelection` class.

## Look here to
- verify the sequence of selecting one item, toggling another, and toggling the primary item back off
- test the selection of a continuous range of items from an anchor point
- confirm that `TreeSelection` correctly removes items based on a provided filtering condition
- check the behavior of `s.only('a')` followed by `s.toggle('b')`

## Not here
- The implementation details of the `TreeSelection` class itself (see [editor/scene/tree/tree-selection.ts](/editor/scene/tree/tree-selection.md)).

## How it works
### Testing single item selection and toggling
1. Instantiate `TreeSelection` via `new TreeSelection()`.
2. Call `s.only('a')` to set the initial selection.
3. Call `s.toggle('b')` to add a new selection.
4. Assert `s.list()` equals `['a', 'b']` and `s.primary` is `'b'`.
5. Call `s.toggle('b')` again to remove the item.
6. Assert `s.list()` equals `['a']` and `s.primary` is `'a'`.

### Testing range selection
1. Instantiate `TreeSelection` via `new TreeSelection()`.
2. Call `s.only('a')` to set the initial selection.
3. Call `s.range(['a', 'b', 'c'], 'c')` to select a range ending at 'c'.
4. Assert `s.list()` equals `['a', 'b', 'c']`, `s.anchor` is `'a'`, and `s.primary` is `'c'`.

### Testing filtering of selections
1. Instantiate `TreeSelection` via `new TreeSelection()`.
2. Call `s.only('a')` and then `s.toggle('b')`.
3. Call `s.keepOnly((id) => id === 'a')` to apply a filter.
4. Assert `s.list()` equals `['a']` and `s.primary` is `'a'`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test suite relies on the `TreeSelection` class correctly maintaining the state of `list`, `primary`, and `anchor` across multiple calls.
- The `s.keepOnly` function relies on the provided predicate function correctly identifying which IDs must remain in the selection.

## Configuration
No configuration.
