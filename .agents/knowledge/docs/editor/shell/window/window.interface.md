# WindowConfig Interface (`src/editor/shell/window/window.interface.ts`)

This file defines the structural contracts (`WindowConfig`, `WindowBounds`, `WindowPlace`) used to configure and manage editor window instances.

## Look here to
- What properties must be set when creating a new editor window configuration?
- How do I define the visual placement (docked vs. floating) of a window?
- What structure should I use for passing data into the component rendered inside a window?
- Where is the definition for `DockZone` used in window placement?

## Not here
- The actual implementation logic for rendering or managing windows (this is a definition file).
- The definition of `DockZone` itself (see [../docking/dock-zones.md](/editor/shell/window/docking/dock-zones.md)).

## How it works
Definitions only: no runtime flow. This file defines the structure of `WindowConfig`, which includes properties like `id`, `title`, `component`, and optional placement details like `place` (which can be a `DockZone` or `'popout'`) and `bounds`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- `id`, `title`, `iconName`, `footer`, `component`, and `zIndex` must always be provided for a valid `WindowConfig`.
- `place` and `bounds` are only relevant when the window is not floating; if `place` is absent, the window is assumed to be floating.
- `zIndex` dictates stacking order; higher numbers are on top.

## Configuration
No configuration.
