# Renderer Fields (`src/editor/inspectors/renderer-inspector/renderer-fields.ts`)

This file defines the structured settings sections (`SHADOW_SECTIONS` and `DRAWING_SECTIONS`) used by the renderer inspector UI to configure rendering properties like shadows, blend modes, and shader file paths.

## Look here to
- Configure the rendering layer using `RenderLayer` constants.
- Set the fragment or vertex shader file paths within the inspector.
- Enable or disable shadow casting and receiving for a rendered object.
- Adjust face culling settings based on the `enableCullFace` toggle.
- Change the depth testing mode using `DephFunction` options.

## Not here
- The definition of `RenderLayer`, `CullFace`, `FaceWinding`, `DephFunction`, or `RenderLayer` itself (these are imported from `omega-game-engine`).
- The logic for listing available shader files (`ShaderFiles.list`).
- The implementation of the `choice` or `toggle` setting field components (defined in `../settings/setting-fields`).

## How it works
### Defining Shadow Properties
The `SHADOW_SECTIONS` array is defined, containing fields that allow toggling `castShadows`, `receiveShadows`, and `inReflections` via `toggle` fields.

### Defining Drawing Properties
The `DRAWING_SECTIONS` array contains two main sections:
1. The first section configures drawing behavior: It uses `choice` fields to select `renderLayer`, and `toggle` fields to enable/disable `enableBlend`, `enableCullFace`, `enableDephTest`, and `writeToDephBuffer`. Conditional rendering (`when`) is used for `cullFace` (requires `enableCullFace` to be true) and `dephMode` (requires `enableDephTest` to be true).
2. The second section, titled 'title.files', uses the `shaderFile` helper to allow selection of the fragment and vertex shader URIs.

## Changing it
### Modifying Shadow Options
1. Add a new shadow-related toggle or setting to the `SHADOW_SECTIONS` array.
2. Ensure the new setting key matches the expected property name in the engine state.

### Adding a New Drawing Mode
1. Add a new field to the first section of `DRAWING_SECTIONS`.
2. If the new field is conditional, ensure the appropriate `when` function logic is defined.
3. If the field relies on a new engine enum, ensure the enum is available in `omega-game-engine`.

## Contracts & pitfalls
- The `shaderFile` helper relies on `ShaderFiles.list(stage)` returning an array structure that includes `{ key, value }` objects.
- The `choice` field for `cullFace` is only available if the state object `r` has `r.get('enableCullFace')` evaluating to true.
- The `choice` field for `dephMode` is only available if the state object `r` has `r.get('enableDephTest')` evaluating to true.
- The `shaderFile` helper assumes that if the current value (`now`) is not found in the listed files, it should be preserved as a fallback option.

## Configuration
No configuration.
