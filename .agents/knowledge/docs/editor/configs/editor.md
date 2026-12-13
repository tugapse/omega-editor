# EditorSettings (`editor/configs/editor.ts`)

This file defines the static configuration object, `EditorSettings`, which holds visual settings for the editor window.

## Look here to
- change the color used for the editor grid
- find the default visual settings for the editor window
- see where editor visual configurations are centralized

## Not here
- logic for loading or applying editor settings
- definitions for the `Colors` enum from `omega-game-engine`

## How it works
Definitions only: no runtime flow. The file exports a constant object, `EditorSettings`, which contains a nested object `editorWindow` holding the `gridColor`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
The `gridColor` must be a value conforming to the `Colors` type imported from `omega-game-engine`.

## Configuration
No configuration.
