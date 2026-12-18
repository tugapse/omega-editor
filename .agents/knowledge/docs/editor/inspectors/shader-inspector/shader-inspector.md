# ShaderInspector (`src/editor/inspectors/shader-inspector/shader-inspector.ts`)

This component is responsible for displaying and allowing editing of properties associated with a `Shader` object, specifically managing the selection of fragment and vertex shader source files.

## Look here to
- How do I change the list of available fragment shader source files shown in the dropdown?
- Where should I modify the logic that prevents certain shader source files (like those in `/tools/`) from being selectable?
- How do I ensure that URI properties like `fragUri` and `vertexUri` cannot be edited via the inspector UI?
- What is the flow when a user selects a new fragment or vertex shader source file?

## Not here
- The definition of `Shader` or `ShaderSources`: defined in `omega-game-engine`.
- The implementation of the base `ObjectInspector` class: referenced from `../object-inspector/object-inspector.ts`.
- The UI components used for selection: `DropdownComponent` is located at [app/components/dropdown/dropdown.md].

## How it works
### Initialization and Property Loading
1. The component is instantiated, calling `super()` and explicitly adding `'fragUri'` and `'vertexUri'` to `this.denyProperties` to prevent editing these URIs.
2. When the `shader` `@Input()` is set, `this._shader` is populated, and `this._selectedObject` is set to identify the object as type 'shader'.
3. `loadProperties()` is called, which iterates over object keys, filters them using `this.isPropertyValid(key)`, and creates property view models via `super.createPropertyViewModel`.
4. The available fragment (`_shaderFraList`) and vertex (`_shaderVertList`) source files are populated by iterating over `ShaderSources.frag` and `ShaderSources.vertex`, applying filters based on ignored keys and path exclusions.

### Handling Property Changes
1. When a property changes via `onDefaultChanged`, the new value is directly assigned to the corresponding property on `this._shader` instance.
2. When a shader source is selected via `onShaderSelected`, the corresponding URI (`fragUri` or `vertexUri`) on `this._shader` is updated with the selected `DropdownItem.value`, and `this._shader.recompile()` is immediately called.

## Changing it
### Modifying Shader Source File Filtering
1. Locate the `set shader(value: Shader)` setter in `src/editor/inspectors/shader-inspector/shader-inspector.ts`.
2. Adjust the filtering logic applied to `fragKeys` or `vertKeys` to include or exclude specific source paths or keys.
3. If the exclusion logic relies on specific path patterns, ensure these patterns are correctly matched against the structure of `ShaderSources.frag` and `ShaderSources.vertex`.

### Preventing URI Editing
1. In the `constructor()`, ensure `'fragUri'` and `'vertexUri'` are present in `this.denyProperties.push(...)` to override base class behavior.

## Contracts & pitfalls
- The `shader` setter relies on `ShaderSources.frag` and `ShaderSources.vertex` existing and containing keys that map to valid URI strings.
- The `onShaderSelected` method assumes that the index passed (0 or 1) correctly maps to the URI keys `'fragUri'` or `'vertexUri'`.
- The `loadProperties()` method relies on `this.isPropertyValid(key)` (inherited) to correctly determine which properties are editable.
- The `onShaderSelected` method triggers `this._shader.recompile()`, meaning any change to a URI immediately results in a recompile action on the engine side.

## Configuration
No configuration.
