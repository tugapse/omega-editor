# Shader Graph Internationalization (`src/editor/shader-graph/shader-graph.i18n.ts`)

This file exports the localized translation object (`tr`) specifically for strings related to the shader graph editor components like windows, nodes, ports, and errors.

## Look here to
- Access the localized strings for the shader graph editor UI elements.
- Change the scope or prefix used for shader graph translations.
- Find the translation object used by shader graph components.

## Not here
- The definition of the translation function itself: handled by [i18n/i18n.md](/i18n/i18n.md).
- The actual content of the translations: these are loaded via the scoping mechanism.

## How it works
1. The module imports the `scoped` function from `../../i18n/i18n`.
2. It calls `scoped('editor.shader_graph')` to create and export the localized translation object `tr`.

## Changing it
### Changing the translation scope
1. Modify the string passed to `scoped()` to change the namespace prefix for shader graph strings.
2. Ensure all consuming components are updated to use the new scope if necessary.

## Contracts & pitfalls
- The exported `tr` object relies entirely on the implementation of `scoped` in [i18n/i18n.md](/i18n/i18n.md) to resolve translations correctly.
- The scope `'editor.shader_graph'` must match the keys defined in the underlying translation resource files.

## Configuration
No configuration.
