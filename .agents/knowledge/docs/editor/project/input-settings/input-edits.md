# InputEdits (`src/editor/project/input-settings/input-edits.ts`)

This file provides pure utility methods for programmatically creating, modifying, and manipulating `InputMapConfig` structures, allowing for safe, immutable edits to project input settings.

## Look here to
- How to generate a unique, non-colliding name for a new input map or action?
- What is the correct way to add a new input map to an existing `InputMapConfig`?
- How do I programmatically set the `enabled` state of a specific input map?
- Where is the logic to create a default `InputBinding` based on an `InputActionType` and a choice string?
- How do I safely add a new `InputBinding` to an existing action's bindings list?

## Not here
- The definition or structure of `InputActionDefinition` or `InputMapConfig`: these are imported from `omega-game-engine`.
- The definition of `InputBinding` or `InputActionType`: these are imported from `src/runtime/input-settings`.
- The logic for resolving input bindings during runtime: this is handled by the engine consuming the configuration.

## How it works
### Adding a new input map
1. Call `InputEdits.addMap(config, name)` to create a new map entry.
2. The method uses `InputEdits.free(name, ...)` to generate a unique key for the map name.
3. It returns a new `InputMapConfig` with the new map initialized to `enabled: false` and empty actions.

### Renaming an input map
1. Call `InputEdits.renameMap(config, name, to)`.
2. It first calls `InputEdits.name(to)` to sanitize the target name.
3. If the sanitized name is valid and not already present in `config.maps`, it returns a new `InputMapConfig` where the old map key is replaced by the new key.

### Adding an action to a map
1. Call `InputEdits.addAction(config, map, name, type)`.
2. This uses `InputEdits.inMap` to target the specified map.
3. It creates a new `InputActionDefinition` using `InputEdits.free(name, ...)` to ensure the action name is unique within that map.
4. It returns a new `InputMapConfig` with the action appended to the map's actions array.

### Adding a binding to an action
1. Call `InputEdits.addBinding(config, map, index, binding)`.
2. This uses `InputEdits.inBindings` to target the specific action at `index` within the map.
3. It checks if the provided `binding` already exists using `InputEdits.same(b, binding)` before appending it to the action's bindings array.

## Changing it
### Adding a new binding type to `BINDING_CHOICES`
1. Define a new entry in `BINDING_CHOICES` within `src/editor/project/input-settings/input-edits.ts`.
2. Ensure the new choice string matches the expected format for `InputEdits.fresh` to handle it correctly.
3. If the new binding type requires a specific structure not covered by existing `fresh` cases, update `InputEdits.fresh` accordingly.

### Modifying the default binding for a specific action type
1. Locate the `switch` statement inside `InputEdits.fresh(type, choice)`.
2. Change the return value for the relevant `case` to reflect the new default binding structure.

## Contracts & pitfalls
- All methods return a new `InputMapConfig` instance; the input configuration must not be mutated directly.
- `InputEdits.same(a, b)` relies on `JSON.stringify` of sorted, non-undefined entries; this is the contract for binding equality.
- `InputEdits.free` ensures uniqueness by appending numerical suffixes (e.g., `name2`, `name3`).
- `InputEdits.renameMap` fails to rename if the target name is empty or already exists in `config.maps`.

## Configuration
No configuration.
