# WorkspaceLayoutService (`src/editor/shell/docking/workspace-layout.service.ts`)

This service manages and persists the layout configuration, including the sizes of different workspace panes and the docking location of various window kinds.

## Look here to
- How do I change the default sizes for the workspace panes?
- Where is the logic to load saved layout settings from `localStorage`?
- How can I programmatically set the size of a specific pane zone?
- How is the docking location of a window kind recorded or retrieved?
- What is the minimum allowed size for any pane zone?

## Not here
- The definition of `DockZone` or `SizedZone` types: defined in `./dock-zones`.
- The specific implementation of `isDockZone`: defined in `./dock-zones`.

## How it works
### Initialization Flow
1. The `WorkspaceLayoutService` constructor calls `load()`.
2. `load()` attempts to retrieve and parse data from `localStorage` using `STORAGE_KEY`.
3. If parsing succeeds, it iterates over `DEFAULT_SIZES` to apply saved sizes if they are finite and meet `MIN_SIZE`.
4. It initializes `this.current` with the loaded sizes and populates `this.places` from saved data, filtering for valid `DockZone`s.
5. If loading fails (e.g., JSON error), the service defaults to `DEFAULT_SIZES`.

### Resizing Flow
1. A caller invokes `resize(zone, size)`.
2. `this.current` is updated by applying `Math.max(MIN_SIZE, Math.round(size))` to the specified `zone`.

### Docking Update Flow
1. A caller invokes `setPlace(kind, zone)`.
2. If `zone` is provided, it is stored in `this.places[kind]`; otherwise, the entry for `kind` is deleted.
3. `save()` is immediately called to persist the updated `this.places` and `this.current` state to `localStorage`.

## Changing it
### Adjusting Default Pane Sizes
1. Modify the `DEFAULT_SIZES` constant to change initial pane dimensions.
2. If the change affects how the service initializes, ensure the `load()` method correctly handles the new keys if they are added to `PaneId`.

### Changing Persistence Key
1. Update the `STORAGE_KEY` constant if a different key should be used in `localStorage`.

## Contracts & pitfalls
- The service relies on `localStorage` being available and functional for persistence.
- When loading, sizes must be finite and greater than or equal to `MIN_SIZE` to be accepted over defaults.
- `setPlace` triggers an immediate `save()`, meaning any change to docking location is persisted synchronously.
- The `PaneId` type must correctly map to zones recognized by `DockZone` for proper loading/saving.

## Configuration
No configuration.
