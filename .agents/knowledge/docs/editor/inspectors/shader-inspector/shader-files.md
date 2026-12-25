# ShaderFiles (`editor/inspectors/shader-inspector/shader-files.ts`)

This file provides a static method to list shader files available for use by an object within the editor, filtering out specific internal or tool-related shaders.

## Look here to
- get the list of available fragment or vertex shader files for an object
- filter the list of shaders to exclude internal editor components
- determine which shader files are available for a specific rendering stage
- find the list of shaders that are not part of the engine's core object drawing set

## Not here
- The definition of `ShaderSources` itself, which is imported from `omega-game-engine`.
- The specific content or structure of the shader files, only their paths are listed.

## How it works
### Listing available shaders
1. Call `ShaderFiles.list(stage)` providing either `'frag'` or `'vertex'`.
2. The method accesses `ShaderSources[stage]`.
3. It iterates over all entries in `ShaderSources[stage]`.
4. It filters entries where the file path ends in `.frag` or `.vert` AND the file path does not contain `/tools/` or `/functions/` AND the key is not in the `IGNORED` list.
5. The resulting key-value pairs are mapped into an array of `{ key: string; value: string }`.

## Changing it
### Including a new shader type
1. Add the new shader file path to the `ShaderSources` structure within `omega-game-engine`.
2. If the new shader should be excluded from the editor's list, add its key to the `IGNORED` array in `shader-files.ts`.

## Contracts & pitfalls
- The method relies on `ShaderSources` containing keys corresponding to `'frag'` and `'vertex'` stages.
- The filtering logic explicitly excludes shaders located in `/tools/` or `/functions/` paths.
- The `IGNORED` list dictates which keys are excluded from the final output, regardless of file path.

## Configuration
No configuration.
