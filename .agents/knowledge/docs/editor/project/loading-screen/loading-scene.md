# LoadingScene (`src/editor/project/loading-screen/loading-scene.ts`)

This file defines the structural template for the engine-rendered loading screen, serializing a `Scene` containing a background, optional branding image, progress bar, and status text.

## Look here to
- change the background color or gradient of the loading screen
- update the dimensions or position of the loading bar
- add new UI elements to the loading screen layout
- debug why the loading progress text or bar is not updating during project initialization

## Not here
- Logic for tracking actual asset loading: managed by `LoadingProgressBehaviour` (part of `omega-game-engine`).
- I18n string definitions: defined in the project localization files accessed via `scoped` from [/i18n/i18n.md](/i18n/i18n.md).

## How it works
### Generating the loading scene
1. `file(name, picture)` is called to generate a `JsonSerializedData` object.
2. Initializes a new `Scene` and injects a static `Camera` configured with a specific dark-blue background.
3. Constructs the UI layer using `UiFactory`:
   - Adds a background `UiPanel` stretched to fill the screen.
   - Conditionally adds a `UiImage` if a `picture` URI is provided.
   - Adds a `UiProgress` element and a `UiText` element, both attached to `LoadingProgressBehaviour` to bridge engine loading stats to UI visuals.
4. Returns the serialized JSON object for the engine to load.

## Changing it
### Modifying the visual layout
1. Update the `at(y, entity)` helper if global alignment logic needs to change.
2. Edit the static methods `background()`, `picture()`, `bar()`, or `text()` to adjust `Ui` components or styling (e.g., colors, radii, sizes).
3. If new entities are added, ensure they are appended to the array passed to `UiFactory.addTo`.

## Contracts & pitfalls
- `NO_GL`: The canvas is initialized with `null` for the `WebGL2RenderingContext` because this method performs structural definition rather than live rendering; do not attempt to call methods on this canvas that require a GPU context.
- `LoadingProgressBehaviour`: The `UiProgress` and `UiText` entities rely strictly on this engine-side behaviour class for data injection; changing the component type will break the automatic progress updates.
- Position coordinates: The `at()` helper positions entities relative to the screen center; changing these values will shift the vertical layout.

## No configuration.
