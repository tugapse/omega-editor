# ImportableName (`code-editor/auto-import/importable-name.ts`)

This file defines the structure for a name that can be imported into a script and provides utility functions to filter, determine the source, and sort these importable names.

## Look here to
- determine if a specific `ImportableName` should be suggested to the user
- find the correct module specifier for an `ImportableName`
- change the sorting order of suggested import names
- understand the structure of an `ImportableName` object

## Not here
- The definition of `INSPECTOR_ATTRIBUTE_SNIPPETS` ([../inspector-attribute-snippets.md](/code-editor/auto-import/inspector-attribute-snippets.md)).
- The logic that generates the `ImportableName` entries (e.g., `auto-import-worker.js`).

## How it works
### Filtering importable names
1. The `isOffered` function checks if an `ImportableName` is offered by verifying that its name is not present in the `DECORATORS` set, does not start with an underscore (`_`), and is not marked as `deprecated` in its `kindModifiers`.
### Determining the source path
1. The `sourceOf` function returns the module specifier from `entry.data.moduleSpecifier` if it exists; otherwise, it falls back to `entry.source`.
### Sorting importable names
1. The `sortText` function calculates a rank based on the source of the entry: rank 0 if the source starts with '.', rank 1 if the kind is 'class' or 'enum', and rank 2 otherwise.
2. It constructs a string using a prefix (`16`) followed by the calculated rank and the entry's name to establish a deterministic sort order.

## Changing it
### Modifying the filtering criteria for suggested names
1. Update the `DECORATORS` set initialization if new decorator names need to be excluded from suggestions.
2. Modify the logic inside `isOffered` to change the exclusion rules (e.g., allowing names starting with `_` or ignoring the `deprecated` modifier).
### Changing the import precedence order
1. Adjust the rank calculation within `sortText` to change the priority between local scripts (rank 0), classes/enums (rank 1), and other types (rank 2).
2. Change the prefix in `sortText` if a different base sorting mechanism is required.

## Contracts & pitfalls
- `isOffered` relies on `INSPECTOR_ATTRIBUTE_SNIPPETS` being correctly populated to define the `DECORATORS` set.
- `sortText` assumes that source strings starting with `.` correctly represent local project scripts for the desired sorting priority.
- The logic in `sortText` prioritizes local scripts first, then classes/enums, then everything else.

## Configuration
No configuration.
