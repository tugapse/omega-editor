# ScriptMetadataLiteral (`src/code-editor/script-metadata-literal.ts`)

This file provides utilities for parsing and serializing the static metadata object literal that describes a script's class properties.

## Look here to
- how to parse a string containing script metadata literal into a `ScriptMetadata` object
- how to generate the string representation of a `ScriptMetadata` object literal for writing
- what the expected structure of the metadata object is (`name`, `type`, `path`, `description`)
- how the `type` field is specifically formatted during serialization (`ClassType.TypeName`)

## Not here
- The definition of `ClassType` itself, which is referenced but not defined here.
- The logic for how script metadata is used by the rest of the system.

## How it works
### Parsing Script Metadata
1. The `ScriptMetadataLiteral.parse(text)` method iterates through the input `text` using regular expressions (`KEY`, `TEXT`, `CLASS_TYPE`, `COMMA`) to extract key-value pairs.
2. It checks if the found key belongs to the defined `KEYS` array. If not, it returns `null`.
3. If the key is 'type', it uses `CLASS_TYPE` regex to extract the type name. Otherwise, it uses `ScriptMetadataLiteral.unescape` on the extracted text value.
4. If any required value is missing or the structure deviates from expected (e.g., missing comma), it returns `null`.
5. If parsing completes successfully, it returns the populated `Partial<ScriptMetadata>`.

### Printing Script Metadata
1. The `ScriptMetadataLiteral.print(metadata, indent)` method maps over the `KEYS` array.
2. For each key, it determines the value: if the key is 'type', it constructs the string as `ClassType.${metadata.type}`; otherwise, it uses `JSON.stringify(metadata[key])`.
3. It formats each key-value pair with the provided `indent` and appends a comma.
4. Finally, it wraps the joined lines in braces `{}` using the initial `indent`.

## Changing it
### Modifying the recognized metadata fields
1. Update the `KEYS` array in `ScriptMetadataLiteral` to include the new field name.
2. Update the `ScriptMetadata` interface definition to include the new field.
3. Update the logic within `ScriptMetadataLiteral.parse` to handle the new key, including deciding whether to use `CLASS_TYPE` or `TEXT` extraction.
4. Update `ScriptMetadataLiteral.print` to correctly serialize the new field using `JSON.stringify` or the specific formatting rule.

## Contracts & pitfalls
- The `parse` method strictly requires the input text to conform to a specific object literal syntax, including trailing commas and correct key/value formats; deviation results in `null`.
- The `type` field must conform to the `ClassType.TypeName` format when being printed.
- The `unescape` method handles specific escape sequences (`\n`, `\t`, `\r`) and Unicode escapes (`\uXXXX`), but any other escape sequence might be preserved or handled unexpectedly if not explicitly defined in `ESCAPES`.

## Configuration
No configuration.
