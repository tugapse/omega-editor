# InspectorAttributeSnippets (`src/code-editor/inspector-attribute-snippets.ts`)

This file defines the available snippets for inspector attributes within the code editor and provides logic to automatically manage necessary imports when these snippets are used.

## Look here to
- How to add a new inspector attribute snippet (e.g., `newAttribute`)
- How to modify the logic for automatically importing `omega-game-engine` when a snippet is selected
- Where to find the list of all supported inspector attribute names and their associated Monaco snippet text
- How to register these snippets with the Monaco editor instance

## Not here
- The definition of the `omega-game-engine` module itself (referenced as `ENGINE_MODULE`).
- The translation strings used for snippet documentation (managed via `i18n/i18n.ts`).

## How it works
### Registering Snippets
1. `registerInspectorAttributeSnippets` is called with a Monaco instance.
2. It registers a completion item provider for the 'typescript' language, triggered by the character '@'.
3. The provider checks if the '@' character is at the start of a potential decorator (i.e., not inside comments or strings).
4. It filters `INSPECTOR_ATTRIBUTE_SNIPPETS` based on the typed prefix.
5. For each matching snippet, it calls `engineImportEdit` to determine if an import for the snippet's name is needed in the current source code.
6. It returns completion items, using `snippet.insert` as `insertText` and attaching the calculated `additionalTextEdits` from `engineImportEdit` to handle automatic import insertion.

### Determining Import Edits
1. `engineImportEdit` splits the source code into lines.
2. It searches for existing named imports from `omega-game-engine`.
3. If a matching named import is found, it checks if the `name` is already present; if not, it returns an edit to replace the existing import line with the added name.
4. If no named import is found, it iterates to find the line number of the last import statement.
5. It returns an edit to insert a new import statement after the last existing import.

## Changing it
### Adding a new inspector attribute snippet
1. Define a new entry in the `INSPECTOR_ATTRIBUTE_SNIPPETS` array, providing `name`, `insert` (Monaco snippet text), and `info` (catalog key).
2. Ensure the `info` key corresponds to a valid translation string in the i18n system.

### Modifying import behavior for a specific attribute
1. Locate the `engineImportEdit` function.
2. Modify the regular expressions or logic within this function to change how existing imports are detected or where new imports are placed.

## Contracts & pitfalls
- The `engineImportEdit` function assumes that if `lastImport` is 0, a new import should be placed at line 1 (though the current logic places it at line 1 if no imports are found, which might need verification against expected behavior).
- The snippet provider relies on the input text preceding the '@' being a valid decorator name (`/\/\/|['"`]/.test(before.slice(0, typed.index))` check).
- The `additionalTextEdits` logic in `registerInspectorAttributeSnippets` assumes that if `edit.replace` is true, the replacement should span the entire line width, which might be brittle if line lengths vary significantly.

## Configuration
No configuration.
