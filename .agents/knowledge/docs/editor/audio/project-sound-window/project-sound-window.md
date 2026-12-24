# ProjectSoundWindow (`src/editor/audio/project-sound-window/project-sound-window.ts`)

This component manages the UI for configuring project-level audio settings, such as volume levels and voice limits, using the `ProjectSoundService`.

## Look here to
- How to change the default volume limits for master, sfx, music, or synth.
- Where to modify the maximum number of concurrent voices (`voices`).
- How to hook into the `ProjectSoundService` to update settings from the UI.
- What to change if the initial loading of sound settings fails or needs retrying.

## Not here
- The implementation details of reading sound settings: handled by `runtime/sound-settings-reader.ts` ([runtime/sound-settings-reader.md]).
- The core logic for applying sound changes: handled by `ProjectSoundService` ([editor/audio/project-sound.service.md]).
- The visual implementation of range inputs: handled by `RangeFillDirective` ([editor/shared/directives/range-fill.directive.md]).
- Internationalization strings: managed via `i18n/i18n.ts` ([i18n/i18n.md]).

## How it works
### Initialization and Setup
1. The `ProjectSoundWindow` component initializes by injecting `ProjectSoundService`.
2. In the constructor, `this.sound.whenReady()` is called asynchronously to ensure the sound service is ready, retrying if necessary.
3. The component defines `volumes` based on `SOUND_LIMITS` from `runtime/sound-settings-reader.ts`, mapping keys to labels and maximum values.

### Setting a Value from Input
1. The `set(key, event)` method captures the numerical value from an input element.
2. If the value is finite, it calls `this.sound.set(key, value)` on the service to update the internal state.

### Typing and Saving a Value
1. The `type(key, event)` method first calls `this.set(key, event)` to update the service.
2. It then updates the input element's displayed value using `this.sound.settings()[key]`.
3. Finally, it calls `this.sound.save()` to persist the change.

## Changing it
### Adjusting Volume Limits
1. Modify the `volumes` array definition in `ProjectSoundWindow` to change the `max` value for a specific `key` (e.g., 'master').
2. If the new limit is derived from a global configuration, update the corresponding entry in `SOUND_LIMITS` within `runtime/sound-settings-reader.ts`.

### Changing the Initial Voice Limit
1. Modify the `voices` property definition in `ProjectSoundWindow` to change `SOUND_LIMITS.maxVoices`.
2. Ensure that any consuming code respects the new limit defined in `runtime/sound-settings-reader.ts`.

## Contracts & pitfalls
- The component relies on `ProjectSoundService` being ready, as initiated in the constructor via `void this.sound.whenReady()`.
- The `set` and `type` methods assume the input element (`event.target`) is an `HTMLInputElement` and that its value can be parsed as a number.
- The `type` method relies on `this.sound.settings()[key]` returning a valid number representation for display.

## Configuration
No configuration.
