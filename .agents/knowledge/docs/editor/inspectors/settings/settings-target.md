# SettingsTarget (`src/editor/inspectors/settings/settings-target.ts`)

This class provides an interface to read and write values within a structured object hierarchy provided by a root accessor function.

## Look here to
- How to read a specific value from the target object using a dot-separated path?
- Where is the logic for updating a value when it is a `NumberRange`?
- How to change the color components (RGB) of a setting?
- What is the mechanism for updating the underlying object after a change?
- How to set a specific component of a vector stored in the target?

## Not here
- The definition of `Color` or `NumberRange` types, which are imported from `omega-game-engine`.
- The implementation of the root object accessor function provided during construction.

## How it works
### Accessing a value
1. Call `get(at)`: The path `at` is split by '.', and `find(at)` traverses the root object (`this._root()`) to locate the group and key.
2. If found, the value is retrieved from `found.group[found.key]`.
3. If the retrieved value is an instance of `NumberRange`, its internal `value` is returned; otherwise, the value itself is returned.

### Setting a value
1. Call `set(at, value)`: `find(at)` locates the target group and key.
2. If the current value (`now`) is a `NumberRange`, `now.value` is updated by casting the input `value` to a `Number`.
3. Otherwise, the value is set directly, with a special check to convert boolean inputs to `Number` if the existing value is a number.
4. `this.apply()` is called to persist the change.

### Setting color
1. Call `setColor(at, r, g, b)`: `get(at)` retrieves the current value.
2. If the retrieved value is a `Color` instance, its `set(r, g, b, color.a)` method is called, preserving the alpha channel.
3. `this.apply()` is called.

### Setting vector part
1. Call `setPart(at, part, value)`: `get(at)` retrieves the value, which is expected to be a `Group`.
2. If the retrieved value is a `Group`, the specified `part` is set to the new `value`.
3. `this.apply()` is called.

## Changing it
### Modifying value retrieval logic
1. Change the logic inside `get(at)` to alter how `NumberRange` values are exposed or to change the default return type if the value is not a `NumberRange`.
2. No other files appear to need modification based on this component's logic.

### Altering how boolean/number conversion occurs on set
1. Modify the conditional logic within `set(at, value)` that checks `typeof now === 'number' && typeof value === 'boolean'`.
2. No other files appear to need modification based on this component's logic.

## Contracts & pitfalls
- The input path `at` must be a valid dot-separated string corresponding to the structure provided by the root accessor function `this._root()`.
- `set(at, value)` relies on `this.apply()` being correctly implemented by the caller to persist changes; if `apply()` does nothing, changes are lost.
- `setColor` assumes that if the retrieved value is a `Color`, it possesses a `set` method accepting four arguments, and that the alpha component (`color.a`) is available.
- `setPart` assumes that the value retrieved at `at` is an object that supports property assignment (`Group`).

## Configuration
No configuration.
