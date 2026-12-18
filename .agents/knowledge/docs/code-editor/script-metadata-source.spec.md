# ScriptMetadataSourceSpec (`src/code-editor/script-metadata-source.spec.ts`)

This file contains unit tests verifying the functionality of `ScriptMetadataSource`, which is responsible for parsing and manipulating script metadata blocks within source code strings.

## Look here to
- verify how `ScriptMetadataSource.read()` parses various forms of script metadata from a string
- check the behavior of `ScriptMetadataSource.write()` when adding or updating metadata blocks
- determine if `ScriptMetadataSource.has()` correctly identifies the presence of metadata in code
- see how the parser handles complex characters like quotes, escapes, and braces within metadata values
- understand the difference between metadata being present (`ready`) versus missing (`missing`)
- check how metadata is injected into existing scripts, including necessary imports

## Not here
- The definition of `ScriptMetadata` structure: defined in [./script-metadata-literal.md](/src/code-editor/script-metadata-literal.md).
- The template creation logic: handled by [./script-templates.md](/src/code-editor/script-templates.md).

## How it works
### Reading metadata from a template
1. Call `ScriptMetadataSource.read(ScriptTemplates.create('behaviour', 'Player'))` to test reading a newly created template.
2. The function returns an object indicating the metadata is 'ready' with the expected class name and metadata structure.

### Writing and reading metadata
1. Call `ScriptMetadataSource.write(source, PLAYER)` to inject metadata into a source string.
2. The resulting string is passed to `ScriptMetadataSource.read()` to confirm the metadata was correctly written and parsed back.
3. A second write operation confirms that writing metadata over existing content results in the original source being returned if the metadata is empty/default.

### Parsing complex metadata content
1. Provide a source string containing metadata with quotes, escapes, and braces.
2. `ScriptMetadataSource.read()` parses this, correctly interpreting escaped characters and complex string content.

### Handling code blocks without metadata
1. Provide source strings containing various blocks (e.g., `{ name: NAME }`, `{ name: `${x}` }`, `make()`).
2. `ScriptMetadataSource.has(source)` returns `true`.
3. `ScriptMetadataSource.read(source)` returns `{ kind: 'code', className: 'A' }`.
4. `ScriptMetadataSource.write(source, PLAYER)` returns `null`, indicating no metadata block was found to write into.

### Injecting metadata into existing scripts
1. Provide a source string that lacks metadata (e.g., containing only class definition and body).
2. `ScriptMetadataSource.read(source)` returns `{ kind: 'missing' }`.
3. `ScriptMetadataSource.write(source, PLAYER)` injects the metadata block and necessary imports into the source string.
4. The resulting string is read back to confirm the 'ready' state.

## Changing it
### Modifying how metadata is parsed from complex strings
1. Locate the parsing logic within `ScriptMetadataSource`.
2. Adjust regex or string parsing routines to handle new escape sequences or quoting styles.
3. Verify changes by updating the test case: `it('reads quotes, escapes and braces inside texts', ...)` in this file.

### Changing the injection behavior for existing scripts
1. Modify the logic inside `ScriptMetadataSource.write()` that handles the 'missing' kind.
2. Adjust the template generation logic used to wrap the metadata block and imports.
3. Update the test case: `it('adds the block and the imports to an old script', ...)` to reflect the new injection structure.

## Contracts & pitfalls
- `ScriptMetadataSource.read()` must correctly distinguish between metadata being present (`ready`), absent (`missing`), or non-metadata code (`none`).
- When writing metadata, the function must correctly inject necessary imports (e.g., `ClassMetadata`, `ClassType`, `EntityBehaviour`) if they are not already present in the source.
- The parser must be robust against code that merely *looks* like metadata but is not syntactically correct (e.g., comments or unrelated variable assignments).
- `ScriptMetadataSource.write()` returns `null` if no metadata block is found and cannot be written.

## Configuration
No configuration.
