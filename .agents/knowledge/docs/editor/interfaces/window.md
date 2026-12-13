# WindowConfig (`src/editor/interfaces/window.ts`)

This file defines the `WindowConfig` interface, which structures the necessary metadata and component type for defining a window instance within the editor.

## Look here to
- What properties define a window's appearance and behavior?
- How should I structure the configuration object for a new editor window?
- Where is the definition for window component types stored?

## Not here
- Runtime logic for creating or managing windows: This file only defines the data structure.

## How it works
Definitions only: no runtime flow. The file defines the `WindowConfig` interface, specifying fields like `id`, `title`, `iconName`, `footer`, `component`, and optional properties like `isMaximized` and `inputs`.

## Changing it
### Adding a new required window property
1. Add the new property name to the `WindowConfig` interface in `src/editor/interfaces/window.ts`.
2. Update any consuming code that initializes or reads `WindowConfig` to provide a value for the new property.

## Contracts & pitfalls
- `id` must be a unique string identifier for the window.
- `component` must be a valid Angular `Type<any>` to render the window content.
- `zIndex` dictates the stacking order; higher values appear on top.

## Configuration
No configuration.
