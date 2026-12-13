# ShaderInspector (`src/editor/inspectors/shader-inspector/shader-inspector.ts`)

This component is responsible for displaying and allowing modification of properties specific to a `Shader` object within the editor interface.

## Look here to
- How to change the list of available fragment shaders shown in the dropdown.
- Where to modify the logic that populates the `_shaderFraList` or `_shaderVertList`.
- How to trigger a shader recompile after a URI selection is made.
- What properties of a `Shader` are explicitly excluded from the inspector view.

## Not here
- The definition of `Shader` or `ShaderSources`: found in `omega-game-engine`.
- The implementation of the base `ObjectInspector`: found in `../object-inspector/object-inspector.md`.
- The structure of the dropdown component itself: found in [app/components/dropdown/dropdown.md](/app/components/dropdown/dropdown.md).

## How it works
### Initializing the Inspector
1. The `ShaderInspector` extends `ObjectInspector` and initializes by pushing `'fragUri'` and `'vertexUri'` into `denyProperties` in the constructor.
2. When the `shader` input property is set, the component stores the `Shader` object in `this._shader` and updates `this._selectedObject`.
3. `loadProperties()` is called, which iterates over the `Shader` object's keys, filters them using `isPropertyValid`, and creates property view models via `super.createPropertyViewModel`.
4. The `shader` setter then populates `_shaderFraList` by iterating over `ShaderSources.frag` keys, filtering out paths containing `/tools/` or `/functions/`, and excluding specific ignored keys.
5. Similarly, `_shaderVertList` is populated by iterating over `ShaderSources.vertex` keys, filtering out paths containing `/functions/`, and excluding specific ignored keys.

### Handling Property Changes
1. When `onDefaultChanged` is called, the provided `value` is assigned directly to the corresponding property (`item.key`) on `this._shader`.
2. When `onShaderSelected` is called, the selected URI value is assigned to either `fragUri` or `vertexUri` on `this._shader`, followed immediately by calling `this._shader.recompile()`.

## Changing it
### Modifying Shader URI Filtering
1. Locate the `set shader(value: Shader)` method.
2. Adjust the `ignored` array to include or exclude specific shader properties from the dropdown lists.
3. Modify the filtering logic within the `.filter()` calls for `_shaderFraList` or `_shaderVertList` to change inclusion/exclusion criteria (e.g., changing path checks like `includes('/tools/')`).

### Changing Property Loading Behavior
1. Override `protected override loadProperties()` if custom logic is needed before standard property loading.
2. If you need to change which properties are considered valid, modify the `isPropertyValid` check (which is inherited or assumed to be available on the base class).

## Contracts & pitfalls
- The `shader` setter relies on `ShaderSources.frag` and `ShaderSources.vertex` existing and containing the expected structures for URI listing.
- The `onShaderSelected` method assumes that the index passed corresponds correctly to `['fragUri', 'vertexUri']`.
- The `denyProperties` list in the constructor dictates which properties are skipped by `loadProperties()`.
- The `onDefaultChanged` method assumes that the input `value` is not an instance of `Event`.

## Configuration
No configuration.
