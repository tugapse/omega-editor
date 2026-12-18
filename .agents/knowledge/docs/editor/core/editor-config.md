# Editor Configuration (`editor/core/editor-config.ts`)

This file defines the static configuration parameters used by the editor component, specifically controlling visual aspects like grid colors.

## Look here to
- change the default color used for the editor window grid lines
- find the structure of the `EditorSettings` object
- access the predefined color constants used in editor visuals

## Not here
- runtime logic for how the editor component operates
- definitions for the `Colors` type, which is imported from `omega-game-engine`

## How it works
Definitions only: no runtime flow. This file exports a constant object, `EditorSettings`, which holds configuration data.

## Changing it
### Changing the grid line color
1. Modify the `gridColor` property within `EditorSettings.editorWindow`.
2. Ensure the new color adheres to the `Colors` type imported from `omega-game-engine`.

## Contracts & pitfalls
- The `gridColor` must be a valid value conforming to the `Colors` type from `omega-game-engine`.
- This file only holds static defaults; runtime overrides must be handled elsewhere.

## Configuration
No configuration.
