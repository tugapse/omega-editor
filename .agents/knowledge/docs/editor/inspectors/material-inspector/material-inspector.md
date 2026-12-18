# MaterialInspector (`editor/inspectors/material-inspector/material-inspector.ts`)

This component is responsible for inspecting and editing the properties of a `ColorMaterial` instance, managing both standard material properties and specialized texture slot assignments.

## Look here to
- How do I update the properties of a `ColorMaterial` instance being inspected?
- Where is the logic for loading and separating standard properties from texture properties?
- How should I handle assigning a new texture to a specific texture slot key?
- What is the mechanism for tracking and releasing held texture resources for a material?
- How does the component react when the `material` input property changes?

## Not here
- The definition of `ColorMaterial` or `ITargetProperty`: These are defined in other parts of the engine.
- The implementation details of texture loading: Handled by `Resources.for(this.editorService.gl).textures.acquire(uri)`.
- The UI structure: Defined in `./material-inspector.html`.

## How it works
### Material Input Change Flow
1. The `material` input setter is triggered when a `ColorMaterial` is provided.
2. It sets `this._selectedObject` and `this._material` to the new material.
3. `loadProperties()` is called to populate the inspector's state based on the new material.

### Property Loading Flow
1. `loadProperties()` checks if `this._selectedObject?.property` exists; if not, it clears properties and exits.
2. It iterates over object keys, filtering for valid properties using `isPropertyValid(key)`, and creates property view models via `super.createPropertyViewModel()`.
3. It reads saved keys from `(object as ColorMaterial).toJsonObject?.()`.
4. It constructs `textureKeys` by combining keys ending in "Tex" from saved data and keys identified as 'texture' type from the generated properties.
5. It sets `this.textureKeys` and filters `this._properties` to exclude texture types.

### Texture Assignment Flow
1. `onTextureSelected(key, choice)` is called when a texture is chosen for a slot.
2. It determines the URI from `choice` or defaults to `MISSING_TEXTURE_URI`.
3. It acquires the texture handle using `Resources.for(this.editorService.gl).textures.acquire(uri)`.
4. It retrieves or initializes the `WeakMap` entry for `this._material`.
5. It releases any previously held texture for that `key` using `slots.get(key)?.release()`.
6. It stores the new handle in the map and updates the material instance: `(this._material as any)[key] = handle.value`.
7. `loadProperties()` and `updateScene()` are called to reflect the change.

## Changing it
### Modifying how non-texture properties are updated
1. Modify the logic inside `onDefaultChanged` if input validation or side effects are needed before assignment.
2. Ensure the `value` passed to `onDefaultChanged` conforms to `string | number | boolean | NumberRange | Color`.

### Changing texture key detection
1. Modify the filtering logic within `loadProperties()` to change how texture keys are identified from saved data (e.g., changing `/Tex$/` regex).
2. Update the logic that filters properties to determine which keys are considered 'texture' type.

## Contracts & pitfalls
- The `WeakMap` (`MaterialInspector.held`) must be used correctly to track resources per material instance to prevent memory leaks.
- `onTextureSelected` relies on `this.editorService.gl` being available and functional for texture acquisition.
- `loadProperties` assumes that `(object as ColorMaterial).toJsonObject?.()` returns a structure where keys ending in "Tex" represent texture slots.
- `onDefaultChanged` assumes that any `Event` object passed as a value should be ignored (`if (value instanceof Event) return;`).

## Configuration
No configuration.
