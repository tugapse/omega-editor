# SettingsTarget (`src/editor/inspectors/settings/settings-target.ts`)

This class provides a mechanism to read and write values within a structured object hierarchy, allowing inspectors to interact with settings defined by a root function.

## Look here to
- How to read a specific setting value from the root object using a dot-separated path.
- How to update a boolean, string, or number setting at a given path.
- Where to change the logic for updating a `NumberRange` value during a `set` operation.
- How to modify a color component (RGB) for a setting identified by a path.
- How to update a specific part of a vector-like setting.

## Not here
- The definition of `Color` or `NumberRange` types, which are imported from `omega-game-engine`.
- The implementation of the root object provider, which is passed into the constructor.

## How it works
### Reading a setting value
1. Call `get(at: string)`: The path `at` is split by '.', and `find(at)` traverses the internal structure starting from `this._root()` to locate the group and key.
2. If found, the value is retrieved from `found.group[found.key]`.
3. If the retrieved value is an instance of `NumberRange`, its internal `value` is returned; otherwise, the value itself is returned.

### Setting a primitive value
1. Call `set(at: string, value: number | boolean | string)`: The path `at` is resolved using `find(at)`.
2. If the current value (`now`) at the location is a `NumberRange`, its internal `value` is updated using `Number(value)`.
3. Otherwise, the value is set directly, with a specific check to convert boolean input to a number (0 or 1) if the existing value is a number.
4. `this.apply()` is called to trigger side effects after the change.

### Setting a color
1. Call `setColor(at: string, r: number, g: number, b: number)`: The current value is retrieved via `get(at)`.
2. If the retrieved value is a `Color` instance, its `set` method is called, preserving the existing alpha component.
3. `this.apply()` is called.

### Setting a vector part
1. Call `setPart(at: string, part: string, value: number)`: The value is retrieved using `get(at)` and cast to `Group`.
2. If the cast succeeds, the specified `part` key in the group is updated with the new `value`.
3. `this.apply()` is called.

## Changing it
### Modifying the path resolution logic
1. Modify the `find(at: string)` method to change how the path string `at` is parsed or how traversal through `this._root()` is performed.
2. Ensure that any downstream calls relying on `has(at)` or `get(at)` are tested against the new traversal behavior.

### Altering how `NumberRange` values are updated
1. Modify the `set(at: string, value: number | boolean | string)` method within the `if (now instanceof NumberRange)` block.
2. Update the logic to handle type coercion or validation differently when setting a `NumberRange`.

## Contracts & pitfalls
- The `_root()` function must always return an object structure that supports property access corresponding to the path segments in `at`.
- When using `set`, if the existing value is a `NumberRange`, the input `value` must be coercible to a number for `now.value = Number(value)` to function as expected.
- The `apply()` method is called after every successful `set`, `setColor`, and `setPart` operation, meaning side effects are immediate.
- The `find` method relies on `at` being a valid dot-separated path ending in a key.

## Configuration
No configuration.
