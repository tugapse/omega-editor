# InspectorAttributeSnippets (`src/code-editor/inspector-attribute-snippets.ts`)

This file defines the available snippets for inspector attributes within the code editor and provides logic to automatically manage necessary imports from the engine module when these snippets are used.

## Look here to
- How do I add a new inspector attribute snippet (e.g., for a new engine feature)?
- Where is the logic to automatically add `import { ... } from 'omega-game-engine';` when using a snippet?
- How can I change the default values shown in the snippet text (e.g., changing default range values)?
- How is the `engineImportEdit` function determining if an import already exists?

## Not here
- The definition of the `omega-game-engine` module itself.
- The implementation details of the Monaco editor object (`monaco: any`).
- The translation keys used for documentation, which are managed in [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Registering Snippets
1. `registerInspectorAttributeSnippets` is called, which registers a completion item provider for TypeScript files, triggered by the `@` character.
2. When `@` is typed, the provider checks the preceding text to ensure it is not inside a comment or string.
3. It filters `INSPECTOR_ATTRIBUTE_SNIPPETS` based on the typed prefix.
4. For each matching snippet, it calls `engineImportEdit` to determine if an import edit is needed.
5. It returns suggestions to Monaco, including the `insertText` (the snippet text) and `additionalTextEdits` (the import edit if one is generated).

### Determining Import Edit
1. `engineImportEdit` iterates over all existing `IMPORT` matches in the source code.
2. It checks if the `name` is already imported from `ENGINE_MODULE` (and handles named imports).
3. If the name is found, it modifies the existing import statement using `withName` to include the new name.
4. If no existing import is found, it returns an edit to insert a new import statement after the last existing import.

### Modifying Import Syntax
1. `withName` handles inserting a new name into an existing import block, correctly formatting it whether the names are on one line or multiple lines, respecting indentation.

## Changing it
### Adding a new inspector attribute snippet
1. Define a new object conforming to `InspectorAttributeSnippet` and add it to the `INSPECTOR_ATTRIBUTE_SNIPPETS` array.
2. Ensure the `info` field maps to a valid key in the translation system (e.g., `info.new_feature`).

### Changing the engine module name
1. Update the `ENGINE_MODULE` constant at the top of the file to the new module path.
2. Update the `IMPORT` regex if the module name structure changes, though this is unlikely to require changes to the regex itself.

## Contracts & pitfalls
- `engineImportEdit` assumes that if an import exists, it is structured according to the `IMPORT` regex.
- `withName` relies on the structure of existing imports to correctly calculate indentation for multi-line additions.
- The logic for determining if a name is already imported relies on checking for exact matches or `as <name>` suffixes within the import braces.
- The `registerInspectorAttributeSnippets` function requires a valid Monaco object instance (`monaco: any`) to operate.

## Configuration
No configuration.
