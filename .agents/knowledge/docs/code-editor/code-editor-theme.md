# Code Editor Theme (`src/code-editor/code-editor-theme.ts`)

This file defines the color scheme and styling rules for the code editor component, allowing it to dynamically adapt its appearance based on CSS variables or hardcoded fallbacks.

## Look here to
- How to change the default colors for the editor background or foreground?
- Where is the logic to determine if the theme should be light or dark?
- How to modify the specific token styling for keywords or comments?
- How to change the fallback color values used when CSS variables are missing?

## Not here
- The definition of the Monaco theme name itself is exported as `CODE_THEME`.
- The specific logic for reading CSS variables is abstracted into the `read` function passed to `codeEditorTheme`.

## How it works
### Generating the Theme Object
1. The `codeEditorTheme` function is called, receiving a `read` function that fetches CSS variable values.
2. It uses `color` helper to resolve `background`, `foreground`, and `accent` colors by attempting to read CSS variables (e.g., `--global-background-color`) and falling back to hardcoded values defined in `VARIABLES`.
3. It determines the theme's base style (`light` or `vs-dark`) by calling `isLight(background)`.
4. It constructs the theme object, setting `base` based on the light/dark detection.
5. It populates `rules` with token-specific styling (e.g., setting `foreground` for 'keyword' tokens).
6. It populates `colors` with specific editor element colors (e.g., 'editor.background', 'editor.selectionBackground') using color mixing functions (`blend`).

## Changing it
### Adjusting Default Color Fallbacks
1. Modify the `VARIABLES` object in `src/code-editor/code-editor-theme.ts`.
2. Change the string literals (e.g., `'#0f111a'`) associated with `background`, `foreground`, or `accent`.
3. If the change affects how the theme is applied, ensure the calling context correctly uses the returned theme object.

### Modifying Token Styles
1. Locate the `rules` array within `codeEditorTheme` in `src/code-editor/code-editor-theme.ts`.
2. Update the `foreground` or `fontStyle` properties for the desired `token` (e.g., changing the color for 'keyword').

## Contracts & pitfalls
- The `read` function passed to `codeEditorTheme` must return a string that can be parsed by `parseColor` or the fallback must be valid.
- `parseColor` assumes hex codes are 3 or 6 characters, or that RGBA strings are correctly formatted.
- `toHex` ensures color values are clamped between 0 and 255 before conversion to hex.
- `isLight` uses a specific luminance formula (0.299*R + 0.587*G + 0.114*B) to determine light/dark mode.

## Configuration
No configuration.
