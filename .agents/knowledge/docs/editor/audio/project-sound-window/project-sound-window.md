# ProjectSoundWindow (`src/editor/audio/project-sound-window/project-sound-window.ts`)

This component manages the UI for displaying and modifying a project's sound settings, including volume levels and voice limits.

## Look here to
- How to open the ProjectSoundWindow using the `WindowService`?
- Where are the defined volume limits (`master`, `sfx`, `music`, `synth`) sourced from?
- How to programmatically set a sound setting value and trigger a save?
- What controls the maximum number of simultaneous sounds (`voices`)?
- How to ensure the `ProjectSoundService` is ready before interacting with it?

## Not here
- The core logic for reading or saving sound settings is in `ProjectSoundService` ([editor/audio/project-sound.service.md]).
- The UI element for range input is provided by `RangeFillDirective` ([editor/shared/directives/range-fill.directive.md]).
- The window opening mechanism is handled by `WindowService` ([editor/shell/window/window.service.md]).
- Internationalization strings are managed via `scoped` from `i18n/i18n` ([i18n/i18n.md]).

## How it works
### Initialization and Setup
1. The component initializes by injecting `ProjectSoundService` and `WindowService`.
2. In the constructor, `this.sound.whenReady()` is called asynchronously to ensure sound settings are available.
3. The component defines `volumes` based on `SOUND_LIMITS` from `runtime/sound-settings-reader.ts`, mapping keys to labels and maximum values.

### Setting a Sound Value
1. The `set` method receives an `Event` and extracts the numeric value from the target input.
2. If the value is finite, it calls `this.sound.set(key, value)` on the injected service.

### Typing and Saving a Sound Value
1. The `type` method first calls `this.set(key, event)` to update the service state.
2. It then updates the input element's displayed value using `this.sound.settings()[key]`.
3. Finally, it calls `void this.sound.save()` to persist the change.

### Opening the Window
1. The static `open` method takes a `WindowService` instance.
2. It calls `windows.openOnce` to display the component, specifying the title and icon.

## Changing it
### Adjusting the displayed volume limits
1. Modify the `volumes` array definition in `ProjectSoundWindow`.
2. Update the corresponding `SOUND_LIMITS` structure in `runtime/sound-settings-reader.ts` if the limits themselves are changing.
3. Update the labels used in the `volumes` array by referencing new keys in `tr` from `i18n/i18n.ts`.

### Changing the window title or icon
1. Modify the string passed to `tr('title.window')` in the static `open` method.
2. Update the icon name `'fa-volume-high'` in the static `open` method if a different icon is desired.

## Contracts & pitfalls
- The component relies on `SOUND_LIMITS` from `runtime/sound-settings-reader.ts` being correctly structured (e.g., `[1]` index exists for max values).
- The `type` method assumes that after calling `this.sound.set()`, `this.sound.settings()[key]` will contain the newly set value for immediate display update.
- The constructor relies on `void this.sound.whenReady()` completing successfully before any user interaction relies on the settings being loaded.

## Configuration
No configuration.
