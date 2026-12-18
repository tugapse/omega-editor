# ScriptMetadataSource (`src/code-editor/script-metadata-source.ts`)

This file provides static methods for reading and writing script metadata blocks within source code strings, determining if a script is ready, missing metadata, or has no class definition.

## Look here to
- determine if a script source string contains a `static metadata` block
- read the existing `ScriptMetadataState` from a script's source code
- generate the modified source code when adding or updating script metadata
- find the class name associated with a metadata block or class definition
- understand the logic for defaulting script metadata values

## Not here
- The definition of `ScriptMetadata` or `ScriptMetadataLiteral` (see `./script-metadata-literal.ts`).
- The definition of `ScriptSourceMask` or its methods (see `./script-source-mask.ts`).
- The specific engine imports or their structure (see `omega-game-engine`).

## How it works
### Reading Script Metadata State
1. Call `ScriptMetadataSource.read(source)` to analyze the input `source` string.
2. Check if `ANY_BLOCK` matches the source using `ScriptSourceMask.of(source)`.
3. If a block is found:
    a. Determine `className` using `ScriptMetadataSource.classBefore` based on the block's position.
    b. Extract the metadata block content using `ScriptMetadataSource.block`.
    c. Parse the content using `ScriptMetadataLiteral.parse`.
    d. If parsing succeeds, return `{ kind: 'ready', className, metadata }` after applying defaults; otherwise, return `{ kind: 'code', className }`.
4. If no block is found:
    a. Attempt to find a class definition using `CLASS.exec` on the mask.
    b. If a class is found, return `{ kind: 'missing', className }` after applying defaults; otherwise, return `{ kind: 'none' }`.

### Writing Script Metadata
1. Call `ScriptMetadataSource.write(source, metadata, typed)` to generate new code.
2. First, call `ScriptMetadataSource.read(source)` to determine the current `state`.
3. If `state.kind` is `'ready'`:
    a. Locate the existing metadata block using `ScriptMetadataSource.block`.
    b. Generate the new literal using `ScriptMetadataLiteral.print`, preserving indentation from the original line.
    c. Return the source with the block replaced using `ScriptMetadataSource.withImports`.
4. If `state.kind` is `'missing'`:
    a. Locate the class definition using `CLASS.exec`.
    b. Construct the new metadata block string, including `: ClassMetadata` if `typed` is true.
    c. Insert the block immediately after the class declaration using string slicing.
    d. Return the modified source using `ScriptMetadataSource.withImports`.
5. If `state.kind` is `'none'`, return `null`.

## Changing it
### Updating existing metadata block
1. Ensure the script state is `'ready'` by calling `ScriptMetadataSource.read(source)`.
2. Prepare the new metadata object.
3. Call `ScriptMetadataSource.write(source, newMetadata, typed)` to get the updated source string.

### Injecting metadata into a class with no block
1. Ensure the script state is `'missing'` by calling `ScriptMetadataSource.read(source)`.
2. Prepare the new metadata object.
3. Call `ScriptMetadataSource.write(source, newMetadata, typed)` to insert the new block.

## Contracts & pitfalls
- The `ScriptMetadataSource.block` relies on `ScriptSourceMask.closingBrace` to correctly identify the end of the metadata block.
- `ScriptMetadataSource.read` assumes that if `ANY_BLOCK` matches, the class name can be reliably found using `ScriptMetadataSource.classBefore` relative to the block's position.
- `ScriptMetadataSource.write` for the `'ready'` state relies on finding the correct preceding line to preserve indentation when printing the new literal.
- `ScriptMetadataSource.withImports` assumes that if `ENGINE_IMPORT` is present, the names to be added do not conflict with existing imports, only checking for name equivalence after stripping `type ` prefix.

## Configuration
No configuration.
