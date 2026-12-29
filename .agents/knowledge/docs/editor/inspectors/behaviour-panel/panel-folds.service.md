# PanelFoldsService (`src/editor/inspectors/behaviour-panel/panel-folds.service.ts`)

This service manages and persists the folding state (open/closed) for various behaviour panels within the editor inspector across browser sessions.

## Look here to
- change the maximum number of remembered panel folds (LIMIT)
- modify how the panel fold state is persisted to localStorage
- change the logic for determining if a panel is folded when queried
- implement a different storage mechanism for panel fold states

## Not here
- The definition of a panel ID (string) used by the inspector panels.
- The core logic for rendering the inspector panels themselves.

## How it works
### Initializing State
1. The service initializes its internal `folds` signal by calling `PanelFoldsService.read()`.
2. `PanelFoldsService.read()` attempts to retrieve and parse the JSON string from `localStorage` using `STORAGE_KEY`.
3. If parsing fails or storage is empty, an empty `Map` is returned, establishing the initial state.

### Setting a Panel Fold State
1. `set(id, folded)` reads the current state from `PanelFoldsService.read()` to ensure consistency across potential concurrent tab changes.
2. It updates the map by deleting and then setting the specified `id` and `folded` state.
3. It truncates the map to keep only the last `LIMIT` entries using `[...folds].slice(-LIMIT)`.
4. The truncated map is set back to the internal `this.folds` signal.
5. It attempts to serialize the kept map and save it to `localStorage` under `STORAGE_KEY`, catching any storage errors.

## Changing it
### Adjusting the Fold Limit
1. Change the constant `LIMIT` at the top of the file to a new integer value.
2. Verify that the truncation logic in `set(id, folded)` correctly uses the new `LIMIT`.

### Changing Storage Key
1. Modify the `STORAGE_KEY` constant to use a different string identifier.
2. Ensure all calls to `localStorage.setItem` and `localStorage.getItem` use this new key.

## Contracts & pitfalls
- The `folds` signal relies on `localStorage` being available and functional for persistence.
- The `set` method relies on `PanelFoldsService.read()` to provide a consistent view of the state before modification; failure to read correctly might lead to lost updates.
- The `read` method expects the stored data to be an array of arrays, where each inner array is `[string, boolean]`, and it filters aggressively to ensure this structure before creating the Map.
- The `LIMIT` dictates that older entries are forgotten first; exceeding this limit results in data loss for the oldest entries.

## Configuration
No configuration.
