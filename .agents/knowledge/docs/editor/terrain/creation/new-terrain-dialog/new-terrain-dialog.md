# NewTerrainDialog (`editor/terrain/creation/new-terrain-dialog/new-terrain-dialog.ts`)

This component manages the user interface for configuring and initiating the creation of a new terrain, handling input, validation, and communication with the terrain factory service.

## Look here to
- How to trigger the terrain creation dialog and receive initial options.
- Where to modify the constraints like `MAX_NEW_TERRAIN_CHUNKS` or `MAX_NEW_TERRAIN_SIDE`.
- How to programmatically update the terrain configuration based on user input fields.
- Where to implement custom logic for terrain size calculation (width/depth).
- How to handle user cancellation or confirmation via keyboard shortcuts.

## Not here
- The core logic for clamping or validating terrain options: handled by `TerrainFactory` ([editor/terrain/creation/terrain-factory.md]).
- The service responsible for requesting or responding to the dialog: `TerrainDialogService` ([editor/terrain/creation/terrain-dialog.service.md]).
- The localization strings used in the dialog: managed via `scoped` from `i18n` ([i18n/i18n.md]).

## How it works
### Initialization and Request Handling
1. The component initializes by injecting `TerrainDialogService`.
2. An `effect` watches `this.dialog.request()`.
3. If a request (`r`) is present, `this.options` is set using `TerrainFactory.clampOptions(r)`, populating the initial configuration.

### User Input Update Flow
1. When a user interacts with an input field, `set(key, e)` is called.
2. The raw value from the event target is parsed as a number (`v`).
3. `this.options` is updated by calling `TerrainFactory.clampOptions` on a new options object containing the updated key/value.
4. When a user clicks a grid picker, `pick(x, z)` is called, which updates `this.options` similarly using `TerrainFactory.clampOptions`.

### Terrain Creation Flow
1. When `create()` is called, `TerrainFactory.clampOptions` is run on the current `this.options()`.
2. The resulting finalized options are passed to `this.dialog.respond()`.
3. When `cancel()` is called, `this.dialog.respond(null)` is executed.

### Keyboard Event Flow
1. The `@HostListener('document:keydown')` intercepts global key presses.
2. If the dialog is open (`this.open()` is true):
    a. If `e.key` is 'Escape', `this.cancel()` is called.
    b. If `e.key` is 'Enter' AND the target is not an `HTMLSelectElement`, `this.create()` is called.

## Changing it
### Adjusting Terrain Size Limits
1. Modify the constants `MAX_NEW_TERRAIN_CHUNKS` or `MAX_NEW_TERRAIN_SIDE` in `@editor/terrain/creation/terrain-factory.ts` (or related definitions).
2. Verify that the computed properties (`count`, `heavy`) correctly reflect these limits.

### Changing Default Terrain Configuration
1. Modify the `NEW_TERRAIN_DEFAULT` object imported from `@editor/terrain/creation/terrain-factory`.
2. Ensure the `effect` correctly processes this default when the dialog first opens.

### Modifying Terrain Calculation Logic
1. Change the logic within the computed properties (`width`, `depth`, `spacing`, `heavy`) to alter how dimensions are derived from `options`.
2. If the calculation relies on external constants, update those constants in `@editor/terrain/creation/terrain-factory.ts`.

## Contracts & pitfalls
- The `options` signal must always hold a valid `NewTerrainOptions` object, as it is passed to `TerrainFactory.clampOptions` before being used in `create()`.
- The `set` method assumes the input element's value can be parsed as a `Number`.
- The `onKey` listener explicitly prevents `Enter` from triggering `create()` if the focus is on an `HTMLSelectElement`.
- The `heavy` computed property uses a specific threshold (`> 64`) based on chunk count and resolution; changing this threshold alters the definition of a "heavy" terrain.

## Configuration
No configuration.
