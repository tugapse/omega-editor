# WindowConfig Interface (`editor/shell/window/window.interface.ts`)

This file defines the `WindowConfig` interface, which specifies the required properties for initializing and managing an editor window component.

## Look here to
- What properties must be present when creating a new window configuration?
- How do I specify the component to render inside a window?
- Where do I set the window's stacking order?
- How do I pass custom properties into the rendered component?

## Not here
- The actual implementation logic for creating or displaying a window.
- Definitions for Angular component types (`Type<any>`).

## How it works
Definitions only: no runtime flow. This file defines the structure of the `WindowConfig` interface, which dictates the required properties (`id`, `title`, `iconName`, `footer`, `component`, `zIndex`) and optional properties (`isMaximized`, `inputs`) for a window configuration object.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- `id` must be a unique string for the window.
- `component` must be a valid Angular component type (`Type<any>`).
- `zIndex` controls stacking order; higher numbers are on top.
- `isMaximized` is optional; its absence implies the window does not start maximized.

## Configuration
No configuration.
