# WorkspaceLayoutService (`src/editor/shell/docking/workspace-layout.service.ts`)

This service manages and persists the layout configuration, including the sizes of various panes and the docking location of different window kinds within the workspace.

## Look here to
- How do I change the default size for the 'codeTree' pane?
- Where do I update the logic for loading saved workspace layouts from `localStorage`?
- How can I programmatically set the size of a specific pane, like 'shaderPreview'?
- What is the minimum allowed size for any pane before saving?
- How does the service track where a window kind was last docked?

## Not here
- The definition of what constitutes a `DockZone` or `SizedZone` is in `./dock-zones`.
- The specific structure of the saved layout data is managed by `localStorage` using the key `omg_workspace_layout`.

## How it works
### Initialization Flow
1. The `WorkspaceLayoutService` constructor calls `load()`.
2. `load()` attempts to parse data from `localStorage` using `STORAGE_KEY`.
3. If parsing succeeds, it iterates over `DEFAULT_SIZES` to apply saved sizes if they are finite and meet `MIN_SIZE`. It also populates `this.places` from saved data, filtering for valid `DockZone`s.
4. If loading fails (e.g., corrupted data), the service initializes using `DEFAULT_SIZES`.

### Resizing a Pane
1. A caller invokes `resize(zone, size)`.
2. The service updates the internal signal `this.current` by applying `Math.max(MIN_SIZE, Math.round(size))` to the specified `zone`.

### Setting Docking Location
1. A caller invokes `setPlace(kind, zone)`.
2. If `zone` is provided, it is stored in `this.places[kind]`; otherwise, the entry for `kind` is deleted.
3. `save()` is immediately called to persist the change to `localStorage`.

## Changing it
### Adjusting Default Pane Sizes
1. Modify the `DEFAULT_SIZES` constant to change the initial pixel values for panes like 'left' or 'codeTree'.
2. If a new pane type is introduced, update `PaneId` and `DEFAULT_SIZES`.

### Changing Persistence Logic
1. Modify the `STORAGE_KEY` constant to change the key used in `localStorage`.
2. Adjust the validation logic within `load()` if different constraints (other than `MIN_SIZE`) are required for restored sizes.

## Contracts & pitfalls
- The service assumes that any `DockZone` retrieved from `localStorage` must pass the `isDockZone` check during loading, or it will be discarded.
- `resize` enforces a minimum size of `MIN_SIZE` (50px) for all panes.
- `setPlace` automatically triggers a save to `localStorage` whenever a docking location is set or cleared.
- The internal state relies on `localStorage` being available and functional.

## Configuration
No configuration.
