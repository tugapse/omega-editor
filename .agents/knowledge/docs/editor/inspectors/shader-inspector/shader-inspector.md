# ShaderInspector (`src/editor/inspectors/shader-inspector/shader-inspector.ts`)

This component is responsible for displaying and allowing editing of properties associated with a `Shader` object, including selecting the source files for fragment and vertex shaders.

## Look here to
- How to change the list of available fragment or vertex shader source files?
- Where is the logic to prevent editing specific shader properties like 'binding' for graph shaders?
- How to trigger a shader recompile after changing the selected shader source URI?
- Where is the logic that filters properties based on the `hidden` input array?

## Not here
- The definition of `Shader`, `GraphShader`, or `GraphUnlitShader`: these are defined in `omega-game-engine`.
- The implementation details of property editing: handled by `ObjectInspector` and `ITargetProperty`.
- The structure of the dropdown UI: handled by `DropdownComponent` ([app/components/dropdown/dropdown.md]).

## How it works
### Initializing the Inspector
1. The `ShaderInspector` is instantiated, which calls `super()` and explicitly adds 'fragUri' and 'vertexUri' to `denyProperties` to prevent editing these URIs.
2. When the `shader` input is set, `_shader` is populated, and `_selectedObject` is set to track the shader.
3. If the shader is a graph shader (`isGraph` is true) and 'binding' is not already denied, 'binding' is added to `denyProperties`.
4. `loadProperties()` is called to populate `this._properties` by filtering object keys using `isPropertyValid` and mapping them via `super.createPropertyViewModel`.
5. `ShaderFiles.list('frag')` and `ShaderFiles.list('vertex')` are called to populate `_shaderFraList` and `_shaderVertList`.

### Handling Property Changes
1. When `onDefaultChanged` is called, the new `value` is directly assigned to the corresponding property on `this._shader` using `this._shader[item.key] = value`.

### Handling Shader Selection Changes
1. When `onShaderSelected` is called, the appropriate key ('fragUri' or 'vertexUri') is determined based on `shaderIndex`.
2. The selected URI value from `$event` is assigned to the corresponding property on `this._shader`.
3. `this._shader.recompile()` is called to trigger a recompile after the URI change.

## Changing it
### Modifying the list of available shader files
1. Modify the call to `ShaderFiles.list('frag')` or `ShaderFiles.list('vertex')` within the `shader` setter to use a different source or filtering mechanism.
2. Ensure that any changes to `ShaderFiles` logic are reflected in the source used by this component.

### Changing which properties are editable
1. Modify the `hidden` setter to change which keys are added to `this._hidden`.
2. Alternatively, modify the constructor to change which properties are denied by default in `denyProperties`.

## Contracts & pitfalls
- The component relies on `omega-game-engine` providing a `Shader` object with properties like `fragUri`, `vertexUri`, and a `recompile()` method.
- The `hidden` setter triggers `loadProperties()` if `this._shader` is present, meaning changes to `_hidden` while a shader is loaded will immediately affect the displayed properties.
- Graph shaders automatically deny editing the 'binding' property if it's not already denied.
- The `onShaderSelected` method assumes that the index `0` corresponds to 'fragUri' and `1` corresponds to 'vertexUri'.

## Configuration
No configuration.
